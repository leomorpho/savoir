"""Import into a throwaway collection, then review the text/1 cards in a browser."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
if not (ROOT / "build.py").is_file():
    ROOT = Path.cwd()
sys.path.insert(0, str(ROOT))
import build as builder  # noqa: E402
from cards.checks import run, text_cards_test  # noqa: E402

build = builder.Deck(Path(__file__).resolve().parents[1])

# check.sh runs these side by side
PARTS = ("day", "night")
PART = sys.argv[1] if len(sys.argv) > 1 else ""

run(build, lambda new_page, cards: text_cards_test(
    build, new_page, cards, {"day": [False], "night": [True]}.get(PART, [False, True])))
