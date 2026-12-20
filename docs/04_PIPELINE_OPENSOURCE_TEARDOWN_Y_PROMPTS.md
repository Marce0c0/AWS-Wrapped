# 04 — Pipeline Oficial Meetup (User ID + HMAC), Arquitectura Open-Source Zero-PII, Kit de Memes, Teardown Post-Evento y Prompts para Antigravity IDE
**Archivo:** `docs/04_PIPELINE_OPENSOURCE_TEARDOWN_Y_PROMPTS.md`  
**Versión:** 3.0 (Definitiva — Open-Source Plug & Play · Solo Amplify Gen 3 · Zero-PII en GitHub)  
**Proyecto:** AWS Cloud Wrapped (Edición base: AWS User Group Cochabamba 2026)  
**Dependencias locales:** Python `>= 3.11`, `psycopg[binary] >= 3.2`, `ffmpeg` (solo para optimizar memes), `aws amplifygen3`  
**Objetivo del documento:** Dejar todo el proyecto listo para publicarse como **repositorio Open-Source reutilizable en GitHub** (donde cualquier comunidad solo mete su CSV privado y corre un comando), garantizando **cero datos personales en el repo**, soporte real al formato oficial de Meetup (`Meetup Pro` + cruce por `User ID`), kit de memes reales anti-AI-slop, script de destrucción/limpieza post-evento y los 4 prompts exactos para **Antigravity IDE (`agy`)**.

---

## 1. Arquitectura Open-Source "Drop-a-CSV" & Blindaje Zero-PII para GitHub

El repositorio está diseñado para que **cualquier AWS User Group o comunidad de Meetup** pueda darle *Star/Fork*, editar un solo archivo de configuración, soltar su CSV privado en local y desplegar su propio Wrapped en menos de 15 minutos, **sin exponer jamás un solo correo real en Git**.

### A. Mapa del Repositorio (Qué SÍ sube a GitHub vs. Qué NUNCA sube)

```text
aws-cloud-wrapped/
├── README.md                                 # Docs Open-Source + guía "Fork & Deploy en 10 min"
├── amplify.jsonc                             # Amplify Gen 3 (Email OTP integrado, sin secretos)
├── config/
│   └── community.config.json                 # ÚNICO archivo a editar para cambiar de ciudad/comunidad
├── docs/
│   ├── 01_ARQUETIPOS_MEMES_Y_VARIABLES.md
│   ├── 02_DISENO_ANTI_SLOP_ANIMACIONES_Y_RESPONSIVE.md
│   ├── 03_ARQUITECTURA_AMPLIFY_GEN3_Y_SEGURIDAD.md
│   └── 04_PIPELINE_OPENSOURCE_TEARDOWN_Y_PROMPTS.md
├── examples/                                 # SOLO datos sintéticos falsos (@cocha.dev / @example.com)
│   ├── meetup_members.sample.csv             # 12 miembros ficticios (cubre los 9 arquetipos)
│   └── events/
│       └── 2026-10-18_AWS_Student_Community_Day_Cochabamba.sample.csv
├── migrations/                               # SQL inmutable de Amplify Gen 3 (esquema private + RPC)
├── public/assets/
│   ├── logos/                                # Logo de la comunidad (placeholder SVG por defecto)
│   └── memes/                                # Memes .webp (< 120 KB) o placeholders locales
├── scripts/
│   ├── process_meetup_csv.py                 # Pipeline oficial Meetup -> HMAC-SHA256 -> Postgres
│   ├── build_memes.py                        # Memes AWS + Kiro navideño desde plantillas clásicas
│   ├── wrapped_stories.py                    # Motor de historias (copy, predicción y caption)
│   ├── optimize_memes.sh                     # Recorte y compresión automática a WebP 900x675
│   ├── check_no_pii.py                       # Guardián pre-commit anti-fuga de CSV/correos
│   └── teardown_event.sh                     # Destructor post-evento (Modo Archivo o Nuke total)
├── data_private/                             # [GITIGNORED] Aquí metes tus CSV reales
└── src/                                      # Frontend React + Vite + Tailwind + Framer Motion
```

