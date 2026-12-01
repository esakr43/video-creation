"""Word-level transcription with Whisper large-v3-turbo (CPU, int8).

Usage: python transcribe.py audio.mp3 out.json ["optional initial prompt, e.g. the poem text"]
"""
import json
import sys

from faster_whisper import WhisperModel

import subprocess

import numpy as np

path, out = sys.argv[1], sys.argv[2]
# Decode with ffmpeg ourselves (16 kHz mono float32); avoids a PyAV version clash.
raw = subprocess.run(
    ["ffmpeg", "-nostdin", "-loglevel", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"],
    check=True,
    capture_output=True,
).stdout
audio = np.frombuffer(raw, dtype=np.float32)
model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=4)
segments, info = model.transcribe(
    audio,
    language="ar",
    beam_size=5,
    word_timestamps=True,
    condition_on_previous_text=False,
    initial_prompt=sys.argv[3] if len(sys.argv) > 3 else None,
)
result = []
for s in segments:
    result.append(
        {
            "start": round(s.start, 2),
            "end": round(s.end, 2),
            "text": s.text.strip(),
            "words": [
                {"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)}
                for w in (s.words or [])
            ],
        }
    )
    print(f"[{s.start:6.2f} -> {s.end:6.2f}] {s.text.strip()}", flush=True)
with open(out, "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=1)
