"""uv run --with genanki --with markdown python build.py <deck>   ->   build/<deck>/<deck>.apkg   (run `pnpm install` once first)"""
import html
import json
import os
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
CARDS = HERE / "cards"
FIELDS = ("Concept", "Title", "Items", "Lesson")
APP_ONLY_TAG = "app-only"
PLACES = Path.home() / ".config/savoir/decks.json"   # optional and personal: {"Software": "Work::Software"}


def place(name):
    """Where a deck sits in this person's Anki. The longest matching parent wins; without the file it is the public name."""
    places = json.loads(PLACES.read_text()) if PLACES.exists() else {}
    parts = name.split("::")
    for n in range(len(parts), 0, -1):
        if "::".join(parts[:n]) in places:
            return "::".join([places["::".join(parts[:n])], *parts[n:]])
    return name


def bool_option(value, where):
    if not isinstance(value, bool):
        raise AssertionError(f"{where} must be a boolean")
    return value


class Deck:
    """A public deck slug or a deck folder; names follow from its folder name."""

    def __init__(self, slug):
        self.dir = Path(slug)
        if not self.dir.is_dir(): self.dir = HERE / "decks" / slug
        self.slug, self.out = self.dir.name, HERE / "build" / self.dir.name
        config = json.loads((self.dir / "deck.json").read_text())
        self.app_only_declared = "app_only" in config
        self.__dict__.update(config)   # name, version, note_type, note_type_id, deck_id, concepts
        self.app_only = bool_option(getattr(self, "app_only", False), "deck.json app_only")
        self.subject_options = getattr(self, "subject_options", {})
        if not isinstance(self.subject_options, dict):
            raise AssertionError("deck.json subject_options must be an object")
        for subject, options in self.subject_options.items():
            if not isinstance(options, dict):
                raise AssertionError(f"subject_options[{subject!r}] must be an object")
            if "app_only" in options:
                bool_option(options["app_only"], f"subject_options[{subject!r}].app_only")
        subjects = getattr(self, "subjects", {})   # one Anki subdeck each; "concepts" keeps the order to learn them in
        unknown_subjects = set(self.subject_options) - set(subjects)
        if unknown_subjects:
            raise AssertionError(f"subject_options has unknown subjects: {', '.join(sorted(unknown_subjects))}")
        self.place = place(self.name)   # the card itself always shows the public name
        self.home = {c: f"{self.place}::{s}" for s, cs in subjects.items() for c in cs} or dict.fromkeys(self.concepts, self.place)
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
        subjects = getattr(self, "subjects", {})
        folders = {d.name for d in (self.dir / "concepts").iterdir() if d.is_dir()}
        assert folders == set(self.concepts), f"concepts/ and deck.json differ: {folders ^ set(self.concepts)}"
        # the card remembers what a learner has seen by concept name, across decks
        others = {d.name for d in HERE.glob("decks/*/concepts/*") if d.is_dir() and d.parent.parent.resolve() != self.dir.resolve()}
        assert not folders & others, f"another deck already has a concept called {folders & others}"
        for cid in self.concepts:
            title, lesson = (self.dir / "concepts" / cid / "lesson.md").read_text().removeprefix("# ").split("\n", 1)
            lesson = lesson.strip()
            c = json.loads((self.dir / "concepts" / cid / "exercises.json").read_text())
            if "app_only" in c:
                bool_option(c["app_only"], f"{cid}/exercises.json app_only")
            problems = formats.check(cid, c, lesson)
            assert not problems, "\n".join(problems)
            # a model in the lesson: its description is what shows without 3D, and what "Copy lesson" and an AI tutor read
            lesson = formats.FIGURE.sub(lambda m: f'<div class="labfig" data-lab="{cid}:{m[2]}">{m[1]}</div>', lesson)
            # a sounding animation carries its own settings, so that the script holds only the kinds
            lesson = formats.ANIMATION.sub(lambda m: f'<div class="animfig" data-anim="{html.escape(json.dumps(c["animations"][m[2]], ensure_ascii=False, separators=(",", ":")))}">{m[1]}</div>', lesson)
            lesson = markdown.markdown(lesson, extensions=["md_in_html"])
            items = [{**x, "format": c["format"], "model": cid} if "task" in x else x for x in c["exercises"]]
            # "<" is escaped so that neither the page nor Anki takes the text for a tag
            items = json.dumps(items, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
            subject = next((s for s, concepts in subjects.items() if cid in concepts), None)
            app_only = self.app_only
            app_only_declared = self.app_only_declared
            if subject in self.subject_options and "app_only" in self.subject_options[subject]:
                app_only = self.subject_options[subject]["app_only"]
                app_only_declared = True
            if "app_only" in c:
                app_only = c["app_only"]
                app_only_declared = True
            note = dict(zip(FIELDS, (cid, title, items, lesson)))
            if app_only_declared:
                note["app_only"] = app_only
            yield note

    def build(self):
        import genanki
        self.out.mkdir(parents=True, exist_ok=True)
        subprocess.run([HERE / "node_modules/.bin/esbuild", "cards/card.js", f"--alias:#deck={self.dir.resolve() / 'deck.js'}", f"--alias:#theme={(HERE / os.environ.get('THEME', 'cards/theme.js')).resolve()}", f"--define:VERSION={self.version}",
                        "--minify", "--target=safari15,chrome87", "--log-level=warning", "--bundle", "--format=iife", f"--global-name={self.lab}",
                        "--legal-comments=eof", f"--outfile={self.out / self.js}"], check=True, cwd=HERE)
        front, back, css = self.templates()
        data = list(self.notes())
        tags = [self.slug.replace("-", "_")]
        assets = []
        if getattr(self, "local_media", False):
            manifest = self.out / "media.json"
            if not manifest.exists():
                sys.exit(f"Stage the local media first (see {self.dir / 'README.md'})")
            assets = json.loads(manifest.read_text())
            if not assets or any(Path(f).name != f or not (self.out / "media" / f).is_file() for f in assets):
                sys.exit(f"Missing or invalid media in {manifest}")
            referenced = {x[k] for note in data for x in json.loads(note["Items"])
                          for k in ("audio", "answer_audio") if isinstance(x.get(k), str)}
            if not referenced <= set(assets):
                sys.exit("New audio clips are required. Stage the local media again.")
        # what push.py needs to update an installed deck in place
        (self.out / "update.json").write_text(json.dumps({"deck": self.place, "tags": tags, "model": self.note_type, "template": "Play", "front": front, "back": back, "css": css, "media": self.js, "assets": assets, "home": self.home, "notes": data}, ensure_ascii=False))
        model = genanki.Model(self.note_type_id, self.note_type, fields=[{"name": f} for f in FIELDS], templates=[{"name": "Play", "qfmt": front, "afmt": back}], css=css)
        names = list(dict.fromkeys(self.home.values()))
        decks = {name: genanki.Deck(self.deck_id if name == self.place else self.deck_id + 1 + i, name) for i, name in enumerate(names)}
        for i, n in enumerate(data):   # "due" is the place in the queue of new cards
            note_tags = tags + ([APP_ONLY_TAG] if n.get("app_only") else [])
            decks[self.home[n["Concept"]]].add_note(genanki.Note(model=model, fields=[n[f] for f in FIELDS], guid=genanki.guid_for(self.note_type, n["Concept"]), tags=note_tags, due=i + 1))
        p = genanki.Package(list(decks.values()))
        p.media_files = [str(self.out / self.js)] + [str(self.out / "media" / f) for f in assets]
        p.write_to_file(str(self.package))
        print(f"{self.place}: {len(data)} concepts -> {self.package.relative_to(HERE)}")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(f"{__doc__}\ndecks: {', '.join(sorted(p.parent.name for p in HERE.glob('decks/*/deck.json')))}")
    deck = Path(sys.argv[1])
    if not deck.is_dir(): deck = HERE / "decks" / sys.argv[1]
    if not (deck / "deck.json").is_file():
        sys.exit(f"{__doc__}\ndecks: {', '.join(sorted(p.parent.name for p in HERE.glob('decks/*/deck.json')))}")
    Deck(deck).build()