### B. Archivo Plug & Play para Forks (`config/community.config.json`)
Cualquier comunidad solo modifica este archivo para personalizar ciudad, región ficticia, moneda, enlaces y año sin tocar el código fuente:

```json
{
  "year": 2026,
  "nextYear": 2027,
  "communityName": "AWS User Group Cochabamba",
  "shortName": "AWS UG Cocha",
  "city": "Cochabamba",
  "regionTag": "BO-COCHA-1",
  "arnNamespace": "ug-cocha",
  "meetupUrl": "https://www.meetup.com/aws-user-group-cochabamba/",
  "currencySymbol": "Bs.",
  "savedPerEventBs": { "min": 70, "max": 130 },
  "savedBigEventBs": { "min": 180, "max": 280 },
  "hoursPerEvent": 2.5,
  "totalCommunityEvents": 10,
  "signatureEventName": "AWS Student Community Day Cochabamba",
  "ttlDays": 45,
  "utcResetLocalTimeLabel": "20:00 (hora Bolivia)"
}
```

### C. `.gitignore` Blindado + Guardián Anti-Fugas (`scripts/check_no_pii.py`)

Agrega esto en `.gitignore` desde el primer commit:
```gitignore
# === PRIVACIDAD ESTRICTA (JAMÁS SUBIR A GITHUB) ===
data_private/
raw_memes/
*.csv
!examples/**/*.sample.csv
.secrets/
amplify.local.json
.env
.env.*
!*.example
.venv/
```

Crea `scripts/check_no_pii.py` y ejecútalo antes de cada `git push` (o vincúlalo como `.git/hooks/pre-commit`) para impedir físicamente que se cuele un CSV real o un correo personal en el repositorio público:

```python
#!/usr/bin/env python3
"""Guardián pre-commit: bloquea CSVs reales, secretos y correos personales antes de subir a GitHub."""
import re
import subprocess
import sys

ALLOWED_DOMAINS = ("@cocha.dev", "@example.com", "@example.org", "@tudominio.com")
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")

def get_staged_files() -> list[str]:
    out = subprocess.check_output(["git", "diff", "--cached", "--name-only"], text=True)
    return [line.strip() for line in out.splitlines() if line.strip()]

def main() -> None:
    errors: list[str] = []
    for path in get_staged_files():
        lower = path.lower()
        if lower.startswith("data_private/") or lower.startswith(".secrets/"):
            errors.append(f"[BLOQUEADO] Archivo en carpeta privada: {path}")
            continue
        if lower.endswith(".csv") and not (lower.startswith("examples/") and lower.endswith(".sample.csv")):
            errors.append(f"[BLOQUEADO] CSV fuera de examples/*.sample.csv: {path}")
            continue
        if any(lower.endswith(ext) for ext in (".png", ".webp", ".jpg", ".jpeg", ".ico", ".woff2")):
            continue
        try:
            content = open(path, "r", encoding="utf-8", errors="ignore").read()
        except OSError:
            continue
        for match in EMAIL_RE.findall(content):
            if not match.lower().endswith(ALLOWED_DOMAINS):
                errors.append(f"[POSIBLE PII] Correo no sintético detectado en {path}")
                break

    if errors:
        print("\n".join(errors), file=sys.stderr)
        print("\nCommit detenido para proteger la privacidad de la comunidad.", file=sys.stderr)
        sys.exit(1)
    print("[OK] Auditoría Zero-PII aprobada.")

if __name__ == "__main__":
    main()
```

---

## 2. Formato Oficial Actual de Meetup + Archivos Sintéticos de Prueba (`examples/`)

