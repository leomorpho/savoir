import json
import sys
import tempfile
import types
import unittest
from pathlib import Path

import build


class BuildAppOnlyTests(unittest.TestCase):
    def make_deck(self, config, exercise=None):
        root = Path(self.temp.name) / "deck"
        concept = root / "concepts" / "one"
        concept.mkdir(parents=True, exist_ok=True)
        (root / "deck.json").write_text(json.dumps(config))
        (concept / "lesson.md").write_text("# One\n\nA lesson.")
        data = {"exercises": [{"id": "one"}]}
        if exercise is not None:
            data["app_only"] = exercise
        (concept / "exercises.json").write_text(json.dumps(data))
        return root

    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.old_places, build.PLACES = build.PLACES, Path(self.temp.name) / "decks.json"
        self.old_markdown = sys.modules.get("markdown")
        sys.modules["markdown"] = types.SimpleNamespace(markdown=lambda text, **kwargs: text)

    def tearDown(self):
        build.PLACES = self.old_places
        if self.old_markdown is None:
            sys.modules.pop("markdown", None)
        else:
            sys.modules["markdown"] = self.old_markdown
        self.temp.cleanup()

    def base(self, **extra):
        return {"name": "Test", "version": 1, "note_type": "Test", "note_type_id": 1,
                "deck_id": 2, "concepts": ["one"], **extra}

    def test_precedence_deck_subject_then_exercise(self):
        config = self.base(app_only=False, subjects={"04 Ear Training": ["one"]},
                           subject_options={"04 Ear Training": {"app_only": True}})
        deck = build.Deck(self.make_deck(config, exercise=False))
        self.assertFalse(next(deck.notes())["app_only"])

    def test_deck_and_subject_inheritance(self):
        config = self.base(app_only=True, subjects={"04 Ear Training": ["one"]},
                           subject_options={"04 Ear Training": {"app_only": False}})
        deck = build.Deck(self.make_deck(config))
        self.assertFalse(next(deck.notes())["app_only"])

    def test_undeclared_false_is_omitted(self):
        deck = build.Deck(self.make_deck(self.base()))
        self.assertNotIn("app_only", next(deck.notes()))

    def test_invalid_values_and_unknown_subject_rejected(self):
        with self.assertRaises(AssertionError):
            build.Deck(self.make_deck(self.base(app_only="false")))
        with self.assertRaises(AssertionError):
            build.Deck(self.make_deck(self.base(subjects={"Known": ["one"]},
                                               subject_options={"Unknown": {"app_only": True}})))
        with self.assertRaises(AssertionError):
            build.Deck(self.make_deck(self.base(subjects={"Known": ["one"]},
                                               subject_options={"Known": {"app_only": "yes"}})))
        bad = self.make_deck(self.base())
        (bad / "concepts" / "one" / "exercises.json").write_text(json.dumps({"app_only": 1, "exercises": [{"id": "one"}]}))
        with self.assertRaises(AssertionError):
            list(build.Deck(bad).notes())

    def test_personal_places(self):
        self.assertEqual(build.place("Software::Databases"), "Software::Databases")
        build.PLACES.write_text(json.dumps({"Software": "Work::Software", "Software::Databases": "Data"}))
        self.assertEqual(build.place("Software::Security"), "Work::Software::Security")
        self.assertEqual(build.place("Software::Databases"), "Data")
        self.assertEqual(build.place("Software Tools"), "Software Tools")
        deck = build.Deck(self.make_deck(self.base(name="Software::Security", subjects={"1 Risk": ["one"]})))
        self.assertEqual(deck.home, {"one": "Work::Software::Security::1 Risk"})
        self.assertEqual(deck.name, "Software::Security")


if __name__ == "__main__":
    unittest.main()
