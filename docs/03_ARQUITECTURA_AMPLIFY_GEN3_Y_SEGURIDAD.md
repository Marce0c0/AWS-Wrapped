# 03 — Arquitectura Blindada en AWS Amplify Gen 3, Auth Email OTP Integrado y Seguridad Zero-IDOR
**Archivo:** `docs/03_ARQUITECTURA_AMPLIFY_GEN3_Y_SEGURIDAD.md`  
**Versión:** 2.0 (Definitiva — Solo Amplify Gen 3, sin SES obligatorio)  
**Proyecto:** AWS Cloud Wrapped 2026 — AWS User Group Cochabamba  
**Stack Backend:** AWS Amplify Gen 3 (PostgreSQL 17 administrado + Better Auth Email OTP integrado + PostgREST Data API + AWS WAF)  
**SDK Cliente:** `@aws-amplifygen3/backend-client-js`  
**Objetivo del documento:** Definir la arquitectura de producción blindada de extremo a extremo usando **únicamente AWS Amplify Gen 3** (Plan Basic `$0/mes`, cero trámites de SES/DNS para arrancar), protegiendo los datos del CSV de Meetup con pseudonimización criptográfica (`HMAC-SHA256`), aislamiento en esquema `private` y consultas Zero-IDOR.

---

## 1. Arquitectura General en Amplify Gen 3 (100% Nativa)

Amplify Gen 3 unifica **PostgreSQL 17**, **Better Auth** (con envío de correos OTP integrado sin configuración extra) y **PostgREST Data API** detrás de un gateway protegido por **AWS WAF**, con bases de datos completamente aisladas entre `preview` y `production`.

```text
[Celular del Miembro (Safari iOS / Chrome / WebView WhatsApp)]
       │  (HTTPS + Firewall/WAF de Amplify por defecto)
       ▼
[Frontend React / Vite + @aws-amplifygen3/backend-client-js]
       │
       │ 1. Solicita código de 6 dígitos:
       │    backend.auth.emailOtp.sendVerificationOtp({ email })
       ▼
[Amplify Gen 3 Auth (Better Auth + Envío OTP Integrado + Rate Limit)]
       │  (Local: Mailpit | Producción: Remitente integrado de Amplify, ~100/día UTC)
       │
       │ 2. Verifica código OTP:
       │    backend.auth.signIn.emailOtp({ email, otp })
       │    → Emite JWT firmado con identidad y correo verificados
       ▼
[PostgREST Data API → POST /rest/rpc/get_my_wrapped (body vacío: {})]
       │
       │ 3. Función SQL SECURITY DEFINER lee auth.email() directo del JWT
       ▼
[PostgreSQL 17 (RLS habilitado por defecto)]
       ├── Esquema `private` (INVISIBLE para PostgREST Data API)
       │     ├── private.app_internal_config (pepper HMAC-SHA256 de 256 bits)
       │     └── private.member_wrapped (PK: email_hash HMAC, cero correos planos)
       │           ├── Match válido y no expirado → { found: true, data: ... }
       │           └── Sin match → { found: false } (dispara Flujo B: 404)
       │
       └── Esquema `public` (expuesto por PostgREST con RLS estricto)
             └── public.get_my_wrapped() (única RPC, solo rol authenticated, cero tablas públicas)
```

---

## 2. Modelo de Amenazas y Matriz de Blindaje

Al trabajar con datos provenientes de Meetup (correos electrónicos e historial de asistencia), se implementan **8 controles de defensa en profundidad**:

