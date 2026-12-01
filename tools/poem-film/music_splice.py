"""Rebuild a music track from good parts, crossfading between them.

Usage: python music_splice.py in.wav out.wav "0-26,3.96-26,45-114" [crossfade_s=2] [total_s] [fade_out_s=3]

Examples that fixed the Harith tracks:
  lament went silent after 51 s:   "0-48,9-48"            -> loop the good part
  war had a 9 s gap at 27-36 s:    "0-26,3.96-26,45-114"  -> drop the gap; the repeat starts
                                    26 - 2 - n*bar seconds in, so the beats line up (bar 1.336 s)
"""
import subprocess
import sys

src, dst, spec = sys.argv[1:4]
xf = float(sys.argv[4]) if len(sys.argv) > 4 else 2.0
total = float(sys.argv[5]) if len(sys.argv) > 5 else None
fade = float(sys.argv[6]) if len(sys.argv) > 6 else 3.0
parts = [tuple(map(float, p.split("-"))) for p in spec.split(",")]

inputs, chains = [], []
for i, (a, b) in enumerate(parts):
    inputs += ["-i", src]
    chains.append(f"[{i}]atrim={a}:{b},asetpts=N/SR/TB[p{i}]")
cur = "p0"
for i in range(1, len(parts)):
    chains.append(f"[{cur}][p{i}]acrossfade=d={xf}:c1=qsin:c2=qsin[x{i}]")
    cur = f"x{i}"
length = sum(b - a for a, b in parts) - xf * (len(parts) - 1)
if total:
    length = min(length, total)
chains.append(f"[{cur}]atrim=0:{length},afade=t=out:st={length - fade}:d={fade}[out]")
subprocess.run(
    ["ffmpeg", "-loglevel", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", "[out]", dst],
    check=True,
)
print(f"{dst}: {length:.1f}s")
