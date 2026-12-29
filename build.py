"""uv run --with genanki --with markdown python build.py <deck>   ->   build/<deck>/<deck>.apkg   (run `pnpm install` once first)"""
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARDS = HERE / "cards"
FIELDS = ("Concept", "Title", "Items", "Lesson")


class Deck:
    """A public deck slug or a deck folder; names follow from its folder name."""

    def __init__(self, slug):
        self.dir = Path(slug)
        if not self.dir.is_dir(): self.dir = HERE / "decks" / slug
        self.slug, self.out = self.dir.name, HERE / "build" / self.dir.name
        self.__dict__.update(json.loads((self.dir / "deck.json").read_text()))   # name, version, note_type, note_type_id, deck_id, concepts
        subjects = getattr(self, "subjects", {})   # one Anki subdeck each; "concepts" keeps the order to learn them in
        self.home = {c: f"{self.name}::{s}" for s, cs in subjects.items() for c in cs} or dict.fromkeys(self.concepts, self.name)
        assert sorted(self.home) == sorted(self.concepts) and sum(map(len, subjects.values())) in (0, len(self.concepts)), "every concept needs exactly one subject"
        self.lab = "".join(w.capitalize() for w in self.slug.split("-"))   # one global per deck: Anki shows cards of several decks in one page
        self.js = f"_{self.slug.replace('-', '_')}_v{self.version}.js"   # a new name per version: a running Anki keeps the script it has loaded
        self.package = self.out / f"{self.slug}.apkg"

    def templates(self):
        core = (CARDS / "template/core.js").read_text().replace("/*@@SCENE@@*/", (CARDS / "scene.js").read_text())
        out = []
        for side in ("front", "back"):
            html = (CARDS / f"template/{side}.html").read_text().replace("/*@@CORE@@*/", core)
            for key, value in (("LAB", self.lab), ("DECK", self.name), ("VERSION", str(self.version)), ("JS", self.js)):
                html = html.replace(f"@@{key}@@", value)
            assert "@@" not in html and not set(re.findall(r"\{\{[#/]?(\w+)\}\}", html)) - set(FIELDS)
            out.append(html)
        return (*out, (CARDS / "template/style.css").read_text() + "\n" + (CARDS / "style.css").read_text())

    def notes(self):
        """One Anki note per folder in concepts/."""
        import markdown

        import formats
        folders = {d.name for d in (self.dir / "concepts").iterdir() if d.is_dir()}
        assert folders == set(self.concepts), f"concepts/ and deck.json differ: {folders ^ set(self.concepts)}"
        # the card remembers what a learner has seen by concept name, across decks
        others = {d.name for d in HERE.glob("decks/*/concepts/*") if d.is_dir() and d.parent.parent.resolve() != self.dir.resolve()}
        assert not folders & others, f"another deck already has a concept called {folders & others}"
        for cid in self.concepts:
            title, lesson = (self.dir / "concepts" / cid / "lesson.md").read_text().removeprefix("# ").split("\n", 1)
            lesson = lesson.strip()
            c = json.loads((self.dir / "concepts" / cid / "exercises.json").read_text())
            problems = formats.check(cid, c, lesson)
            assert not problems, "\n".join(problems)
            # a model in the lesson: its description is what shows without 3D, and what "Copy lesson" and an AI tutor read
            lesson = formats.FIGURE.sub(lambda m: f'<div class="labfig" data-lab="{cid}:{m[2]}">{m[1]}</div>', lesson)
            lesson = markdown.markdown(lesson, extensions=["md_in_html"])
            items = [{**x, "format": c["format"], "model": cid} if "task" in x else x for x in c["exercises"]]
            # "<" is escaped so that neither the page nor Anki takes the text for a tag
            items = json.dumps(items, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
            yield dict(zip(FIELDS, (cid, title, items, lesson)))

    def build(self):
        import genanki
        self.out.mkdir(parents=True, exist_ok=True)
        subprocess.run([HERE / "node_modules/.bin/esbuild", "cards/card.js", f"--alias:#deck={self.dir.resolve() / 'deck.js'}", f"--alias:#theme={(HERE / os.environ.get('THEME', 'cards/theme.js')).resolve()}", f"--define:VERSION={self.version}",
                        "--minify", "--target=safari15,chrome87", "--log-level=warning", "--bundle", "--format=iife", f"--global-name={self.lab}",
                        "--legal-comments=eof", f"--outfile={self.out / self.js}"], check=True, cwd=HERE)
        front, back, css = self.templates()
        data = list(self.notes())
        tags = [self.slug.replace("-", "_")]
        # what push.py needs to update an installed deck in place
        (self.out / "update.json").write_text(json.dumps({"deck": self.name, "tags": tags, "model": self.note_type, "template": "Play", "front": front, "back": back, "css": css, "media": self.js, "home": self.home, "notes": data}, ensure_ascii=False))
        model = genanki.Model(self.note_type_id, self.note_type, fields=[{"name": f} for f in FIELDS], templates=[{"name": "Play", "qfmt": front, "afmt": back}], css=css)
        names = list(dict.fromkeys(self.home.values()))
        decks = {name: genanki.Deck(self.deck_id if name == self.name else self.deck_id + 1 + i, name) for i, name in enumerate(names)}
        for i, n in enumerate(data):   # "due" is the place in the queue of new cards
            decks[self.home[n["Concept"]]].add_note(genanki.Note(model=model, fields=list(n.values()), guid=genanki.guid_for(self.note_type, n["Concept"]), tags=tags, due=i + 1))
        p = genanki.Package(list(decks.values()))
        p.media_files = [str(self.out / self.js)]
        p.write_to_file(str(self.package))
        print(f"{self.name}: {len(data)} concepts -> {self.package.relative_to(HERE)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(f"{__doc__}\ndecks: {', '.join(sorted(p.parent.name for p in HERE.glob('decks/*/deck.json')))}")
    deck = Path(sys.argv[1])
    if not deck.is_dir(): deck = HERE / "decks" / sys.argv[1]
    if not (deck / "deck.json").is_file():
        sys.exit(f"{__doc__}\ndecks: {', '.join(sorted(p.parent.name for p in HERE.glob('decks/*/deck.json')))}")
    Deck(deck).build()
