#!/bin/bash
# Two 30-second listening samples (blend variants A and B) around the narration -> poem change,
# so the user can choose before the full render. Needs out/<name>-silent.mp4 from finalize.sh
# (or any earlier render of the same composition).
#
# Usage: tools/poem-film/sample_ab.sh <CompositionId> <name> <audio.json> <start_seconds>
# Leaves variant A staged at the end (re-run blend_audio.py with B if the user picks B).
set -euo pipefail
ID=$1
NAME=$2
CFG=$3
AT=$4
HERE="$(cd "$(dirname "$0")" && pwd)"
PY="${POEM_FILM_HOME:-$HOME/.cache/poem-film}/venv-gen/bin/python"
cd "$HERE/../.."
for V in B A; do
  "$PY" "$HERE/blend_audio.py" "$CFG" "$V"
  npx remotion render "$ID" "out/sample-mix-$V.wav" --codec=wav --log=error
  ffmpeg -loglevel error -y -ss "$AT" -t 30 -i "out/$NAME-silent.mp4" -ss "$AT" -t 30 -i "out/sample-mix-$V.wav" \
    -map 0:v -map 1:a -af "loudnorm=I=-14:TP=-1.5" -c:v libx264 -preset fast -crf 22 -c:a aac -b:a 192k \
    -movflags +faststart "out/sample-$V.mp4"
done
ls -la out/sample-A.mp4 out/sample-B.mp4