### Reglas reales de exportación de Meetup (evitan retrabajo al recibir los datos reales)
1. **Export de Miembros (`Meetup Pro Dashboard → Members → Export`):**
   - Solo la red **Meetup Pro** (como AWS User Groups) exporta la columna `Email`.
   - Meetup deja la celda `Email` **vacía** para los miembros que no dieron RSVP o no aceptaron compartir su correo (el script los salta limpiamente sin fallar).
   - Las columnas oficiales reales son: `Name`, `User ID`, `Title`, `Email`, `Location`, `Joined Group on`, `Last visited group on`, `Last Attended`, `Total RSVPs`, `RSVPed 'Yes'`, `RSVPed 'Maybe'`, `RSVPed 'No'`, `Meetups attended`, `No shows`, `Assistant Organizer`, `URL of Member Profile`.
2. **Export por Evento (`Event → Manage Attendees → Attendee details`):**
   - **NO trae columna `Email`.** Sus columnas oficiales son: `Name, User ID, Title, Event Host, RSVP, Guests, RSVPed on, Joined Group on, URL of Member Profile`.
   - Por eso nuestro script construye primero un índice **`User ID -> Email`** desde el export de miembros y cruza automáticamente cada evento por **`User ID`** (con fallback por `Email` si el usuario usó un CSV propio de Luma/Eventbrite/Google Forms).

### A. Archivo Sintético de Miembros (`examples/meetup_members.sample.csv`)
Cubre exactamente los **9 arquetipos AWS** en una corrida `--dry-run` usando 100% correos ficticios (`@cocha.dev`):

```csv
Name,User ID,Title,Email,Location,Joined Group on,Last visited group on,Last Attended,Total RSVPs,RSVPed 'Yes',RSVPed 'Maybe',RSVPed 'No',Meetups attended,No shows,Assistant Organizer,URL of Member Profile,Events
Andrea Quispe,39104821,Organizer,andrea.root@cocha.dev,"Cochabamba, BO",2024-05-12,2026-12-16,2026-12-05,10,10,0,0,10,0,Yes,https://www.meetup.com/members/39104821/,"2026-02-18|Kickoff Cloud Cocha 2026;2026-04-22|Intro a Serverless en Cocha;2026-06-14|Networking & VPC Lab;2026-08-20|Docker & EKS Hands-On;2026-10-18|AWS Student Community Day Cochabamba;2026-12-05|AWS Kiro Beginners Workshop"
Marcelo Sivila,41892014,Volunteer,marcelo.vol@cocha.dev,"Cochabamba, BO",2025-08-03,2026-12-17,2026-12-05,8,8,0,0,8,0,No,https://www.meetup.com/members/41892014/,"2026-04-22|Intro a Serverless en Cocha;2026-06-14|Networking & VPC Lab;2026-10-18|AWS Student Community Day Cochabamba;2026-12-05|AWS Kiro Beginners Workshop"
Camila Rojas,42551903,,camila.ec2@cocha.dev,"Cochabamba, BO",2025-07-15,2026-12-14,2026-12-05,9,9,0,0,8,1,No,https://www.meetup.com/members/42551903/,"2026-02-18|Kickoff Cloud Cocha 2026;2026-03-21|IAM Zero Trust Lab;2026-04-22|Intro a Serverless en Cocha;2026-05-19|DynamoDB Modeling;2026-06-14|Networking & VPC Lab;2026-08-20|Docker & EKS Hands-On;2026-10-18|AWS Student Community Day Cochabamba;2026-12-05|AWS Kiro Beginners Workshop"
Luis Torrico,40911284,,luis.ec2@cocha.dev,"Cochabamba, BO",2025-02-10,2026-12-10,2026-12-05,8,7,0,1,7,0,No,https://www.meetup.com/members/40911284/,"2026-02-18|Kickoff Cloud Cocha 2026;2026-03-21|IAM Zero Trust Lab;2026-04-22|Intro a Serverless en Cocha;2026-06-14|Networking & VPC Lab;2026-08-20|Docker & EKS Hands-On;2026-10-18|AWS Student Community Day Cochabamba;2026-12-05|AWS Kiro Beginners Workshop"
Diego Mendoza,43108477,,diego.lambda@cocha.dev,"Cochabamba, BO",2026-01-20,2026-11-30,2026-06-14,6,6,0,0,1,5,No,https://www.meetup.com/members/43108477/,"2026-06-14|Networking & VPC Lab"
Valeria Arce,44019283,,valeria.lambda@cocha.dev,"Cochabamba, BO",2026-03-04,2026-12-01,,5,4,1,0,0,4,No,https://www.meetup.com/members/44019283/,""
Sofía Vargas,38741022,,sofia.glacier@cocha.dev,"Cochabamba, BO",2025-01-18,2026-10-20,2026-10-18,2,2,0,0,1,1,No,https://www.meetup.com/members/38741022/,"2026-10-18|AWS Student Community Day Cochabamba"
Gabriel Paredes,45112039,,gabriel.spot@cocha.dev,"Cochabamba, BO",2026-02-01,2026-09-12,2026-08-20,3,2,0,1,2,0,No,https://www.meetup.com/members/45112039/,"2026-04-22|Intro a Serverless en Cocha;2026-08-20|Docker & EKS Hands-On"
Natalia Flores,42987110,,natalia.edge@cocha.dev,"Cochabamba, BO",2025-11-11,2026-12-06,2026-12-05,3,3,0,0,3,0,No,https://www.meetup.com/members/42987110/,"2026-06-14|Networking & VPC Lab;2026-10-18|AWS Student Community Day Cochabamba;2026-12-05|AWS Kiro Beginners Workshop"
Mateo Guzmán,47881205,,mateo.iam@cocha.dev,"Cochabamba, BO",2026-10-05,2026-12-08,2026-12-05,1,1,0,0,1,0,No,https://www.meetup.com/members/47881205/,"2026-12-05|AWS Kiro Beginners Workshop"
Rodrigo Paz,41203944,,rodrigo.asg@cocha.dev,"Cochabamba, BO",2025-09-02,2026-11-28,2026-09-15,6,6,0,0,5,1,No,https://www.meetup.com/members/41203944/,"2026-02-18|Kickoff Cloud Cocha 2026;2026-03-21|IAM Zero Trust Lab;2026-04-22|Intro a Serverless en Cocha;2026-06-14|Networking & VPC Lab;2026-09-15|Serverless & Bedrock Night"
Jorge Salvatierra,46220194,,jorge.lurker@cocha.dev,"Cochabamba, BO",2026-04-10,2026-12-15,,2,1,0,1,0,1,No,https://www.meetup.com/members/46220194/,""
```

