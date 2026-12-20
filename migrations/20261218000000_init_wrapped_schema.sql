-- init wrapped schema
-- Arquitectura Zero-IDOR + Blind Indexing (HMAC-SHA256) para AWS Cloud Wrapped 2026

-- 1. Extensión criptográfica oficial permitida en Amplify Gen 3
create extension if not exists pgcrypto;

-- 2. Esquema privado: completamente invisible para la PostgREST Data API
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 3. Configuración interna (almacena el pepper HMAC por entorno; jamás se commitea)
create table private.app_internal_config (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);
alter table private.app_internal_config enable row level security;
revoke all on table private.app_internal_config from public, anon, authenticated;

-- 4. Tabla privada de miembros (cero correos en texto plano, cero apellidos, expiración 45 días)
create table private.member_wrapped (
  email_hash text primary key,                 -- hex(HMAC-SHA256(lower(trim(email)), pepper))
  first_name text not null,                    -- Solo primer nombre
  user_arn text not null,                      -- ej. arn:aws:ug-cocha:2026:member/camila-8f2a
  payload jsonb not null,                      -- Contrato MemberWrappedPayload (sin PII cruda)
  expires_at timestamptz not null default (now() + interval '45 days'),
  created_at timestamptz not null default now()
);
alter table private.member_wrapped enable row level security;
revoke all on table private.member_wrapped from public, anon, authenticated;

create index member_wrapped_expires_idx on private.member_wrapped (expires_at);

-- 5. Tabla pública de Leads (solo datos públicos curados, sin correos electrónicos)
create table public.lead_wrapped (
  slug text primary key,
  display_name text not null,
  role_title text not null,
  avatar_asset text,
  user_arn text not null,
  payload jsonb not null,                      -- Contrato LeadWrappedProfile
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.lead_wrapped enable row level security;

create policy "leads_public_select"
  on public.lead_wrapped
  for select
  to anon, authenticated
  using (is_published = true);

-- Principio de mínimo privilegio: solo SELECT en columnas específicas (cero escritura cliente)
revoke all on table public.lead_wrapped from public, anon, authenticated;
grant select (slug, display_name, role_title, avatar_asset, user_arn, payload, sort_order)
  on table public.lead_wrapped to anon, authenticated;

create index lead_wrapped_published_order_idx
  on public.lead_wrapped (sort_order)
  where is_published = true;

-- 6. Función RPC Zero-IDOR: POST /rest/rpc/get_my_wrapped (0 parámetros)
create or replace function public.get_my_wrapped()
returns jsonb
language plpgsql
stable
security definer
set search_path = private, extensions, public
as $$
declare
  v_email  text;
  v_pepper text;
  v_hash   text;
  v_rec    record;
begin
  -- Lee el correo exclusivamente desde el JWT firmado emitido por Better Auth
  v_email := lower(trim(coalesce(auth.email(), '')));

  if v_email = '' then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  -- Lee el pepper criptográfico del entorno actual
  select c.value
    into v_pepper
    from private.app_internal_config c
   where c.key = 'email_hmac_pepper'
   limit 1;

  if v_pepper is null or length(v_pepper) < 32 then
    raise exception 'Service configuration incomplete' using errcode = 'P0001';
  end if;

  -- Calcula el Blind Index en memoria sin persistir ni loguear el correo
  v_hash := encode(
    hmac(convert_to(v_email, 'UTF8'), convert_to(v_pepper, 'UTF8'), 'sha256'),
    'hex'
  );

  select m.first_name, m.user_arn, m.payload
    into v_rec
    from private.member_wrapped m
   where m.email_hash = v_hash
     and m.expires_at > now()
   limit 1;

  if not found then
    return jsonb_build_object('found', false);
  end if;

  return jsonb_build_object(
    'found', true,
    'data', v_rec.payload
  );
end;
$$;

-- Solo usuarios que completaron la verificación OTP pueden ejecutar la RPC
revoke all on function public.get_my_wrapped() from public, anon;
grant execute on function public.get_my_wrapped() to authenticated;