| # | Amenaza | Vector de ataque típico | Contramedida implementada |
| :-: | :--- | :--- | :--- |
| **1** | **IDOR (Espiar el Wrapped de otro)** | Manipular el request HTTP para enviar `{ "email": "victima@example.com" }`. | `public.get_my_wrapped()` recibe **cero argumentos**. Lee exclusivamente `auth.email()` del JWT verificado por Better Auth. |
| **2** | **Data Scraping / Volcado de tabla** | Llamar `GET /rest/member_wrapped` usando la `publishable key` del frontend. | La tabla vive en el esquema **`private`**, que la Data API de PostgREST **no expone**. Además se revocan todos los permisos a `anon`, `authenticated` y `public`. |
| **3** | **Enumeración de miembros** | Probar correos al azar para saber quién pertenece al User Group. | `disableSignUp: false`: cualquier persona debe demostrar acceso real al buzón ingresando el código OTP **antes** de que el backend responda `{ found: true }` o `{ found: false }`. |
| **4** | **Fuga de PII en BD o backups** | Exposición accidental de un dump de Postgres con correos y nombres completos. | **Blind Indexing:** jamás se guardan correos ni apellidos en `private.member_wrapped`. Solo se almacena `HMAC-SHA256(lower(trim(email)), pepper)`, el primer nombre y el JSON de métricas. |
| **5** | **Fuga de CSV o secretos por Git / PRs** | Subir el CSV por error o que un PR de un fork dispare despliegues. | `.gitignore` estricto (`*.csv`, `data_private/`, `.secrets/`, `.env*`) y despliegues en PRs de forks deshabilitados en `preview`. |
| **6** | **Abuso de OTP / Fuerza bruta / Bots** | Ráfagas de solicitudes de códigos o adivinanza de los 6 dígitos. | Rate limiting nativo en Better Auth + AWS WAF activado por defecto + expiración corta de códigos OTP. |
| **7** | **Tope diario del correo integrado (~100/día UTC)** | Si hay un pico inesperado de visitas, el envío OTP se pausa hasta las `00:00 UTC` (`20:00` en Bolivia). | Manejo explícito en `wrappedService.ts` con mensaje humorístico de comunidad con la hora local de reinicio (y ruta de upgrade a SMTP en 5 líneas si hace falta). |
| **8** | **Retención indefinida de datos** | Dejar datos comunitarios guardados después de la campaña. | Columna `expires_at` a **45 días** (el RPC deja de devolver filas vencidas automáticamente) + limpieza final (`TRUNCATE`). |

---

## 3. Configuración Definitiva de `amplify.jsonc` (Solo Amplify Gen 3)

Sin SMTP externo, sin SES, sin variables secretas obligatorias y listo para levantar en local (con Mailpit) y desplegar directo a producción:

```jsonc
// amplify.jsonc
{
  "name": "aws-wrapped-cocha-2026",
  "deploy": {
    "install": "npm ci",
    "build": "npm run build",
    "output_directory": "dist"
  },
  "spa_fallback": "/index.html",
  "backend": {
    "auth": {
      "appName": "AWS Wrapped Cocha 2026",
      "emailAndPassword": {
        "enabled": false
      },
      "plugins": {
        "emailOtp": {
          "enabled": true,
          "otpLength": 6,
          "disableSignUp": false
        }
      }
    }
  },
  "env": {
    "preview": {},
    "production": {}
  }
}
```

### Notas operativas sobre el remitente integrado de Amplify
- **En local (`aws amplifygen3 local run`):** Todos los códigos OTP caen en **Mailpit** sin gastar ninguna cuota ni enviar correos reales.
- **En `preview` y `production`:** Amplify envía automáticamente el correo con el código de 6 dígitos (plantilla estándar en inglés, sin configurar DNS). El límite compartido es de **~100 correos de auth por día UTC** (se reinicia a las **20:00 hora de Bolivia**).
- **Si el proyecto se vuelve viral y superan 100 personas/día:** Ver la Sección 8 (Anexo Upgrade a SMTP/SES), donde basta agregar 8 líneas a `amplify.jsonc` y correr `deploy` sin cambiar ni la base de datos ni el frontend.

---

## 4. Migración SQL Blindada (`migrations/`)

### Reglas críticas de migraciones en Amplify Gen 3
- Crea cada archivo únicamente con `aws amplifygen3 local migration create --description "init wrapped schema"`.
- **Nunca edites una migración ya aplicada** en `preview` o `production` (provocaría error `checksum_mismatch`). Todo ajuste posterior va en una nueva migración.
- No toques esquemas reservados (`amplify`, `auth`, `extensions`, `storage`, `realtime`). Todo dato sensible vive en nuestro esquema **`private`**.

