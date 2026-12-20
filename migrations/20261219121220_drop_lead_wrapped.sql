-- drop lead wrapped
-- El Wrapped ya no muestra perfiles de otras personas: se elimina la tabla pública
-- de Leads (lectura anon). Su policy, grants e índice caen junto con la tabla.

drop table if exists public.lead_wrapped;
