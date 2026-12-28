"""pnpm install && uv run --with genanki --with markdown python build.py   ->   build/systems-lab.apkg"""
import json
import re
import subprocess
from pathlib import Path

import genanki
import markdown

import formats

HERE = Path(__file__).resolve().parent
OUT = HERE / "build"
CARDS = HERE / "cards"
DECK, MODEL, TEMPLATE = "Systems Lab", "Systems Lab v1", "Play"
FIELDS = ("Concept", "Title", "Items", "Lesson")
ORDER = ("retry", "fence", "bulk", "stamp", "skew")   # the order new cards are learned in
VERSION = re.search(r"^export const version=(\d+);", (CARDS / "card.js").read_text(), re.M)[1]
JS = f"_systems_lab_v{VERSION}.js"   # a new name per version: a running Anki keeps the script it has loaded


def templates():
    core = (CARDS / "template/core.js").read_text().replace("/*@@SCENE@@*/", (CARDS / "scene.js").read_text())
    out = []
    for side in ("front", "back"):
        html = (CARDS / f"template/{side}.html").read_text().replace("@@VERSION@@", VERSION).replace("@@JS@@", JS).replace("/*@@CORE@@*/", core)
        assert "@@" not in html and not set(re.findall(r"\{\{[#/]?(\w+)\}\}", html)) - set(FIELDS)
        out.append(html)
    return (*out, (CARDS / "template/style.css").read_text() + "\n" + (CARDS / "style.css").read_text())


def notes():
    """One Anki note per folder in concepts/."""
    folders = {d.name for d in (HERE / "concepts").iterdir() if d.is_dir()}
    assert folders == set(ORDER), f"concepts/ and ORDER differ: {folders ^ set(ORDER)}"
    for cid in ORDER:
        title, lesson = (HERE / "concepts" / cid / "lesson.md").read_text().removeprefix("# ").split("\n", 1)
        lesson = lesson.strip()
        c = json.loads((HERE / "concepts" / cid / "exercises.json").read_text())
        problems = formats.check(cid, c, lesson)
        assert not problems, "\n".join(problems)
        # a model in the lesson: its description is what shows without 3D, and what "Copy lesson" and an AI tutor read
        lesson = formats.FIGURE.sub(lambda m: f'<div class="labfig" data-lab="{cid}:{m[2]}">{m[1]}</div>', lesson)
        lesson = markdown.markdown(lesson, extensions=["md_in_html"])
        items = [{**x, "format": c["format"], "model": cid} if "task" in x else x for x in c["exercises"]]
        # "<" is escaped so that neither the page nor Anki takes the text for a tag
        items = json.dumps(items, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
        yield dict(zip(FIELDS, (cid, title, items, lesson)))


def main():
    OUT.mkdir(exist_ok=True)
    subprocess.run([HERE / "node_modules/.bin/esbuild", "cards/card.js", "--minify", "--target=safari15,chrome87", "--log-level=warning",
                    "--bundle", "--format=iife", "--global-name=SystemsLab", "--legal-comments=eof", f"--outfile={OUT / JS}"], check=True, cwd=HERE)
    front, back, css = templates()
    data = list(notes())
    # what push.py needs to update an installed deck in place
    (OUT / "update.json").write_text(json.dumps({"model": MODEL, "template": TEMPLATE, "front": front, "back": back, "css": css, "media": JS, "notes": data}, ensure_ascii=False))
    model = genanki.Model(1942106191, MODEL, fields=[{"name": f} for f in FIELDS], templates=[{"name": TEMPLATE, "qfmt": front, "afmt": back}], css=css)
    deck = genanki.Deck(1942106192, DECK)
    for n in data:
        deck.add_note(genanki.Note(model=model, fields=list(n.values()), guid=genanki.guid_for(MODEL, n["Concept"]), tags=["systems_lab"]))
    p = genanki.Package(deck)
    p.media_files = [str(OUT / JS)]
    p.write_to_file(str(OUT / "systems-lab.apkg"))
    print(len(data), "concepts -> build/systems-lab.apkg")


if __name__ == "__main__":
    main()