### B. Archivo Sintético Oficial de Evento (`examples/events/2026-10-18_AWS_Student_Community_Day_Cochabamba.sample.csv`)
Formato exacto de `Attendee details` de Meetup (sin `Email`, cruzado automáticamente por `User ID`):

```csv
Name,User ID,Title,Event Host,RSVP,Guests,RSVPed on,Joined Group on,URL of Member Profile
Andrea Quispe,39104821,Organizer,Yes,Yes,0,2026-10-01,2024-05-12,https://www.meetup.com/members/39104821/
Camila Rojas,42551903,,No,Yes,0,2026-10-02,2025-07-15,https://www.meetup.com/members/42551903/
Sofía Vargas,38741022,,No,Yes,0,2026-10-15,2025-01-18,https://www.meetup.com/members/38741022/
Natalia Flores,42987110,,No,Yes,0,2026-10-10,2025-11-11,https://www.meetup.com/members/42987110/
```

---

## 3. Script Python Definitivo (`scripts/process_meetup_csv.py`)

Soporta configuración externa vía `config/community.config.json`, columnas oficiales de Meetup Pro, cruce automático por `User ID` para CSVs de eventos sin correo, cálculo de las 14 variables, Blind Indexing `HMAC-SHA256` y carga directa a PostgreSQL 17 de Amplify Gen 3.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install "psycopg[binary]>=3.2"
```

El código vive en el repo y es la única fuente de verdad (antes había una copia aquí que se desactualizaba):

- [`scripts/process_meetup_csv.py`](../scripts/process_meetup_csv.py): lectura de los CSV de Meetup, cruce por `User ID`, las 14 variables, asignación de arquetipo, Blind Indexing y carga a Postgres.
- [`scripts/wrapped_stories.py`](../scripts/wrapped_stories.py): motor de historias. Arma el copy, la predicción y el caption del meme con los datos de cada persona (ver Doc 01, Sección 2).

```bash
# Prueba local con datos sintéticos (sin tocar la base)
python scripts/process_meetup_csv.py \
  --members-csv examples/meetup_members.sample.csv \
  --events-dir examples/events \
  --dry-run

