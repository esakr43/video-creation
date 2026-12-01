"""Big war-drum hits (taiko-like boom + skin slap + room tail) for the refrain.

Usage: python make_drums.py <out_dir>  -> sfx-drum-boom.wav, sfx-drum-double.wav
"""
import sys
import numpy as np
import scipy.io.wavfile as wav
from scipy.signal import butter, sosfilt, fftconvolve

out = sys.argv[1]
SR = 44100
rng = np.random.default_rng(3)

def lp(x, f): return sosfilt(butter(2, f, btype="low", fs=SR, output="sos"), x)
def bp(x, lo, hi): return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)

def boom(n_sec, f0, f1, decay):
    t = np.arange(int(SR * n_sec)) / SR
    freq = f1 + (f0 - f1) * np.exp(-t * 18)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t * decay)
    sub = np.sin(2 * np.pi * f1 * 0.5 * t) * np.exp(-t * decay * 0.8) * 0.5
    slap = bp(rng.standard_normal(len(t)), 150, 2500) * np.exp(-t * 45) * 0.6
    return body + sub + slap, t

def room(x, secs=2.2):
    n = int(SR * secs)
    t = np.arange(n) / SR
    ir = lp(rng.standard_normal(n), 1100) * np.exp(-t * 3.6)
    ir[0] = 6.0
    y = fftconvolve(x, ir)[: len(x) + n]
    return y

def save(name, x):
    x = np.tanh(x / (np.abs(x).max() + 1e-9) * 1.6)  # gentle saturation
    x = x / np.abs(x).max() * 0.9
    st = np.stack([x, np.roll(x, 300) * 0.96], 1)  # slight stereo width
    wav.write(f"{out}/{name}.wav", SR, (st * 32767).astype(np.int16))

# Single huge hit.
b, _ = boom(2.5, 120, 48, 2.6)
save("sfx-drum-boom", room(b))

# Double hit (boom - boom) like a war call, 0.42 s apart.
b2, _ = boom(2.5, 110, 52, 3.0)
x = np.zeros(int(SR * 3.2)); x[: len(b)] += b * 0.85; s = int(SR * 0.42); x[s : s + len(b2)] += b2[: len(x) - s]
save("sfx-drum-double", room(x))
print("ok")
