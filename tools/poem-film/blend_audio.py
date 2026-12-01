"""Make the narration, the recitation and the music sound like one film.

Usage: python blend_audio.py audio.json [A|B]

What it does (the user picked variant A for the Harith video):
  * recitation: gentle leveling (2:1), a little clarity and "air" for a low-bitrate source,
    de-essing. Its natural character stays; no heavy coloring.
  * narration: a touch darker and warmer, so the two voices meet in the middle.
  * a shared space: one soft synthetic room on both voices and, lighter, on the music.
      A: RT60 1.1 s, 12 % on voices, 8 % on music (barely noticeable)  <- default
      B: RT60 2.0 s, 22 % on voices, 14 % on music (epic hall)
  * loudness: voices to -14 LUFS, music to the per-track target (the mix volumes in
    PoemFilm.tsx assume lament -17, grief -19, war -18).
  * speech.json: when each voice is speaking, so PoemFilm can dip the music under it.

audio.json (paths relative to the repo root):
  {"narration": {"src": "...mp3", "dest": "public/<slug>/audio/narration.mp3"},
   "recitation": {"src": "...mp3", "trim_start": 3, "dest": "public/<slug>/audio/recitation.mp3"},
   "music": [{"src": "...wav", "dest": "public/<slug>/audio/m1-intro-lament.mp3", "lufs": -17}, ...],
   "speech_out": "src/videos/<slug>/speech.json"}
"""
import json
import os
import subprocess
import sys

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
cfg = json.load(open(sys.argv[1], encoding="utf-8"))
VARIANT = sys.argv[2] if len(sys.argv) > 2 else "A"
SR = 48000

RECITATION_CHAIN = (
    "highpass=f=70,"
    "acompressor=threshold=-22dB:ratio=2:attack=15:release=200,"
    "equalizer=f=250:t=q:w=1:g=-1.5,"
    "equalizer=f=3500:t=q:w=1.2:g=1,"
    "treble=g=3:f=7000:w=0.7,"
    "aexciter=amount=1:drive=5:freq=6500:ceil=16000:blend=0,"
    "deesser=i=0.3"
)
NARRATION_CHAIN = "highpass=f=60,equalizer=f=200:t=q:w=1:g=1,treble=g=-2.5:f=9000:w=0.7"
RT60, WET_VOICE, WET_MUSIC = {"A": (1.1, 0.12, 0.08), "B": (2.0, 0.22, 0.14)}[VARIANT]


def path(p):
    return p if os.path.isabs(p) else os.path.join(REPO, p)


def decode(src, chain=None, ss=None):
    cmd = ["ffmpeg", "-loglevel", "error"] + (["-ss", str(ss)] if ss else []) + ["-i", path(src), "-map", "0:a"]
    cmd += (["-af", chain] if chain else []) + ["-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def impulse(rt60):
    rng = np.random.default_rng(11)
    n = int(SR * rt60 * 1.2)
    t = np.arange(n) / SR
    ir = rng.standard_normal((n, 2)) * np.exp(-6.9 * t / rt60)[:, None]
    ir = sosfilt(butter(2, 250, btype="high", fs=SR, output="sos"), ir, axis=0)
    ir = sosfilt(butter(2, 5000, btype="low", fs=SR, output="sos"), ir, axis=0)
    ir = np.concatenate([np.zeros((int(SR * 0.018), 2)), ir])  # pre-delay
    return ir / np.sqrt((ir**2).sum(0, keepdims=True))


IR = impulse(RT60)


def space(x, wet):
    w = np.stack([fftconvolve(x[:, c], IR[:, c])[: len(x)] for c in range(2)], 1)
    w *= np.sqrt((x**2).mean()) / (np.sqrt((w**2).mean()) + 1e-12)
    return x + wet * w


def speech(x, th, gap, min_len=0.15):
    """Voice activity: 20 ms frames above (95th percentile - th) dB, short gaps merged."""
    hop = int(SR * 0.02)
    m = x.mean(1)
    db = 10 * np.log10((m[: len(m) // hop * hop].reshape(-1, hop) ** 2).mean(1) + 1e-12)
    on = np.append(db > np.percentile(db, 95) - th, False)
    spans, start = [], None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        elif not v and start is not None:
            spans.append([start * 0.02, i * 0.02])
            start = None
    merged = []
    for s, e in spans:
        if merged and s - merged[-1][1] < gap:
            merged[-1][1] = e
        else:
            merged.append([s, e])
    return [[round(s, 2), round(e, 2)] for s, e in merged if e - s >= min_len]


def export(x, dest, lufs):
    """Two-pass linear loudness normalization straight to mp3."""
    x = x / max(1.0, np.abs(x).max() / 0.98)
    pcm = x.astype(np.float32).tobytes()
    base = ["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-"]
    ln = f"loudnorm=I={lufs}:TP=-1.5:LRA=20"
    out = subprocess.run(base + ["-af", ln + ":print_format=json", "-f", "null", "-"], input=pcm, capture_output=True, check=True)
    t = out.stderr.decode()
    j = json.loads(t[t.rindex("{") : t.rindex("}") + 1])
    m = (f"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}"
         f":measured_thresh={j['input_thresh']}:offset={j['target_offset']}")
    os.makedirs(os.path.dirname(path(dest)), exist_ok=True)
    subprocess.run(
        base + ["-loglevel", "error", "-y", "-af", f"{ln}:{m}:linear=true", "-ar", "44100", "-c:a", "libmp3lame",
                "-b:a", "192k", path(dest)],
        input=pcm, check=True,
    )
    print("wrote", dest)


n, r = cfg["narration"], cfg["recitation"]
narr = decode(n["src"], NARRATION_CHAIN)
reci = decode(r["src"], RECITATION_CHAIN, ss=r.get("trim_start"))
spans = {
    "narration": speech(narr, th=38, gap=0.35),
    # Recitations are nearly continuous: use a stricter threshold to find the real pauses.
    "recitation": speech(reci, th=20, gap=0.25),
}
json.dump(spans, open(path(cfg["speech_out"]), "w"))
export(space(narr, WET_VOICE), n["dest"], -14)
export(space(reci, WET_VOICE), r["dest"], -14)
for m in cfg.get("music", []):
    export(space(decode(m["src"]), WET_MUSIC), m["dest"], m.get("lufs", -18))
print("done, variant", VARIANT)
