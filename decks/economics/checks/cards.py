"""Import into a throwaway collection, then review text and hands-on cards in a browser."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
if not (ROOT / "build.py").is_file():
    ROOT = Path.cwd()
sys.path.insert(0, str(ROOT))
import build as builder  # noqa: E402
from cards.checks import run, text_cards_test  # noqa: E402
from cards.play import model_cards_test  # noqa: E402

build = builder.Deck(Path(__file__).resolve().parents[1])

# check.sh runs these side by side; play:<concept> plays one hands-on card
PARTS = ("play1", "play2", "day", "night")
PART = sys.argv[1] if len(sys.argv) > 1 else ""


def main(new_page, cards):
    if PART.startswith("play"):
        one = PART.partition(":")[2]
        model_cards_test(build, new_page, cards, [False, True], *((0, 1, one) if one else (int(PART[4:]) - 1, 2)))
    else:
        text_cards_test(build, new_page, cards, {"day": [False], "night": [True]}.get(PART, [False, True]))


run(build, main)