# Carga real (CSV privado en data_private/, nunca trackeado por Git)
export DATABASE_URL="postgresql://..."
export EMAIL_HMAC_PEPPER="$(openssl rand -hex 32)"
python scripts/process_meetup_csv.py \
  --members-csv data_private/meetup_members.csv \
  --events-dir data_private/events \
  --upload-db
```

---

## 4. Kit de Memes Reales Adaptados a AWS + Kiro Navideño

### Criterio de Diseño
- **Slide 4 (Tu Meme del Año):** usa **memes clásicos reales** (Drake, This Is Fine, Surprised Pikachu...) con textos cortos adaptados a AWS y a la vida de un meetup. El reconocimiento instantáneo de la plantilla es lo que dispara los compartidos. No se usan imágenes generadas con IA.
- **Kiro de sticker:** cada meme lleva a Kiro, el fantasma de [kiro.dev](https://kiro.dev), con gorrito navideño y contorno morado para que se lea sobre cualquier fondo. La silueta sale del icono oficial (`https://kiro.dev/icon.svg`).
- **Slide 3 (Carta de Poder):** sigue usando **emblemas vectoriales SVG + foil metálico**. El contraste entre la carta seria y el meme es intencional.
- **Higiene Open-Source:** las plantillas son de terceros. Si prefieres no publicarlas en tu repo, deja solo `public/assets/memes/.gitkeep`: `<PowerMemeFrame />` tiene un respaldo editorial, y cada fork puede regenerar los memes con un comando.

### Generador (`scripts/build_memes.py`)

```bash
pip install pillow "svg.path>=6"
python scripts/build_memes.py            # descarga plantillas a raw_memes/ y genera los 10 .webp
python scripts/build_memes.py --preview  # además guarda PNG de revisión en raw_memes/preview/
python scripts/build_memes.py --only ec2-reserved
```

- Plantillas e icono de Kiro se descargan a `raw_memes/` (ignorado por Git).
- Salida: `public/assets/memes/<nombre>.webp`, lado mayor 900 px, menos de 120 KB (baja la calidad sola si se pasa).
- Para cambiar un chiste o la posición de Kiro, edita la lista `MEMES` del script: cada entrada define la plantilla, las cajas de texto y dónde va el sticker.
- No necesita `ffmpeg`. `scripts/optimize_memes.sh` queda para quien quiera convertir imágenes propias desde `raw_memes/`.

### Los 10 memes

| Archivo | Arquetipo | Plantilla |
| :--- | :--- | :--- |
| `root-chaos.webp` | `root_account` | This Is Fine |
| `ec2-reserved.webp` | `ec2_reserved` | Drake Hotline Bling |
| `lambda-timeout.webp` | `lambda_cold_start` | Anakin y Padmé, 4 paneles |
| `s3-glacier.webp` | `s3_glacier` | Sleeping Shaq |
| `spot-instance.webp` | `spot_instance` | Bob Esponja: "Bueno, yo me voy" |
| `cloudfront-edge.webp` | `cloudfront_edge` | Novio distraído |
| `fresh-iam.webp` | `fresh_iam` | Is This a Pigeon? |
| `auto-scaling.webp` | `auto_scaling` | Buff Doge vs. Cheems |
| `cloudwatch-lurker.webp` | `cloudwatch_lurker` | Homero en el arbusto |
| `404-not-found.webp` | Flujo B (404) | Surprised Pikachu |