### Archivo: `migrations/<timestamp>_init_wrapped_schema.sql`

```sql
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

-- 5. Función RPC Zero-IDOR: POST /rest/rpc/get_my_wrapped (0 parámetros)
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
```

> **Nota:** instalaciones anteriores crearon además una tabla `public.lead_wrapped`. La migración posterior `migrations/20261219121220_drop_lead_wrapped.sql` la elimina si existe.

---

## 5. Integración Frontend React + TypeScript (`@aws-amplifygen3/backend-client-js`)

### A. Exponer las variables del backend en Vite (`vite.config.ts`)

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.AMPLIFY_BACKEND_URL': JSON.stringify(
      process.env.AMPLIFY_BACKEND_URL ?? ''
    ),
    'import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY': JSON.stringify(
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ?? ''
    ),
  },
});
```

### B. Cliente Singleton con Detección Automática de Modo Mock (`src/lib/amplifyBackend.ts`)

```ts
// src/lib/amplifyBackend.ts
import { createClient } from '@aws-amplifygen3/backend-client-js';

const backendUrl = import.meta.env.AMPLIFY_BACKEND_URL;
const publishableKey = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;

export const isMockMode = !backendUrl || !publishableKey;

export const backend = isMockMode
  ? null
  : createClient(backendUrl, publishableKey);
```

### C. Servicio de Auth OTP, Manejo de Límite Diario y Consulta Zero-IDOR (`src/services/wrappedService.ts`)

```ts
// src/services/wrappedService.ts
import { backend, isMockMode } from '../lib/amplifyBackend';
import type { GetMyWrappedResponse } from '../types/wrapped';
import { lookupMockMember } from '../data/mockWrapped';
import communityConfig from '../../config/community.config.json';

const normalizeEmail = (raw: string) => raw.trim().toLowerCase();

export interface RequestOtpResult {
  ok: boolean;
  error?: string;
  isDailyQuotaExceeded?: boolean;
}

/**
 * Paso 1: Solicita código OTP de 6 dígitos usando el Email OTP integrado de Amplify Gen 3.
 */
export async function requestEmailOtp(rawEmail: string): Promise<RequestOtpResult> {
  const email = normalizeEmail(rawEmail);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Ingresa un correo electrónico válido.' };
  }

  if (isMockMode || !backend) {
    return { ok: true }; // En modo mock local avanza directo al ingreso de código (cualquier 6 dígitos)
  }

  const { error } = await backend.auth.emailOtp.sendVerificationOtp({
    email,
  });

  if (error) {
    const rawMsg = `${error.code ?? ''} ${error.message ?? ''}`.toLowerCase();
    const isQuota =
      rawMsg.includes('limit') ||
      rawMsg.includes('quota') ||
      rawMsg.includes('429') ||
      rawMsg.includes('too many');

    if (isQuota) {
      return {
        ok: false,
        isDailyQuotaExceeded: true,
        error:
          `Reventamos el Free Tier de correos de hoy (demasiados builders en Cocha). Vuelve a intentar después de las ${communityConfig.utcResetLocalTimeLabel}.`,
      };
    }

    return {
      ok: false,
      error: 'No pudimos enviar el código en este momento. Espera un minuto e inténtalo de nuevo.',
    };
  }

  return { ok: true };
}

/**
 * Paso 2: Verifica el código de 6 dígitos y obtiene sesión autenticada (JWT).
 */
export async function verifyEmailOtp(
  rawEmail: string,
  otp: string
): Promise<{ ok: boolean; error?: string }> {
  const email = normalizeEmail(rawEmail);
  const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);

  if (cleanOtp.length !== 6) {
    return { ok: false, error: 'El código debe tener exactamente 6 dígitos.' };
  }

  if (isMockMode || !backend) {
    sessionStorage.setItem('mock_verified_email', email);
    return { ok: true };
  }

  const { error } = await backend.auth.signIn.emailOtp({
    email,
    otp: cleanOtp,
  });

  if (error) {
    return { ok: false, error: 'Código incorrecto o expirado. Solicita uno nuevo.' };
  }

  return { ok: true };
}

