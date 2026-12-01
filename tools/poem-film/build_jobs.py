"""Turn a scene list into image-generation jobs, with the prompt rules that worked.

Usage: python build_jobs.py characters.json scenes.json jobs.json

characters.json (one per video, see src/videos/_poem-template/characters.json):
  {"style": "...", "negative": "...",
   "characters": {"harith": {"tag": "1boy", "prompt": "old man, ...",
                             "ref_image": "public/<slug>/characters/harith.png",
                             "extra_negative": "..."},
                  "naama": {"kind": "horse", "prompt": "massive black arabian war stallion, ...",
                            "short": "black horse with white star on forehead"}}}

scenes.json: [{"name": "p07-grave", "seed": 311, "cast": ["harith"], "scene": "kneeling beside a grave ...",
               "ref": "harith", "ref_scale": 0.55, "extra_negative": "...", "close_up": false}]
  cast  []            -> scenery / objects only ("no humans")
  cast  ["horse"]     -> the horse alone, with the horse formula
  cast  ["person"]    -> that character, solo
  cast  ["person", "horse"] -> the person with the horse (riding, beside it ...)
  cast  ["a", "b"]    -> two people (keep it rare: likeness drops)
  ref   one person in the cast whose face is kept with IP-Adapter (0.5-0.6)

Rules baked in (learned the hard way):
  * every prompt starts with the shared style; every negative ends with the anti-panel list,
    otherwise Animagine sometimes draws manga panels or split screens.
  * horses: "no humans, horse, ... correct horse anatomy" and negatives against anthro/centaur/
    monster, or the "muscular" words turn the horse into a beast-man.
  * scenery: "no humans" in the prompt and "human, person" in the negative.
"""
import json
import os
import sys

NO_PANELS = "multiple views, comic, manga panels, split screen, collage, border, frame"
HORSE_NEG = (
    "human, rider, person, anthro, centaur, humanoid, monster, beast, werewolf, wolf, claws, fangs, "
    "horns, bipedal, extra legs, missing legs, deformed legs, unicorn, wings, slender, thin legs, pony"
)
WITH_HORSE_NEG = "centaur, anthro, pony, extra legs, deformed horse"

chars_path, scenes_path, out_path = sys.argv[1:4]
spec = json.load(open(chars_path, encoding="utf-8"))
scenes = json.load(open(scenes_path, encoding="utf-8"))
chars = spec["characters"]
repo = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))


def join(*parts):
    return ", ".join(p.strip(", ") for p in parts if p and p.strip(", "))


jobs = []
for sc in scenes:
    cast = sc.get("cast", [])
    people = [c for c in cast if chars[c].get("kind", "person") == "person"]
    horses = [c for c in cast if chars[c].get("kind") == "horse"]
    neg = [spec["negative"]]
    if not cast:
        prompt = join(spec["style"], "no humans", sc["scene"])
        neg.insert(0, "human, person")
    elif not people:  # an animal alone
        h = chars[horses[0]]
        prompt = join(spec["style"], "no humans, horse", h["prompt"], "correct horse anatomy", sc["scene"])
        neg += [HORSE_NEG, h.get("extra_negative", "")]
    else:
        tag = chars[people[0]].get("tag", "1boy") if len(people) == 1 else f"{len(people)}people"
        solo = "solo" if len(people) == 1 and not horses else ""
        bodies = [chars[p]["prompt"] for p in people]
        horse = ""
        if horses:
            h = chars[horses[0]]
            horse = join("horse", h.get("short", h["prompt"]))
            neg.append(WITH_HORSE_NEG)
        prompt = join(spec["style"], tag, solo, *bodies, horse, sc["scene"])
        for p in people:
            neg.append(chars[p].get("extra_negative", ""))
    neg += [sc.get("extra_negative", ""), NO_PANELS]
    job = {"name": sc["name"], "seed": sc.get("seed", 1234), "prompt": prompt, "negative": join(*neg)}
    if sc.get("ref"):
        job["ref"] = os.path.join(repo, chars[sc["ref"]]["ref_image"])
        job["ref_scale"] = sc.get("ref_scale", 0.55)
    for k in ("width", "height", "steps", "cfg"):
        if k in sc:
            job[k] = sc[k]
    jobs.append(job)

json.dump(jobs, open(out_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(jobs)} jobs -> {out_path}")