Los textos exactos de cada meme están en el Doc 01, Sección 3.

---

## 5. Script de Autodestrucción y Limpieza Post-Evento (`scripts/teardown_event.sh`)

Cuando termine la temporada del Wrapped (ej. Día +45), este script ofrece **2 modos seguros** con confirmación explícita para evitar costos, cumplir Zero-Retention y dejar tu cuenta AWS y tu PC completamente limpias:

- **`--mode archive` (Recomendado si quieres dejar el link vivo como portafolio en tu GitHub):** Borra todos los hashes de miembros y el `email_hmac_pepper` de PostgreSQL (`TRUNCATE`), elimina tus archivos locales en `data_private/`, y deja el sitio online en modo archivo mostrando solo el Landing público y la demo, sin datos de miembros, a `$0`.
- **`--mode destroy` (Nuke Total):** Purga la base de datos, destruye toda la infraestructura en AWS Amplify Gen 3 (`aws amplifygen3 deploy --allow-destroy`) y elimina carpetas locales sensibles (`data_private/`, `.secrets/`, `amplify.local.json`), sin tocar tu código fuente en Git.

```bash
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
  echo "- Mantendrá el sitio público online (modo archivo: solo Landing/demo, sin datos de miembros)."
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
```

---

## 6. Mocks (`src/data/mockWrapped.ts`)

- **Modo Demo Instantáneo al clonar desde GitHub:** Cualquier desarrollador que clone tu repo y corra `npm install && npm run dev` entra automáticamente en `isMockMode === true` (sin necesitar cuenta de AWS ni CSV) usando `src/data/mockWrapped.ts` con 5 correos sintéticos (`camila.ec2@cocha.dev`, `diego.lambda@cocha.dev`, `sofia.glacier@cocha.dev`, `mateo.iam@cocha.dev`, `andrea.root@cocha.dev`, más cualquier otro correo para ver el Flujo `404`).

---

## 7. Prompts Definitivos por Sprint para Antigravity IDE (`agy`)

Guarda los 4 documentos en `docs/` y ejecuta estos prompts en orden estricto:

### Sprint 1 — Base Open-Source Plug & Play, Landing OTP y Visor Responsive (`360px` a `4K`)
```text
Lee primero docs/01_ARQUETIPOS_MEMES_Y_VARIABLES.md, docs/02_DISENO_ANTI_SLOP_ANIMACIONES_Y_RESPONSIVE.md y docs/04_PIPELINE_OPENSOURCE_TEARDOWN_Y_PROMPTS.md.

Inicializa el proyecto Open-Source "AWS Cloud Wrapped" con React, Vite, TypeScript, Tailwind CSS, framer-motion, lucide-react, html-to-image y qrcode (@types/qrcode).

Implementa en el Sprint 1:
1. config/community.config.json exactamente como en el Doc 04, importado por la app para que cualquier comunidad solo edite ese archivo (nombre, ciudad, regionTag, meetupUrl, moneda, año, hora local de reset UTC).
2. Fuentes Google Fonts en index.html: Space Grotesk (400, 500, 600, 700) y JetBrains Mono (400, 500, 700), viewport-fit=cover y theme-color #070A0F.
3. src/styles/tokens.css con todas las variables CSS, .console-dot-grid, .liquid-glass, .film-grain y @keyframes story-progress del Doc 02. Cumple estrictamente el Manifiesto Anti-AI-Slop (cero gradientes morado/cian neón, cero lluvias de emojis).
4. src/types/wrapped.ts y src/data/mockWrapped.ts con 5 miembros sintéticos (@cocha.dev) (cero PII real).
5. src/services/wrappedService.ts en modo mock automático cuando falten variables de Amplify (acepta cualquier código de 6 dígitos en local) + soporte visual para isDailyQuotaExceeded (aviso amigable de límite diario usando utcResetLocalTimeLabel).
6. Pantalla 0 (Landing + transición layout a 6 casillas OTP con auto-submit en el 6to dígito y micro-shake en error) + pill discreto "Modo Demo Local" con botones rápidos (EC2 / Lambda / Glacier / 404) visible solo si isMockMode === true.
7. <StoryViewport/> responsive de 360px a 4K (100dvh + safe areas en mobile; Cinema Stage centrado con HUD de teclado en desktop >= 1024px), barras CSS puras, tap 30%/70% respetando data-no-story-nav="true", long-press > 180ms para pausar, swipe horizontal y teclado. Envuelve la app en <MotionConfig reducedMotion="user">.
```

