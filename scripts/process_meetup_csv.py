#!/usr/bin/env python3
"""
AWS Cloud Wrapped — Pipeline Plug & Play (Meetup Pro + Attendee CSVs -> Amplify Gen 3 Postgres)
Cero correos en texto plano en la nube (Blind Indexing HMAC-SHA256) y cero PII en logs.

Ejemplos de uso:
  # 1. Prueba local con datos sintéticos (sin tocar BD)
  python scripts/process_meetup_csv.py \
    --members-csv examples/meetup_members.sample.csv \
    --events-dir examples/events \
    --dry-run

  # 2. Producción real (CSV privado en data_private/ nunca trackeado por Git)
  export DATABASE_URL="postgresql://..."
  export EMAIL_HMAC_PEPPER="$(openssl rand -hex 32)"
  python scripts/process_meetup_csv.py \
    --members-csv data_private/meetup_members.csv \
    --events-dir data_private/events \
    --upload-db
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import hmac
import io
import json
import os
import re
import secrets
import sys
import unicodedata
from collections import Counter, defaultdict
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))
from wrapped_stories import Facts, StoryWriter  # noqa: E402

DEFAULT_CONFIG: dict[str, Any] = {
    "year": 2026,
    "nextYear": 2027,
    "communityName": "AWS User Group Cochabamba",
    "city": "Cochabamba",
    "arnNamespace": "ug-cocha",
    # Valor de mercado en Bs. de lo que la comunidad regala por evento (pizza, refresco/café,
    # stickers y la charla o workshop, a precio de curso corto en Bolivia). Cada asistencia
    # toma un valor del rango, fijo por persona y evento.
    "savedPerEventBs": {"min": 70, "max": 130},
    "savedBigEventBs": {"min": 180, "max": 280},
    "hoursPerEvent": 2.5,
    "totalCommunityEvents": 10,
    "signatureEventName": "AWS Student Community Day Cochabamba",
    "ttlDays": 45,
}

MONTHS_ES = {
    1: "Enero", 2: "Febrero", 3: "Marzo", 4: "Abril",
    5: "Mayo", 6: "Junio", 7: "Julio", 8: "Agosto",
    9: "Septiembre", 10: "Octubre", 11: "Noviembre", 12: "Diciembre",
}

ARCHETYPE_CATALOG: dict[str, dict[str, Any]] = {
    "root_account": {
        "title": "IAM Root Account (Sin MFA)",
        "subtitle": "Tienes todas las llaves y ningún minuto libre.",
        "rarity": "MYTHIC",
        "accentHex": "#F59E0B",
        "specialAbility": "Rescate HDMI: consigue un adaptador que funcione faltando 4 minutos para empezar.",
        "weakness": "Nunca escuchó una charla completa sin levantarse. Ni una.",
        "memeAsset": "/assets/memes/root-chaos.webp",
        "memeStamp": "ROOT // NO MFA",
    },
    "ec2_reserved": {
        "title": "EC2 Reserved Instance",
        "subtitle": "Te reservaste el año entero para la comunidad.",
        "rarity": "LEGENDARY",
        "accentHex": "#FF9900",
        "specialAbility": "Radar de primera fila: llega antes que el proyector.",
        "weakness": "No sabe decir que no a un workshop con pizza.",
        "memeAsset": "/assets/memes/ec2-reserved.webp",
        "memeStamp": "99.9% UPTIME",
    },
    "lambda_cold_start": {
        "title": "AWS Lambda en Cold Start",
        "subtitle": "Muchas ganas. Arranque lento.",
        "rarity": "EPIC",
        "accentHex": "#FB7185",
        "specialAbility": "'Asistiré' exprés: confirma en 0.2 segundos con toda la fe del lunes.",
        "weakness": "El tráfico de las 6:30, la lluvia sorpresa y la cama calientita.",
        "memeAsset": "/assets/memes/lambda-timeout.webp",
        "memeStamp": "504 TIMEOUT",
    },
    "s3_glacier": {
        "title": "S3 Glacier Deep Archive",
        "subtitle": "Apareces poco, pero cuando apareces, se nota.",
        "rarity": "RARE",
        "accentHex": "#38BDF8",
        "specialAbility": "Despertar selectivo: ignora 9 avisos y aparece justo en el evento grande.",
        "weakness": "Tarda meses en descongelarse entre un meetup y otro.",
        "memeAsset": "/assets/memes/s3-glacier.webp",
        "memeStamp": "RESTORED",
    },
    "spot_instance": {
        "title": "EC2 Spot Instance",
        "subtitle": "Llegas sin avisar, aprovechas todo y desapareces.",
        "rarity": "RARE",
        "accentHex": "#A3E635",
        "specialAbility": "Entrada ninja: llega a la mejor charla y se va con los stickers.",
        "weakness": "Cualquier plan de último momento le gana al networking.",
        "memeAsset": "/assets/memes/spot-instance.webp",
        "memeStamp": "-90% COST",
    },
    "cloudfront_edge": {
        "title": "CloudFront Edge Cache",
        "subtitle": "No vas a todos, pero nunca te pierdes el más grande.",
        "rarity": "UNCOMMON",
        "accentHex": "#2DD4BF",
        "specialAbility": "Olfato de evento grande: sabe qué fecha va a reventar de gente.",
        "weakness": "Los meetups chiquitos del martes no le llegan.",
        "memeAsset": "/assets/memes/cloudfront-edge.webp",
        "memeStamp": "LOW LATENCY",
    },
    "fresh_iam": {
        "title": "New IAM User (ReadOnly)",
        "subtitle": "Recién llegas, y ya con tu primer check-in.",
        "rarity": "UNCOMMON",
        "accentHex": "#22C55E",
        "specialAbility": "Pregunta sin miedo: hace la pregunta que todos tenían y nadie hizo.",
        "weakness": "Todavía confunde dos servicios con nombre parecido (como todos).",
        "memeAsset": "/assets/memes/fresh-iam.webp",
        "memeStamp": "NEW POLICY",
    },
    "auto_scaling": {
        "title": "EC2 Auto Scaling Group",
        "subtitle": "Subes cuando el tema vale la pena, bajas cuando la agenda aprieta.",
        "rarity": "COMMON",
        "accentHex": "#F97316",
        "specialAbility": "Balance perfecto: trabajo o U, y aun así comunidad.",
        "weakness": "Si hay dos eventos la misma semana, necesita 15 días para recuperarse.",
        "memeAsset": "/assets/memes/auto-scaling.webp",
        "memeStamp": "SCALED OUT",
    },
    "cloudwatch_lurker": {
        "title": "CloudWatch Silent Observer",
        "subtitle": "Lo viste todo desde el grupo de WhatsApp.",
        "rarity": "ANOMALY",
        "accentHex": "#94A3B8",
        "specialAbility": "Visto en 4 segundos: lee cada anuncio y reacciona con pulgar arriba.",
        "weakness": "Pasar del chat a la silla.",
        "memeAsset": "/assets/memes/cloudwatch-lurker.webp",
        "memeStamp": "OBSERVING",
    },
}


def load_config(config_path: Path | None) -> dict[str, Any]:
    cfg = dict(DEFAULT_CONFIG)
    if config_path and config_path.exists():
        cfg.update(json.loads(config_path.read_text(encoding="utf-8")))
    return cfg


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    """CSV tal cual sale de Meetup o re-guardado en Excel (UTF-8 o Windows-1252, coma o punto y coma)."""
    raw = path.read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp1252")
    header = text.split("\n", 1)[0]
    delimiter = ";" if header.count(";") > header.count(",") else ","
    return list(csv.DictReader(io.StringIO(text, newline=""), delimiter=delimiter))


def is_big_event(name: str, signature: str) -> bool:
    n = name.lower()
    return n == signature.lower() or "community day" in n


def estimate_savings_bs(email_hash: str, event_names: list[str], attended: int, signature: str, cfg: dict[str, Any]) -> int:
    """Suma por asistencia un valor del rango (múltiplos de 5), estable para la misma persona y evento."""
    total = 0
    for i in range(attended):
        name = event_names[i] if i < len(event_names) else f"evento-{i}"
        rng = cfg["savedBigEventBs"] if is_big_event(name, signature) else cfg["savedPerEventBs"]
        lo, hi = int(rng["min"]), int(rng["max"])
        h = int(hashlib.sha256(f"{email_hash}:{name.lower()}".encode()).hexdigest()[:8], 16)
        total += lo + (h % ((hi - lo) // 5 + 1)) * 5
    return total


def normalize_email(raw: str) -> str:
    return (raw or "").strip().lower()


def compute_email_hmac(email_norm: str, pepper: str) -> str:
    return hmac.new(pepper.encode("utf-8"), email_norm.encode("utf-8"), hashlib.sha256).hexdigest()


def extract_first_name(full_name: str) -> str:
    cleaned = re.sub(r"\s+", " ", (full_name or "").strip())
    return cleaned.split(" ")[0][:24].capitalize() if cleaned else "Builder"


def slugify_ascii(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-")[:18] or "builder"


def parse_date_flexible(raw: str) -> date | None:
    s = (raw or "").strip()
    if not s:
        return None
    s_short = s.split("T")[0].split(" ")[0]
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%B %d, %Y", "%b %d, %Y", "%d-%m-%Y"):
        for candidate in (s, s_short):
            try:
                return datetime.strptime(candidate, fmt).date()
            except ValueError:
                continue
    return None


def get_col(row: dict[str, str], candidates: list[str], default: str = "") -> str:
    lower_map = {k.strip().lower(): v for k, v in row.items() if k}
    for name in candidates:
        val = lower_map.get(name.lower())
        if val is not None and str(val).strip() != "":
            return str(val).strip()
    return default


def safe_int(raw: str, default: int = 0) -> int:
    try:
        return int(float(raw))
    except (TypeError, ValueError):
        return default


def clamp(value: int, low: int = 15, high: int = 99) -> int:
    return max(low, min(high, value))


def parse_events_field(raw: str, year: int) -> list[tuple[date, str]]:
    result: list[tuple[date, str]] = []
    if not raw:
        return result
    for chunk in raw.split(";"):
        chunk = chunk.strip()
        if not chunk:
            continue
        if "|" in chunk:
            d_str, name = chunk.split("|", 1)
            result.append((parse_date_flexible(d_str) or date(year, 10, 1), name.strip()))
        else:
            result.append((date(year, 10, 1), chunk))
    return sorted(result, key=lambda x: x[0])


def rsvp_timing(advance_days: list[int]) -> dict[str, Any] | None:
    """Madrugador (RSVP >= 7 días antes) o de último minuto (<= 1 día). Solo con 2+ reservas fechadas."""
    if len(advance_days) < 2:
        return None
    early = round(100 * sum(d >= 7 for d in advance_days) / len(advance_days))
    late = round(100 * sum(d <= 1 for d in advance_days) / len(advance_days))
    if early >= 60:
        return {"kind": "early", "pct": early}
    if late >= 50:
        return {"kind": "last_minute", "pct": late}
    return None


def load_events_directory(
    events_dir: Path,
    uid_to_email: dict[str, str],
    year: int,
) -> tuple[dict[str, list[tuple[date, str]]], dict[str, int], dict[str, list[int]], list[tuple[date, str, int]], list[str]]:
    """
    Lee CSVs oficiales de Meetup 'Attendee details' (sin columna Email, cruza por User ID)
    y también soporta CSVs externos con columna Email.

    El export de Meetup no trae la fecha ni el nombre del evento adentro: salen del nombre del
    archivo, que debe ser `AAAA-MM-DD_Nombre_del_evento.csv`. Los que no cumplen se rechazan.
    """
    attended_by_email: dict[str, list[tuple[date, str]]] = defaultdict(list)
    rsvp_by_email: dict[str, int] = defaultdict(int)
    # Días de anticipación de cada RSVP 'yes' (Meetup no exporta hora de llegada, solo 'RSVPed on').
    advance_days_by_email: dict[str, list[int]] = defaultdict(list)
    event_files: list[tuple[date, str, int]] = []
    problems: list[str] = []

    for csv_path in sorted(events_dir.glob("*.csv")):
        stem = csv_path.stem.replace(".sample", "")
        match = re.match(r"^(\d{4}-\d{2}-\d{2})[_ -](.+)$", stem)
        ev_date = parse_date_flexible(match.group(1)) if match else None
        if not match or not ev_date:
            problems.append(f"{csv_path.name}: renómbralo como AAAA-MM-DD_Nombre_del_evento.csv (ignorado)")
            continue
        if ev_date.year != year:
            problems.append(f"{csv_path.name}: es de {ev_date.year}, no de {year} (ignorado)")
            continue
        ev_name = match.group(2).replace("_", " ").strip()
        attendees = 0

        for row in read_csv_rows(csv_path):
            user_id = get_col(row, ["user id", "member id", "id"])
            email = normalize_email(get_col(row, ["email", "correo", "e-mail"])) or uid_to_email.get(user_id, "")
            if not email:
                continue

            rsvp_status = get_col(row, ["rsvp", "response", "estado", "status"], "yes").lower()
            checked_in = get_col(row, ["checked in", "attended", "asistio", "asistió", "attendance"], "").lower()
            is_host = get_col(row, ["event host"]).lower() in ("yes", "true", "1")
            rsvp_yes = rsvp_status in ("yes", "si", "sí", "going", "1", "true")

            if rsvp_yes or is_host:
                rsvp_by_email[email] += 1
                rsvped_on = parse_date_flexible(get_col(row, ["rsvped on", "rsvp date", "fecha rsvp"]))
                if rsvped_on and rsvped_on <= ev_date:
                    advance_days_by_email[email].append((ev_date - rsvped_on).days)

            # Sin columna de asistencia, RSVP 'yes' cuenta como asistió (es lo único que exporta Meetup).
            is_attended = (
                is_host
                or checked_in in ("yes", "si", "sí", "1", "true", "checked in", "attended", "asistió", "asistio", "present")
                or (checked_in == "" and rsvp_yes)
            )
            if is_attended:
                attended_by_email[email].append((ev_date, ev_name))
                attendees += 1

        event_files.append((ev_date, ev_name, attendees))

    return attended_by_email, rsvp_by_email, advance_days_by_email, event_files, problems


def compute_peak_month(events: list[tuple[date, str]], signature_month: int) -> str:
    """Mes con más asistencias.

    Lo normal es ir a 1 evento por mes, así que los empates son la regla. Antes se desempataba
    con el mes más reciente y casi todos salían con "pico en Diciembre". Ahora:
      - si un mes tiene más asistencias que el resto, gana ese mes;
      - si hay empate y fue en 6 meses distintos o más, es "Todo el año";
      - si no, gana el mes de su evento más concurrido.
    """
    counts = Counter(d.month for d, _ in events)
    top = max(counts.values())
    tied = sorted(m for m, c in counts.items() if c == top)
    if len(tied) == 1:
        return MONTHS_ES[tied[0]]
    if len(counts) >= 6:
        return "Todo el año"
    return MONTHS_ES[signature_month if signature_month in tied else tied[-1]]


def pick_archetype(
    role: str,
    attended: int,
    rsvp_yes: int,
    total_events: int,
    days_in_cloud: int,
    cold_start_rate: float,
    joined_date: date | None,
    attended_signature_event: bool,
    end_of_year: date,
) -> str:
    role_l = role.lower()
    if any(k in role_l for k in ("lead", "organizer", "organizador", "co-organizer", "volunteer", "voluntario", "speaker")):
        return "root_account"
    if attended >= max(5, round(total_events * 0.70)):
        return "ec2_reserved"
    if rsvp_yes >= 3 and (attended <= 1 or cold_start_rate >= 65.0):
        return "lambda_cold_start"
    if days_in_cloud >= 180 and attended == 1:
        return "s3_glacier"
    if 2 <= attended <= 3 and not attended_signature_event:
        return "spot_instance"
    if attended_signature_event and attended >= 2:
        return "cloudfront_edge"
    if joined_date and (end_of_year - joined_date).days <= 120 and attended >= 1:
        return "fresh_iam"
    if total_events > 0 and (attended / total_events) >= 0.40:
        return "auto_scaling"
    if attended >= 1:
        return "spot_instance"
    return "cloudwatch_lurker"


def process_members(
    members_csv: Path,
    pepper: str,
    cfg: dict[str, Any],
    events_dir: Path | None,
) -> tuple[list[dict[str, Any]], int, dict[str, Any]]:
    year = int(cfg["year"])
    end_of_year = date(year, 12, 31)
    hours_per_event = float(cfg["hoursPerEvent"])
    arn_ns = str(cfg["arnNamespace"])
    city = str(cfg["city"])

    # Paso 1: Leer miembros y construir índice User ID -> Email
    parsed_member_rows: list[dict[str, str]] = []
    uid_to_email: dict[str, str] = {}
    skipped_no_email = 0

    for row in read_csv_rows(members_csv):
        email = normalize_email(get_col(row, ["email", "correo", "e-mail"]))
        if not email or "@" not in email:
            skipped_no_email += 1
            continue
        uid = get_col(row, ["user id", "member id", "id"])
        if uid:
            uid_to_email[uid] = email
        parsed_member_rows.append(row)

    # Paso 2: Cruzar carpeta opcional de eventos por User ID / Email
    dir_attended: dict[str, list[tuple[date, str]]] = defaultdict(list)
    dir_rsvp: dict[str, int] = defaultdict(int)
    dir_advance: dict[str, list[int]] = defaultdict(list)
    event_files: list[tuple[date, str, int]] = []
    problems: list[str] = []

    if events_dir and events_dir.exists():
        dir_attended, dir_rsvp, dir_advance, event_files, problems = load_events_directory(events_dir, uid_to_email, year)

    # Con CSVs de eventos del año, la asistencia sale de ahí. Las columnas 'Meetups attended',
    # 'RSVPed Yes' y 'No shows' del export de miembros son totales históricos, no del año.
    year_scoped = bool(event_files)
    total_events = max(int(cfg["totalCommunityEvents"]), len(event_files))

    # Paso 3: Consolidar filas únicas por correo
    raw_rows: list[dict[str, Any]] = []
    seen_emails: set[str] = set()

    for row in parsed_member_rows:
        email = normalize_email(get_col(row, ["email", "correo", "e-mail"]))
        if email in seen_emails:
            continue
        seen_emails.add(email)

        full_name = get_col(row, ["name", "nombre", "member name"])
        role = get_col(row, ["role", "rol", "title"], "member")
        if get_col(row, ["assistant organizer"]).lower() in ("yes", "true", "1"):
            role = "organizer"

        joined = parse_date_flexible(
            get_col(row, ["joined group on", "joined", "fecha de ingreso", "joined_date"])
        )

        # Fusionar eventos del CSV por evento + columna Events consolidada sin duplicar
        ev_from_dir = dir_attended.get(email, [])
        ev_from_col = parse_events_field(get_col(row, ["events", "eventos"]), year)
        merged_map = {(d, n.lower()): (d, n) for d, n in (ev_from_col + ev_from_dir)}
        events_list = sorted(merged_map.values(), key=lambda x: x[0])

        if year_scoped:
            attended = len(events_list)
            rsvp_yes = max(attended, dir_rsvp.get(email, 0))
        else:
            attended_col = get_col(row, ["meetups attended", "attended", "events attended", "asistencias"])
            rsvp_col = get_col(row, ["rsvped 'yes'", "rsvped yes", "rsvps yes", "rsvp_yes", "yes rsvps", "total rsvps"])
            no_shows_col = get_col(row, ["no shows", "noshows"])
            attended = max(len(events_list), safe_int(attended_col, 0))
            rsvp_yes = max(attended, safe_int(rsvp_col, 0), attended + safe_int(no_shows_col, 0))

        raw_rows.append({
            "email": email,
            "first_name": extract_first_name(full_name),
            "role": role,
            "joined_date": joined,
            "attended": attended,
            "rsvp_yes": rsvp_yes,
            "events": events_list,
            "rsvp_timing": rsvp_timing(dir_advance.get(email, [])),
        })

    # Convocatoria por evento contada una sola vez por persona, sin importar de qué fuente vino.
    event_popularity: Counter[str] = Counter(n for rr in raw_rows for _, n in rr["events"])

    global_signature = (
        cfg.get("signatureEventName")
        or (event_popularity.most_common(1)[0][0] if event_popularity else "AWS Community Day")
    )

    active_counts = sorted([r["attended"] for r in raw_rows if r["attended"] > 0])
    total_active = max(1, len(active_counts))

    # Calendario de la comunidad reconstruido con lo que fue alguien. Si no tiene todos los
    # eventos del año, no se puede afirmar una racha ni qué evento faltó: esas frases se omiten.
    calendar = sorted({(d, n.lower()): (d, n) for rr in raw_rows for d, n in rr["events"]}.values())
    calendar_complete = len(calendar) >= total_events

    writer = StoryWriter()
    processed: list[dict[str, Any]] = []
    for r in raw_rows:
        email_hash = compute_email_hmac(r["email"], pepper)
        flavor_seed = int(email_hash[:8], 16) % 3
        attended = r["attended"]
        rsvp_yes = r["rsvp_yes"]

        sla_uptime = round((attended / max(1, total_events)) * 100.0, 1)
        cold_start_rate = (
            round(((max(0, rsvp_yes - attended)) / max(1, rsvp_yes)) * 100.0, 1)
            if rsvp_yes > 0
            else 0.0
        )
        days_in_cloud = max(1, (end_of_year - r["joined_date"]).days) if r["joined_date"] else 180

        if attended > 0:
            strictly_higher = sum(1 for c in active_counts if c > attended)
            percentile = max(1, min(99, round(((strictly_higher + 1) / total_active) * 100)))
        else:
            percentile = 99

        if r["events"]:
            first_deploy = r["events"][0][1]
            # Evento más concurrido al que fue; ante empate, el más reciente.
            user_sig_date, user_signature = max(
                r["events"], key=lambda ev: (event_popularity.get(ev[1], 0), ev[0])
            )
            peak_month = compute_peak_month(r["events"], user_sig_date.month)
            attended_sig = any(name.lower() == str(global_signature).lower() for _, name in r["events"])
        else:
            first_deploy = f"Próximamente en {cfg['nextYear']}"
            peak_month = "Standby"
            # Sin asistencias no hay evento insignia propio. Antes se le asignaba el de la
            # comunidad, y el timeline mostraba un evento al que la persona nunca fue.
            user_signature = ""
            attended_sig = False

        archetype_id = pick_archetype(
            role=r["role"],
            attended=attended,
            rsvp_yes=rsvp_yes,
            total_events=total_events,
            days_in_cloud=days_in_cloud,
            cold_start_rate=cold_start_rate,
            joined_date=r["joined_date"],
            attended_signature_event=attended_sig,
            end_of_year=end_of_year,
        )
        cat = ARCHETYPE_CATALOG[archetype_id]

        attended_keys = {(d, n.lower()) for d, n in r["events"]}
        streak, best = 0, 0
        for d, n in calendar:
            streak = streak + 1 if (d, n.lower()) in attended_keys else 0
            best = max(best, streak)
        story = writer.write(
            archetype_id,
            Facts(
                attended=attended,
                total=total_events,
                rsvp=rsvp_yes,
                days=days_in_cloud,
                city=city,
                year=year,
                next_year=int(cfg["nextYear"]),
                global_sig=str(global_signature),
                went_sig=attended_sig,
                sig_ev=user_signature,
                first_ev=r["events"][0][1] if r["events"] else "",
                first_month=MONTHS_ES[r["events"][0][0].month] if r["events"] else "",
                last_ev=r["events"][-1][1] if r["events"] else "",
                last_month=MONTHS_ES[r["events"][-1][0].month] if r["events"] else "",
                peak=peak_month,
                streak=best if calendar_complete else 0,
                missed_names=(
                    [n for d, n in calendar if (d, n.lower()) not in attended_keys] if calendar_complete else []
                ),
            ),
            key=email_hash,
        )
        user_arn = f"arn:aws:{arn_ns}:{year}:member/{slugify_ascii(r['first_name'])}-{email_hash[:4]}"

        stats = {
            "attendedCount": attended,
            "rsvpYesCount": rsvp_yes,
            "totalCommunityEvents": total_events,
            "slaUptime": sla_uptime,
            "coldStartRate": cold_start_rate,
            "daysInCloud": days_in_cloud,
            "communityPercentile": percentile,
            "freeTierSavedBs": estimate_savings_bs(
                email_hash, [n for _, n in r["events"]], attended, str(global_signature), cfg
            ),
            "estimatedHoursLearned": round(attended * hours_per_event, 1),
            "peakMonth": peak_month,
            "firstDeployEvent": first_deploy,
            "signatureEvent": user_signature,
        }
        if r["rsvp_timing"]:
            stats["rsvpTiming"] = r["rsvp_timing"]

        power_stats = {
            "uptime": clamp(int(round(sla_uptime))),
            "hype": clamp(int(round((rsvp_yes / max(1, total_events)) * 100))),
            "networking": clamp(int(round(sla_uptime * 0.75 + (25 if attended_sig else 8)))),
        }

        payload = {
            "year": year,
            "firstName": r["first_name"],
            "userArn": user_arn,
            "flavorSeed": flavor_seed,
            "stats": stats,
            "archetype": {
                "id": archetype_id,
                "title": cat["title"],
                "subtitle": cat["subtitle"],
                "rarity": cat["rarity"],
                "accentHex": cat["accentHex"],
                "specialAbility": cat["specialAbility"],
                "weakness": cat["weakness"],
                "copy": story["copy"],
                "powerStats": power_stats,
                "memeAsset": cat["memeAsset"],
                "memeStamp": cat["memeStamp"],
                "memeCaption": story["memeCaption"],
            },
            "forecast2027": story["forecast"],
        }

        processed.append({
            "email_hash": email_hash,
            "first_name": r["first_name"],
            "user_arn": user_arn,
            "archetype_id": archetype_id,
            "payload": payload,
        })

    report = {
        "year_scoped": year_scoped,
        "event_files": event_files,
        "problems": problems,
        "total_events": total_events,
        "members_without_events": sum(1 for r in raw_rows if not r["events"]),
    }
    return processed, skipped_no_email, report


def upload_to_postgres(
    database_url: str,
    pepper: str,
    records: list[dict[str, Any]],
    ttl_days: int,
) -> None:
    import psycopg

    expires_at = datetime.now(timezone.utc) + timedelta(days=ttl_days)
    with psycopg.connect(database_url, autocommit=False) as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                insert into private.app_internal_config (key, value, updated_at)
                values ('email_hmac_pepper', %s, now())
                on conflict (key) do update
                  set value = excluded.value,
                      updated_at = now()
                """,
                (pepper,),
            )
            cur.executemany(
                """
                insert into private.member_wrapped (email_hash, first_name, user_arn, payload, expires_at)
                values (%s, %s, %s, %s::jsonb, %s)
                on conflict (email_hash) do update
                  set first_name = excluded.first_name,
                      user_arn = excluded.user_arn,
                      payload = excluded.payload,
                      expires_at = excluded.expires_at
                """,
                [
                    (rec["email_hash"], rec["first_name"], rec["user_arn"], json.dumps(rec["payload"], ensure_ascii=False), expires_at)
                    for rec in records
                ],
            )
        conn.commit()
    print(f"[OK] Cargados {len(records)} hashes en Postgres Amplify Gen 3 (TTL: {ttl_days} días). Cero correos planos.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Pipeline Plug & Play Meetup CSV -> Amplify Gen 3 Postgres")
    parser.add_argument("--members-csv", type=Path, required=True, help="CSV de miembros (Meetup Pro export)")
    parser.add_argument("--events-dir", type=Path, default=None, help="Carpeta opcional con CSVs Attendee details")
    parser.add_argument("--config", type=Path, default=Path("config/community.config.json"), help="Config de comunidad")
    parser.add_argument("--dry-run", action="store_true", help="Solo muestra distribución anónima sin escribir en BD")
    parser.add_argument("--upload-db", action="store_true", help="Carga en Postgres usando DATABASE_URL")
    args = parser.parse_args()

    if not args.members_csv.exists():
        print(f"[ERROR] No existe: {args.members_csv}", file=sys.stderr)
        sys.exit(1)

    cfg = load_config(args.config)
    pepper = os.environ.get("EMAIL_HMAC_PEPPER", "").strip()
    if not pepper and args.upload_db and not args.dry_run:
        # Un pepper nuevo en cada carga cambia todos los hashes y deja filas huérfanas.
        print("[ERROR] Falta EMAIL_HMAC_PEPPER (usa siempre el mismo, guardado en .secrets/).", file=sys.stderr)
        sys.exit(1)
    pepper = pepper or secrets.token_hex(32)
    if len(pepper) < 32:
        print("[ERROR] EMAIL_HMAC_PEPPER debe tener >= 32 caracteres.", file=sys.stderr)
        sys.exit(1)

    records, skipped, report = process_members(args.members_csv, pepper, cfg, args.events_dir)

    # Reporte anónimo: sin correos ni nombres.
    print(f"[EVENTOS] {len(report['event_files'])} CSV de eventos de {cfg['year']} | total del año usado: {report['total_events']}")
    for ev_date, ev_name, attendees in sorted(report["event_files"]):
        print(f"  - {ev_date.isoformat()}  {ev_name}  ({attendees} asistentes)")
    for problem in report["problems"]:
        print(f"  [AVISO] {problem}")
    if report["year_scoped"]:
        print("[FUENTE] Asistencia del año desde los CSV de eventos (se ignoran los totales históricos del CSV de miembros).")
    else:
        print("[AVISO] Sin CSV de eventos: se usan 'Meetups attended' y 'RSVPed Yes', que en Meetup son totales históricos.")
    if len(report["event_files"]) < int(cfg["totalCommunityEvents"]):
        print(f"[AVISO] config dice {cfg['totalCommunityEvents']} eventos y hay {len(report['event_files'])} CSV: "
              "sin todos los eventos no se calculan rachas ni 'te perdiste X'.")

    dist = Counter(r["archetype_id"] for r in records)
    print(f"[SUMMARY] Procesados con correo: {len(records)} | Omitidos sin correo (opt-out Meetup): {skipped} | "
          f"Sin ningún evento del año: {report['members_without_events']}")
    for arch, count in dist.most_common():
        print(f"  - {arch:20s}: {count}")
    saved = sorted(r["payload"]["stats"]["freeTierSavedBs"] for r in records if r["payload"]["stats"]["attendedCount"] > 0)
    if saved:
        print(f"[AHORRO] {cfg.get('currencySymbol', 'Bs.')} mín {saved[0]} | "
              f"mediana {saved[len(saved) // 2]} | máx {saved[-1]}")

    if args.dry_run or not args.upload_db:
        print("[DRY-RUN] Sin escritura en BD. Agrega --upload-db para cargar en Amplify Gen 3.")
        return

    if not records:
        print("[ERROR] 0 miembros con correo: revisa que el CSV de miembros tenga la columna Email.", file=sys.stderr)
        sys.exit(1)

    db_url = os.environ.get("DATABASE_URL", "").strip()
    if not db_url:
        print("[ERROR] Falta DATABASE_URL.", file=sys.stderr)
        sys.exit(1)

    upload_to_postgres(db_url, pepper, records, int(cfg["ttlDays"]))


if __name__ == "__main__":
    main()
