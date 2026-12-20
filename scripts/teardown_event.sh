#!/usr/bin/env bash
set -euo pipefail

# Uso:
#   DATABASE_URL="postgresql://..." bash scripts/teardown_event.sh --mode archive
#   DATABASE_URL="postgresql://..." bash scripts/teardown_event.sh --mode destroy

MODE=""
while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode) MODE="${2:-}"; shift 2 ;;
    *) echo "[ERROR] Argumento desconocido: $1"; exit 1 ;;
  esac
done

if [[ "$MODE" != "archive" && "$MODE" != "destroy" ]]; then
  echo "Uso: bash scripts/teardown_event.sh --mode <archive|destroy>"
  exit 1
fi

echo "================================================================"
echo " AWS CLOUD WRAPPED — TEARDOWN POST-EVENTO (MODO: ${MODE^^})"
echo "================================================================"
if [[ "$MODE" == "archive" ]]; then
  echo "- Purgará private.member_wrapped y private.app_internal_config en Postgres."
  echo "- Borrará los CSV reales locales dentro de data_private/."
  echo "- Mantendrá el sitio público online (solo el Landing público, sin datos de miembros)."
  EXPECTED="ARCHIVE-WRAPPED"
else
  echo "- Purgará toda la BD de miembros y pepper."
  echo "- DESTRUIRÁ el stack completo de AWS Amplify Gen 3 (--allow-destroy)."
  echo "- Borrará data_private/, .secrets/ y amplify.local.json locales."
  EXPECTED="DESTROY-WRAPPED-2026"
fi

echo ""
read -r -p "Escribe exactamente '${EXPECTED}' para confirmar: " CONFIRM
if [[ "$CONFIRM" != "$EXPECTED" ]]; then
  echo "[ABORTADO] Confirmación incorrecta. No se borró nada."
  exit 0
fi

# 1. Purga criptográfica y de datos en PostgreSQL (si DATABASE_URL está definido)
if [[ -n "${DATABASE_URL:-}" ]]; then
  echo "[1/3] Purgando hashes de miembros y pepper en PostgreSQL..."
  python3 - <<'PY'
import os, psycopg
with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
    with conn.cursor() as cur:
        cur.execute("TRUNCATE TABLE private.member_wrapped;")
        cur.execute("DELETE FROM private.app_internal_config WHERE key = 'email_hmac_pepper';")
print("[OK] Tabla private.member_wrapped truncada y pepper eliminado.")
PY
else
  echo "[AVISO] DATABASE_URL no está definido; omitiendo purga SQL remota."
fi

# 2. Destrucción de infraestructura en Amplify Gen 3 (solo modo destroy)
if [[ "$MODE" == "destroy" ]]; then
  echo "[2/3] Destruyendo recursos en AWS Amplify Gen 3..."
  aws amplifygen3 deploy --allow-destroy
  echo "[OK] Infraestructura destruida en AWS."
else
  echo "[2/3] Modo archive: infraestructura Amplify conservada."
fi

# 3. Limpieza segura de archivos locales privados (sin tocar el código del repo)
echo "[3/3] Limpiando archivos privados locales..."
rm -rf data_private/
if [[ "$MODE" == "destroy" ]]; then
  rm -rf .secrets/ amplify.local.json
fi
echo "[OK] Limpieza local completada. Código fuente en Git intacto."