### Sprint 2 — Los 6 Slides, 9 Firmas de Reveal, Carta de Poder, Meme Frame y Flujo 404
```text
Lee docs/01_ARQUETIPOS_MEMES_Y_VARIABLES.md y docs/02_DISENO_ANTI_SLOP_ANIMACIONES_Y_RESPONSIVE.md (Sección 4).

Construye los 6 slides y el Flujo B con composiciones distintas entre sí y físicas de src/lib/motion.ts:
1. Slide 1 (Billing Alert): tensión inicial en rojo con contador subiendo rápido que frena, se tacha y colapsa a $0.00 USD en verde terminal + eventos, días en la nube y ahorro en moneda local desde community.config.json.
2. Slide 2 (Timeline Trazado): línea vertical SVG con pathLength conectando firstDeployEvent y peakMonth + mini-barras minimalistas destacando el mes pico y signatureEvent.
3. Slide 3 (<ArchetypePowerCard/>): implementa las 9 firmas de reveal por archetype.id, efecto 3D Tilt + brillo foil especular reactivo al puntero/toque, emblema vectorial limpio, badge de rareza, habilidad especial, debilidad y 3 barras RPG (UPTIME, HYPE, NETWORKING).
4. Slide 4 (<PowerMemeFrame/>): marco estilo expediente técnico, placeholder editorial limpio si falta el .webp en /public/assets/memes/, animación Stamp Slam con SPRING_STAMP para memeStamp (y micro-retroceso de 2px), caption dinámico y botón data-no-story-nav="true" "Guardar este meme".
5. Slide 5 (Ranking + Forecast): número gigante tabular-nums "Top X%" + caja terminal con efecto typewriter (> forecast --year 2027) y cursor naranja parpadeante.
6. Slide 6 (Recibo Cloud Final): animación de impresión térmica desde arriba (clip-path), sin auto-avance, con botones "Compartir en Stories / WhatsApp", "Descargar PNG (9:16)".
7. Flujo B (404 con FOMO): pantalla HTTP 404 con <PowerMemeFrame/> (404-not-found.webp), CTA hacia meetupUrl.

Verifica que todos los slides quepan sin scroll interno en 360x640 y 390x844.
```

### Sprint 3 — Motor Blindado de Exportación 9:16 y 4:5 (IG Stories, WhatsApp y LinkedIn)
```text
Lee la Sección 6 de docs/02_DISENO_ANTI_SLOP_ANIMACIONES_Y_RESPONSIVE.md.

Implementa el motor de generación y compartición a prueba de Safari iOS y WebViews de WhatsApp/Instagram:
1. src/components/share/ShareableStoryCard.tsx: offscreen bajo demanda a 1080x1920 px respetando Safe Zone superior (220px), bloque central seguro 1080x1440px (padding lateral 72px) y Safe Zone inferior (260px). PROHIBIDO backdrop-filter aquí (usa gradientes translúcidos pre-horneados con borde hairline). Incluye QR generado como DataURL PNG con qrcode.
2. src/components/share/ShareableMemeCard.tsx: offscreen 1080x1350 px (4:5) para "Guardar este meme" del Slide 4.
3. src/hooks/useShareCard.ts: espera document.fonts.ready, ejecuta warm-up render en iOS antes de toBlob({ pixelRatio: 1, cacheBust: true }), e implementa la cascada de 3 niveles (Nivel 1: navigator.share con File; Nivel 2: descarga directa; Nivel 3: modal <ManualSaveModal/> para WebViews de Instagram/WhatsApp/Facebook).
4. Conecta los botones de Slide 4 y Slide 6 con estado de carga y manejo de errores limpio.
```

