#!/bin/bash
# Convert generated 768x1344 PNG stills to the 1152x2016 JPEGs the film uses
# (a little larger than 1080x1920 so the slow zoom never shows edges).
#
# Usage: tools/poem-film/prep_shots.sh public/<slug>/shots img1.png img2.png ...
# Existing JPEGs are kept; delete one to re-convert it.
set -euo pipefail
DST=$1
shift
mkdir -p "$DST"
for src in "$@"; do
  [ -f "$src" ] || continue
  out="$DST/$(basename "${src%.*}").jpg"
  [ -f "$out" ] && continue
  ffmpeg -loglevel error -y -i "$src" -vf "scale=1152:2016:flags=lanczos,unsharp=5:5:0.6" -q:v 3 "$out"
done
ls "$DST" | wc -l