/**
 * Paso 3: Consulta Zero-IDOR (0 parámetros).
 * Reintenta automáticamente ante 503 (cold wake temporal de Postgres).
 */
export async function fetchMyWrapped(): Promise<GetMyWrappedResponse> {
  if (isMockMode || !backend) {
    const email = sessionStorage.getItem('mock_verified_email') ?? '';
    return lookupMockMember(email);
  }

  const callRpc = () => backend.rpc('get_my_wrapped');
  let { data, error } = await callRpc();

  if (error && String(error.code ?? '').includes('503')) {
    await new Promise((r) => setTimeout(r, 1500));
    ({ data, error } = await callRpc());
  }

  if (error || !data) {
    throw new Error('No pudimos cargar tu resumen. Intenta recargar la página.');
  }

  return data as GetMyWrappedResponse;
}

/**
 * Cierra sesión limpiamente.
 */
export async function signOutWrapped(): Promise<void> {
  if (isMockMode || !backend) {
    sessionStorage.removeItem('mock_verified_email');
    return;
  }
  await backend.auth.signOut();
}
```

Al recargar la página, la app llama `backend.auth.getSession()` para retomar la sesión: la cookie de sesión del backend sobrevive a la recarga y el JWT se vuelve a emitir en memoria. Si hay sesión, llama directo a `get_my_wrapped` sin pedir otro código OTP.

---

## 6. Hardening de Seguridad y Higiene del Repositorio

### A. `.gitignore` obligatorio desde el commit #1
```gitignore
# Datos privados de Meetup y secretos locales (JAMÁS subir a Git)
*.csv
data_private/
.secrets/
amplify.local.json
.env
.env.*
!*.example
```

### B. Meta-etiquetas de Seguridad en `index.html` (Vite SPA)
En Vite SPA dentro de Amplify Gen 3, incluye estas etiquetas en `index.html` (asegurando `img-src 'self' data: blob:` para que `html-to-image` y los QR DataURL funcionen sin bloqueos):

```html
<meta name="referrer" content="no-referrer" />
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self' http://localhost:* http://127.0.0.1:* https://*.amplifyapp.com https://*.amazonaws.com;"
/>
```

### C. Zero-PII Logging & Protección de Infraestructura
1. **Prohibido imprimir PII:** Ningún `console.log(email)`, `console.log(session)` ni `RAISE NOTICE` con correos en SQL.
2. **Bloquear PRs de forks externos en `preview`:**
   ```bash
   aws amplifygen3 env edit --env preview --deploy-on-fork-pull-request disable
   ```
3. **Transferencia ligera en Plan Basic (`$0/mes`):** Comprimir los 11 memes en `.webp` (`< 120 KB` cada uno) para consumir menos del 2% del cupo gratuito mensual y evitar pausas por tráfico.
4. **Rotación de `publishable key` (solo en caso de incidente):**
   ```bash
   aws amplifygen3 deploy --env production --create-publishable-key
   aws amplifygen3 backend publishable-key revoke --env production
   ```

---

## 7. Runbook Completo: Local, Deploy a Producción, Pen-Test y Limpieza

### Prerrequisitos
- **AWS CLI v2** actualizado (`aws amplifygen3 --help` disponible).
- **Node.js `>= 22.12`** y **Docker** corriendo en tu máquina.

### Fase 1 — Desarrollo Local (Postgres 17 + Mailpit sin cuota)
```bash
# 1. Inicializar backend Gen 3 en el repo
aws amplifygen3 local init --type fullstack

# 2. Crear la migración con timestamp UTC
aws amplifygen3 local migration create --description "init wrapped schema"
# -> Pegar el SQL blindado de la Sección 4 en migrations/<timestamp>_init_wrapped_schema.sql

