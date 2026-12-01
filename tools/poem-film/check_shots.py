"""List the images a poem-film config uses, and which are missing or unused in public/<folder>/shots.

Usage: python check_shots.py src/videos/<slug>/config.ts [--delete-unused]
"""
import os
import re
import sys

cfg_path = sys.argv[1]
src = re.sub(r"//[^\n]*", "", open(cfg_path, encoding="utf-8").read())  # drop comments
folder = re.search(r'folder:\s*"([^"]+)"', src).group(1)
repo = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
shots_dir = os.path.join(repo, "public", folder, "shots")

intro = re.findall(r'img:\s*"([^"]+)"', src)
block = src[src.index("poemImages:") : src.index("violent:")]
poem = re.findall(r'"([^"]+)"', block)
used = set(intro) | set(poem)
have = {f[:-4] for f in os.listdir(shots_dir) if f.endswith(".jpg")} if os.path.isdir(shots_dir) else set()

missing = sorted(used - have)
unused = sorted(have - used)
print(f"{len(used)} images used, {len(have)} in {shots_dir}")
for m in missing:
    print("MISSING", m)
for u in unused:
    print("unused ", u)
if "--delete-unused" in sys.argv:
    for u in unused:
        os.remove(os.path.join(shots_dir, u + ".jpg"))
    print(f"deleted {len(unused)} unused")
sys.exit(1 if missing else 0)
