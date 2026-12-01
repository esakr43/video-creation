"""Start a new poem film from the template.

Usage: python3 tools/poem-film/new_video.py <slug> "<title>" "<poet>" <CompositionId>
Example: python3 tools/poem-film/new_video.py antara "هل غادر الشعراء" "عنترة بن شداد" AntaraVideo

Creates src/videos/<slug>/ (config, lines, characters, scenes, music sections, audio blend,
storyboard), public/<slug>/{shots,characters,audio}/ and work/<slug>/ (raw files, not in git),
and registers the composition in src/Root.tsx.
"""
import os
import re
import shutil
import sys

slug, title, poet, comp = sys.argv[1:5]
if not re.fullmatch(r"[a-z0-9-]+", slug) or not re.fullmatch(r"[A-Z][A-Za-z0-9]+", comp):
    sys.exit("slug: lowercase letters, digits, dashes. CompositionId: PascalCase letters/digits.")
repo = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
dst = os.path.join(repo, "src", "videos", slug)
if os.path.exists(dst):
    sys.exit(f"{dst} already exists")

shutil.copytree(os.path.join(repo, "src", "videos", "_poem-template"), dst)
for name in os.listdir(dst):
    p = os.path.join(dst, name)
    s = open(p, encoding="utf-8").read()
    s = s.replace("__SLUG__", slug).replace("__TITLE__", title).replace("__POET__", poet)
    open(p, "w", encoding="utf-8").write(s)
for d in ("shots", "characters", "audio"):
    os.makedirs(os.path.join(repo, "public", slug, d), exist_ok=True)
for d in ("images", "music", "rejected"):
    os.makedirs(os.path.join(repo, "work", slug, d), exist_ok=True)

root = os.path.join(repo, "src", "Root.tsx")
s = open(root, encoding="utf-8").read()
const = re.sub(r"[^A-Z0-9]", "_", slug.upper())
imp = f'import {{ CONFIG as {const} }} from "./videos/{slug}/config";\n'
comp_tsx = (
    f"        <Composition\n"
    f'          id="{comp}"\n'
    f"          component={{PoemFilm}}\n"
    f"          defaultProps={{{{ config: {const} }}}}\n"
    f"          durationInFrames={{Math.max(1, Math.round(totalSeconds({const}) * {const}.fps))}}\n"
    f"          fps={{{const}.fps}}\n"
    f"          width={{1080}}\n"
    f"          height={{1920}}\n"
    f"        />\n"
)
s = s.replace("// poem-film imports: new videos are added above this line\n", imp + "// poem-film imports: new videos are added above this line\n")
s = s.replace("        {/* poem-film compositions: new videos are added above this line */}\n",
              comp_tsx + "        {/* poem-film compositions: new videos are added above this line */}\n")
open(root, "w", encoding="utf-8").write(s)
print(f"created src/videos/{slug}, public/{slug}, work/{slug}; registered {comp} in src/Root.tsx")
