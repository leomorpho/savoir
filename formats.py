"""The versioned concept formats (STYLE.md) and their checks. A concept without a "format" is classic/1.

python3 formats.py   which format each concept uses, per deck"""
import json
import re
from pathlib import Path

CLASSIC = "classic/1"
LATEST = {"animated": 1, "classic": 1, "interactive": 1, "text": 1}
FIGURE = re.compile(r"^!\[([^\]]+)\]\(lab:([a-z0-9-]+)\)$", re.M)   # an interactive model inside a lesson
ANIMATION = re.compile(r"^!\[([^\]]+)\]\(anim:([a-z0-9-]+)\)$", re.M)   # a sounding animation inside a lesson
SEE_WORDS, LESSON_WORDS, OPENING_WORDS, WHY_WORDS = (25, 90), 320, 45, 45
SAY_WORDS = 28
PRODUCTS = re.compile(r"\b(Temporal|Kafka|RabbitMQ|SQS|Redis|Postgres(?:QL)?|MySQL|DynamoDB|Kubernetes|AWS|etcd|ZooKeeper|LangGraph)\b")


def words(text):
    return len(re.findall(r"[^\W_]+(?:['’-][^\W_]+)*", text))


def check(cid, concept, lesson):
    """Problems of one concept, as readable lines."""
    fmt, exercises = concept.get("format", CLASSIC), concept["exercises"]
    family, _, version = fmt.partition("/")
    if family not in LATEST or not version.isdigit() or not 1 <= int(version) <= LATEST[family]:
        return [f"{cid}: unknown format {fmt}"]
    out = []
    say = lambda ok, text: ok or out.append(f"{cid}: {text}")
    ids = [x["id"] for x in exercises]
    say(len(ids) == len(set(ids)), "two exercises share an id")
    if family == "classic":
        return out
    figures, moving = FIGURE.findall(lesson), ANIMATION.findall(lesson)
    prose = ANIMATION.sub("", FIGURE.sub("", lesson))
    animations = concept.get("animations", {})
    say(sorted(name for _, name in moving) == sorted(animations), "the lesson must show each of its animations once: ![description](anim:name)")
    say(bool(animations) == (family == "animated"), "animations go with the format animated/1")
    for name, spec in animations.items():
        views = spec.get("options", [spec])
        say(2 <= len(views) <= 5 and spec.get("lever") if "options" in spec else True, f"{name}: one lever with a name and 2 to 5 options")
        for view in views:
            say(0 < words(view.get("say", "")) <= SAY_WORDS, f'{name}: "say" is the caption, at most {SAY_WORDS} words')
            say("options" not in spec or 0 < len(view.get("label", "")) <= 16, f"{name}: each option has a label of at most 16 characters")
    if family in ("text", "animated"):
        for key in ("mistake", "animation_todo") if family == "text" else ("mistake",):
            say(str(concept.get(key, "")).strip(), f'"{key}" is required')
        say(not figures and not any("task" in x for x in exercises), "text/1 has no model: use interactive/1")
        say(len(exercises) >= 3, "at least three exercises")
        for x in exercises:
            say(not PRODUCTS.search(json.dumps(x)), f'{x["id"]}: test the idea, not a product')
    else:
        say(figures, "the lesson needs at least one interactive model: ![description](lab:name)")
    for text, name in figures + moving:
        say(words(text) >= 15, f"the description of lab:{name} must say what it shows and what can be changed (15 words or more)")
    say(words(prose) <= LESSON_WORDS, f"the lesson has {words(prose)} words, the limit is {LESSON_WORDS}")
    opening = prose.strip().split("\n\n")[0]
    say(not opening.startswith("#") and words(opening) <= OPENING_WORDS and "**" in opening,
        f"the lesson opens with its point: at most {OPENING_WORDS} words, the rule in bold, no heading before it")
    idea, *product = re.split(r"^## In ", lesson, flags=re.M)
    say(not PRODUCTS.search(idea), 'the idea comes first: name a product only in the last section, "## In <product>"')
    say(len(product) <= 1 and "\n## " not in "".join(product), 'only one "## In <product>" section, and it comes last')
    if family != "interactive":
        return out
    hands_on = [x for x in exercises if "task" in x]
    say(len(hands_on) >= 2, "at least two hands-on exercises")
    for x in hands_on:
        q, a, why, see = (x.get(k, "") for k in ("q", "a", "why", "see"))
        for key, text in (("q", q), ("a", a), ("why", why), ("see", see)):
            say(isinstance(text, str) and text.strip() and not re.search(r"<[a-z/]", text), f'{x["id"]}: "{key}" is required, as plain text')
        lo, hi = SEE_WORDS
        say(lo <= words(see) <= hi, f'{x["id"]}: "see" has {words(see)} words, it needs {lo} to {hi}')
        say(words(why) <= WHY_WORDS, f'{x["id"]}: "why" is longer than {WHY_WORDS} words')
        say(not re.search(r"\b(?:the board|on screen|tap|shown (?:above|below))\b", q, re.I), f'{x["id"]}: "q" must work without seeing the model')
        say(not PRODUCTS.search(q + a), f'{x["id"]}: test the idea, not a product')
    return out


if __name__ == "__main__":
    for f in sorted((Path(__file__).resolve().parent / "decks").glob("*/concepts/*/exercises.json")):
        c = json.loads(f.read_text())
        print(f"{f.parts[-4]:16}{f.parent.name:16}{c.get('format', CLASSIC):16}{len(c['exercises'])} exercises")
