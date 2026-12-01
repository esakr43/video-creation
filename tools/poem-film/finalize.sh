#!/bin/bash
# Final render of a poem film: silent video + mixed audio, loudness to -14 LUFS (TikTok),
# a safety limiter so re-encoding never clips, then a full and two light copies.
#
# Usage: tools/poem-film/finalize.sh <CompositionId> <name> [--audio-only]
#   out/<name>.mp4               1080x1920, CRF 20 (archive / best quality)
#   out/<name>-1080p-small.mp4   1080x1920, CRF 27 (upload to TikTok)
#   out/<name>-720p-small.mp4    720x1280 (WhatsApp / sharing)
# --audio-only reuses out/<name>-silent.mp4 when only the sound changed (saves ~12 min).
set -euo pipefail
ID=$1
NAME=$2
cd "$(dirname "$0")/../.."
mkdir -p out

if [ "${3:-}" != "--audio-only" ] || [ ! -f "out/$NAME-silent.mp4" ]; then
  npx remotion render "$ID" "out/$NAME-silent.mp4" --muted --concurrency=3 --crf=20 --log=error
fi
npx remotion render "$ID" "out/$NAME-mix.wav" --codec=wav --log=error

# Limiter + two-pass loudness normalization, then a second limiter for AAC headroom.
CHAIN="alimiter=limit=0.9:attack=5:release=80,loudnorm=I=-14:TP=-1.5:LRA=11"
M=$(ffmpeg -hide_banner -i "out/$NAME-mix.wav" -af "$CHAIN:print_format=json" -f null - 2>&1 | python3 -c "
import json, sys
t = sys.stdin.read(); j = json.loads(t[t.rindex('{'): t.rindex('}') + 1])
print(f\"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}\")")
ffmpeg -loglevel error -y -i "out/$NAME-mix.wav" \
  -af "$CHAIN:$M:linear=true,aresample=48000,alimiter=limit=0.79:attack=2:release=60:level=false" \
  -c:a pcm_s16le "out/$NAME-mix-final.wav"

ffmpeg -loglevel error -y -i "out/$NAME-silent.mp4" -i "out/$NAME-mix-final.wav" -map 0:v -map 1:a \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "out/$NAME.mp4"
ffmpeg -loglevel error -y -i "out/$NAME-silent.mp4" -i "out/$NAME-mix-final.wav" -map 0:v -map 1:a \
  -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart -shortest \
  "out/$NAME-1080p-small.mp4"
ffmpeg -loglevel error -y -i "out/$NAME-silent.mp4" -i "out/$NAME-mix-final.wav" -map 0:v -map 1:a \
  -vf "scale=720:1280:flags=lanczos" -c:v libx264 -preset slow -crf 27 -pix_fmt yuv420p \
  -c:a aac -b:a 96k -movflags +faststart -shortest "out/$NAME-720p-small.mp4"

ffmpeg -hide_banner -i "out/$NAME.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
ls -la "out/$NAME.mp4" "out/$NAME-1080p-small.mp4" "out/$NAME-720p-small.mp4"