### Sprint 4 — Backend Amplify Gen 3 (Solo Email OTP Integrado) + Scripts Open-Source y Zero-PII
```text
Lee docs/03_ARQUITECTURA_AMPLIFY_GEN3_Y_SEGURIDAD.md (v2.0) y docs/04_PIPELINE_OPENSOURCE_TEARDOWN_Y_PROMPTS.md (v3.0).

Completa el backend Amplify Gen 3 y los utilitarios del repositorio Open-Source:
1. Crea amplify.jsonc usando únicamente el Email OTP integrado (SIN SES, SIN SMTP y SIN email-templates) y expone AMPLIFY_BACKEND_URL y AMPLIFY_BACKEND_PUBLISHABLE_KEY en vite.config.ts.
2. Instala @aws-amplifygen3/backend-client-js y conecta src/lib/amplifyBackend.ts y src/services/wrappedService.ts (Zero-IDOR via backend.rpc('get_my_wrapped') con reintento ante 503, restauración de sesión al recargar con backend.auth.getSession() y fallback a mock).
3. Crea la migración SQL en migrations/ con el esquema private (app_internal_config y member_wrapped con RLS/REVOKE) y public.get_my_wrapped() SECURITY DEFINER con pgcrypto HMAC-SHA256.
4. Agrega scripts/process_meetup_csv.py, scripts/optimize_memes.sh, scripts/check_no_pii.py, scripts/teardown_event.sh, examples/meetup_members.sample.csv, examples/events/2026-10-18_AWS_Student_Community_Day_Cochabamba.sample.csv, .gitignore estricto y las meta-etiquetas CSP/referrer en index.html.
5. Genera un README.md claro y atractivo para GitHub (con badges sobrios, guía "Crea el Wrapped de tu AWS User Group en 3 pasos", arquitectura Zero-PII, licencia MIT y tabla de contribución).
```

---

## 8. Checklist Final (GitHub Open-Source + Lanzamiento + Teardown)

### Antes de hacer el repo público en GitHub
- [ ] Ejecutado `python scripts/check_no_pii.py` con resultado `[OK] Auditoría Zero-PII aprobada`.
- [ ] Verificado con `git status` que `data_private/`, `raw_memes/`, `.secrets/` y `amplify.local.json` **no** aparecen trackeados.
- [ ] Probado `npm run dev` en limpio (sin variables AWS): la app abre en Modo Demo Local y se pueden ver todos los arquetipos y el 404.
- [ ] Probado `python scripts/process_meetup_csv.py --members-csv examples/meetup_members.sample.csv --events-dir examples/events --dry-run`: procesa los 12 miembros sintéticos y cubre los 9 arquetipos.

### Lanzamiento en Producción (AWS Amplify Gen 3)
- [ ] Memes `.webp` generados (`< 120 KB`) con `python scripts/build_memes.py`.
- [ ] `aws amplifygen3 env edit --env preview --deploy-on-fork-pull-request disable`.
- [ ] `aws amplifygen3 deploy --env production` y migraciones verificadas.
- [ ] CSV real en `data_private/` cargado en producción con `--upload-db` y Pen-Test de los 2 comandos `curl` del Doc 03 aprobado.
- [ ] QA en iPhone (Safari + WebView WhatsApp) y Android (Chrome + WebView WhatsApp): OTP, 60fps, tarjeta `1080×1920`, botón de meme `4:5` y Flujo 404.

### Cierre Post-Evento (Día +45)
- [ ] Si quieres conservar la web como demo/portafolio en tu GitHub: `DATABASE_URL="..." bash scripts/teardown_event.sh --mode archive`.
- [ ] Si quieres apagar y destruir toda la infraestructura en AWS: `DATABASE_URL="..." bash scripts/teardown_event.sh --mode destroy`.