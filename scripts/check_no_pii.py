#!/usr/bin/env python3
"""Guardián pre-commit: bloquea CSVs reales, secretos y correos personales antes de subir a GitHub.

Uso:
  python scripts/check_no_pii.py          # audita lo que está en staging (git diff --cached)
  python scripts/check_no_pii.py --all    # audita todos los archivos trackeados y no ignorados

Si no hay nada en staging, audita todos los archivos trackeados y no ignorados, igual que --all.
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path

ALLOWED_DOMAINS = ("@cocha.dev", "@example.com", "@example.org", "@tudominio.com")
# Placeholders de interfaz. Direcciones exactas, nunca dominios reales completos.
ALLOWED_ADDRESSES = ("tu@correo.com",)
EMAIL_RE = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
BINARY_EXTENSIONS = (".png", ".webp", ".jpg", ".jpeg", ".ico", ".woff2")

# Raíz del proyecto. El proyecto puede vivir dentro de un repo más grande, por eso
# todos los comandos git se ejecutan desde aquí y con rutas relativas a esta carpeta.
ROOT = Path(__file__).resolve().parent.parent


def git_paths(*args: str) -> list[str]:
    out = subprocess.check_output(
        ["git", "-c", "core.quotepath=false", *args, "-z"],
        cwd=ROOT,
        text=True,
        encoding="utf-8",
    )
    return [p for p in out.split("\0") if p]


def get_staged_files() -> list[str]:
    return git_paths("diff", "--cached", "--name-only", "--relative")


def get_all_files() -> list[str]:
    # Trackeados + nuevos sin ignorar. Los archivos ignorados por .gitignore no se auditan.
    return sorted(set(git_paths("ls-files", "--cached", "--others", "--exclude-standard")))


def audit(paths: list[str]) -> list[str]:
    errors: list[str] = []
    for path in paths:
        lower = path.lower()
        if lower.startswith("data_private/") or lower.startswith(".secrets/"):
            errors.append(f"[BLOQUEADO] Archivo en carpeta privada: {path}")
            continue
        if lower.endswith(".csv") and not (lower.startswith("examples/") and lower.endswith(".sample.csv")):
            errors.append(f"[BLOQUEADO] CSV fuera de examples/*.sample.csv: {path}")
            continue
        if lower.endswith(BINARY_EXTENSIONS):
            continue
        try:
            content = (ROOT / path).read_text(encoding="utf-8", errors="ignore")
        except OSError:
            continue  # borrado o ilegible
        for match in EMAIL_RE.findall(content):
            email = match.lower()
            if not (email.endswith(ALLOWED_DOMAINS) or email in ALLOWED_ADDRESSES):
                errors.append(f"[POSIBLE PII] Correo no sintético detectado en {path}")
                break
    return errors


def main() -> None:
    parser = argparse.ArgumentParser(description="Auditoría Zero-PII previa a un commit o a publicar el repo")
    parser.add_argument("--all", action="store_true", help="Audita todos los archivos trackeados y no ignorados")
    args = parser.parse_args()

    try:
        staged = [] if args.all else get_staged_files()
        if args.all or not staged:
            files, modo = get_all_files(), "todos los archivos trackeados y no ignorados"
        else:
            files, modo = staged, "archivos en staging"
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("[ERROR] No se pudo leer el estado de git. ¿Es un repositorio y está git instalado?", file=sys.stderr)
        sys.exit(2)

    print(f"[INFO] Auditando {len(files)} archivos ({modo}).")
    errors = audit(files)

    if errors:
        print("\n".join(errors), file=sys.stderr)
        print("\nCommit detenido para proteger la privacidad de la comunidad.", file=sys.stderr)
        sys.exit(1)
    print("[OK] Auditoría Zero-PII aprobada.")


if __name__ == "__main__":
    main()