# 3. Levantar Postgres local, Better Auth, Data API, Mailpit y Vite
aws amplifygen3 local run

# 4. Ver puerto/URL local de Mailpit para leer los códigos OTP en pruebas
aws amplifygen3 local status
```

### Fase 2 — Crear App y Desplegar a Producción (Sin SES)
```bash
# 1. Crear proyecto en Amplify Gen 3
aws amplifygen3 create --name aws-wrapped-cocha-2026

# 2. Bloquear despliegues de PRs externos en preview
aws amplifygen3 env edit --env preview --deploy-on-fork-pull-request disable

# 3. Desplegar a preview (pruebas con datos mock) y producción (BD aislada real)
aws amplifygen3 deploy --env preview
aws amplifygen3 deploy --env production

# 4. Confirmar migraciones aplicadas
aws amplifygen3 migration list --env production
```
5. Ejecutar **localmente** el script `scripts/process_meetup_csv.py --upload-db` (Doc 04) apuntando al `DATABASE_URL` de `production` para insertar el `email_hmac_pepper` en `private.app_internal_config` y los hashes en `private.member_wrapped`.

### Fase 3 — Pen-Test Rápido de 5 Minutos Pre-Lanzamiento
Obtén tu `BackendUrl` y `PublishableKey` con `aws amplifygen3 backend info --env production` y valida:

```bash
# 1. Test Anti-Scraping: debe ser RECHAZADO (esquema private inaccesible)
curl -i "$API/rest/member_wrapped" -H "apikey: $PUB_KEY"

# 2. Test RPC sin login: debe devolver 401/403 (solo rol authenticated)
curl -i -X POST "$API/rest/rpc/get_my_wrapped" \
  -H "apikey: $PUB_KEY" -H "content-type: application/json" -d '{}'
```

### Fase 4 — Cierre y Limpieza Post-Campaña (Día 45)
1. A partir del día 45, `get_my_wrapped()` deja de servir registros expirados automáticamente.
2. Para purgar definitivamente los hashes y dejar el sitio en modo archivo (solo el Landing público, sin datos de miembros):
   ```sql
   TRUNCATE TABLE private.member_wrapped;
   DELETE FROM private.app_internal_config WHERE key = 'email_hmac_pepper';
   ```
3. Para eliminar por completo toda la infraestructura de Amplify Gen 3 al terminar el evento:
   ```bash
   aws amplifygen3 deploy --allow-destroy
   ```

---

## 8. Anexo Opcional: Upgrade Rápido a SMTP Propio (Amazon SES o Brevo) si Superan 100/día

Si el día del lanzamiento la comunidad supera el tope diario del remitente integrado de Amplify, **no necesitas cambiar ni una línea de React ni de SQL**. Solo agregas el bloque `platform.customEmail.smtp` dentro de `env.production.backend.auth` en `amplify.jsonc`:

```jsonc
"env": {
  "production": {
    "backend": {
      "auth": {
        "appName": "AWS Wrapped Cocha 2026",
        "emailAndPassword": { "enabled": false },
        "plugins": {
          "emailOtp": { "enabled": true, "otpLength": 6, "disableSignUp": false }
        },
        "platform": {
          "customEmail": {
            "smtp": {
              "host": "email-smtp.us-east-1.amazonaws.com",
              "port": 587,
              "username": "${env:SMTP_USERNAME}",
              "password": "${env:SMTP_PASSWORD}",
              "from": "AWS UG Cochabamba <wrapped@tudominio.com>",
              "replyTo": "comunidad@tudominio.com"
            }
          }
        }
      }
    }
  }
}
```
Luego registras los secretos cifrados y vuelves a desplegar:
```bash
printf %s "$SMTP_USERNAME" | aws amplifygen3 var set SMTP_USERNAME --secret --scope BACKEND --env production
printf %s "$SMTP_PASSWORD" | aws amplifygen3 var set SMTP_PASSWORD --secret --scope BACKEND --env production
aws amplifygen3 deploy --env production
```