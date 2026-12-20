#!/usr/bin/env bash
set -euo pipefail

mkdir -p public/assets/memes
shopt -s nullglob

count=0
for f in raw_memes/*.{jpg,jpeg,png,JPG,JPEG,PNG}; do
  base="$(basename "${f%.*}")"
  if [[ "$base" == "cloudwatch-lurker" ]]; then
    vf="scale=800:800:force_original_aspect_ratio=increase,crop=800:800"
  else
    vf="scale=900:675:force_original_aspect_ratio=increase,crop=900:675"
  fi

  ffmpeg -loglevel error -y -i "$f" \
    -vf "$vf" \
    -c:v libwebp -quality 82 -compression_level 6 \
    "public/assets/memes/${base}.webp"

  size_kb=$(du -k "public/assets/memes/${base}.webp" | cut -f1)
  echo "[OK] ${base}.webp (${size_kb} KB)"
  count=$((count + 1))
done

echo "Procesados ${count} memes en public/assets/memes/."
