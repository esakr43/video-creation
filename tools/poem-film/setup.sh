#!/bin/bash
# One-time setup for the poem-film tools (CPU only). Creates two virtualenvs outside the repo:
#   $POEM_FILM_HOME/venv-gen  images (Animagine XL 4.0), music (MusicGen), audio blending
#   $POEM_FILM_HOME/venv-asr  transcription (faster-whisper)
# and downloads the models once into the Hugging Face cache (~25 GB in total).
#
# Usage: tools/poem-film/setup.sh [--no-models]
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
HOME_DIR="${POEM_FILM_HOME:-$HOME/.cache/poem-film}"
mkdir -p "$HOME_DIR"
export HF_HUB_DISABLE_XET=1   # the xet CDN was blocked by the sandbox proxy; plain HTTPS works

for v in gen asr; do
  if [ ! -x "$HOME_DIR/venv-$v/bin/python" ]; then
    python3 -m venv "$HOME_DIR/venv-$v"
  fi
  "$HOME_DIR/venv-$v/bin/pip" install -q -r "$HERE/requirements-$v.txt"
done

if [ "${1:-}" != "--no-models" ]; then
  "$HOME_DIR/venv-gen/bin/python" - <<'PY'
from huggingface_hub import snapshot_download
for repo, allow in [
    ("cagliostrolab/animagine-xl-4.0", None),
    ("h94/IP-Adapter", ["sdxl_models/ip-adapter-plus-face_sdxl_vit-h.safetensors", "models/image_encoder/*"]),
    ("facebook/musicgen-medium", None),
]:
    print("downloading", repo, flush=True)
    snapshot_download(repo, allow_patterns=allow)
PY
  "$HOME_DIR/venv-asr/bin/python" -c "from faster_whisper import WhisperModel; WhisperModel('large-v3-turbo', device='cpu', compute_type='int8')"
fi
echo "ready: $HOME_DIR/venv-gen/bin/python and $HOME_DIR/venv-asr/bin/python"
