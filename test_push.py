import contextlib
import copy
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import push


class FakeAnki:
    writes = {"storeMediaFile", "updateModelTemplates", "updateModelStyling", "updateNoteFields", "addTags", "removeTags", "addNote", "deleteMediaFile"}

    def __init__(self, concepts=("Retry",), deck="Distributed Systems"):
        self.notes = {}
        self.note_models = {}
        self.cards = {}
        self.media = {}
        self.templates = {"Play": {"Front": "front", "Back": "back"}}
        self.css = "css"
        self.deck, self.subdecks = deck, []
        self.actions = []
        self.cards_info_ids = []
        self.next_note, self.next_card = 100, 200
        self.crash_after_add = None
        self.add_count = 0
        self.change_schedule = False
        self.change_deck = False
        self.wrong_deck = False
        self.refuse_add = False
        for concept in concepts:
            self.notes[self.next_note] = self.note(concept)
            self.note_models[self.next_note] = "Test Model"
            self.cards[self.next_card] = self.card(self.next_card, self.next_note, "User Moved", 4, 9)
            self.next_note += 1
            self.next_card += 1
        self.notes[900] = self.note("Unrelated")
        self.note_models[900] = "Other Model"
        self.cards[900] = self.card(900, 900, "Other Deck", 6, 12)

    @staticmethod
    def note(concept, items='[1,2,3]'):
        return {"Concept": {"value": concept}, "Title": {"value": "title"}, "Items": {"value": items}, "Lesson": {"value": "lesson"}}

    @staticmethod
    def card(cid, nid, deck, reps=0, interval=0):
        reviewed = reps > 0
        return {"cardId": cid, "note": nid, "deckName": deck, "reps": reps, "lapses": 0,
                "interval": interval, "due": 10, "queue": 2 if reviewed else 0, "type": 2 if reviewed else 0}

    def __call__(self, action, **p):
        self.actions.append((action, p))
        if action == "sync": return None
        if action == "modelNames": return ["Test Model", "Other Model"]
        if action == "deckNames": return [self.deck, *self.subdecks]
        if action == "findNotes":
            query = p["query"]
            if query.startswith('"note:') and query.endswith('"'):
                model = query[6:-1]
                return [nid for nid, note_model in self.note_models.items() if note_model == model]
            raise AssertionError(f"unknown findNotes query: {query}")
        if action == "notesInfo":
            return [{"noteId": i, "fields": self.notes[i], "tags": getattr(self, "tags", {}).get(i, [])} for i in p["notes"] if i in self.notes]
        if action == "findCards":
            query = p["query"]
            if query == "deck:*": return list(self.cards)
            if query.startswith('"note:') and query.endswith('"'):
                model = query[6:-1]
                return [cid for cid, card in self.cards.items() if self.note_models[card["note"]] == model]
            raise AssertionError(f"unknown findCards query: {query}")
        if action == "cardsInfo":
            self.cards_info_ids.extend(p["cards"])
            if 900 in p["cards"]:
                raise AssertionError("cardsInfo requested unrelated card")
            return [self.cards[i].copy() for i in p["cards"] if i in self.cards]
        if action == "canAddNotes": return [not self.refuse_add] * len(p["notes"])
        if action == "storeMediaFile":
            self.media[p["filename"]] = Path(p["path"]).read_bytes()
            return p["filename"]
        if action == "updateModelTemplates":
            self.templates.update(p["model"]["templates"])
            return None
        if action == "updateModelStyling": self.css = p["model"]["css"]; return None
        if action == "updateNoteFields":
            nid = p["note"]["id"]
            self.notes[nid] = {k: {"value": v} for k, v in p["note"]["fields"].items()}
            if self.change_schedule:
                self.cards[next(cid for cid, c in self.cards.items() if c["note"] == nid)]["reps"] += 1
            if self.change_deck:
                self.cards[next(cid for cid, c in self.cards.items() if c["note"] == nid)]["deckName"] = "Changed Deck"
            return None
        if action in {"addTags", "removeTags"}:
            self.tags = getattr(self, "tags", {})
            for nid in p["notes"]:
                current = self.tags.setdefault(nid, [])
                if action == "addTags" and not any(t.casefold() == p["tags"].casefold() for t in current):
                    current.append(p["tags"])
                if action == "removeTags":
                    self.tags[nid] = [t for t in current if t.casefold() != p["tags"].casefold()]
            return None
        if action == "addNote":
            self.add_count += 1
            nid, cid = self.next_note, self.next_card
            self.next_note += 1; self.next_card += 1
            note = p["note"]
            self.notes[nid] = {k: {"value": v} for k, v in note["fields"].items()}
            self.tags = getattr(self, "tags", {})
            self.tags[nid] = list(note.get("tags", []))
            self.note_models[nid] = note["modelName"]
            deck = "Wrong Deck" if self.wrong_deck else note["deckName"]
            self.cards[cid] = self.card(cid, nid, deck)
            if self.crash_after_add == self.add_count: raise RuntimeError("simulated crash")
            return nid
        if action == "retrieveMediaFile":
            import base64
            return base64.b64encode(self.media[p["filename"]]).decode()
        if action == "modelTemplates": return self.templates
        if action == "modelStyling": return {"css": self.css}
        if action == "deleteMediaFile": self.media.pop(p["filename"], None); return None
        raise AssertionError(f"unknown Anki action: {action}")


class PushTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.out = self.root / "build" / "deck"
        self.out.mkdir(parents=True)
        self.old_here = push.HERE
        push.HERE = self.root
        self.build(["Retry"])
        self.fake = FakeAnki()
        self.patch = patch.object(push, "call", self.fake)
        self.patch.start()

    def tearDown(self):
        self.patch.stop()
        push.HERE = self.old_here
        self.temp.cleanup()

    def build(self, concepts, media="_deck_v1.js", home=None, app_only=None):
        (self.out / media).write_bytes(b"media")
        notes = [{"Concept": c, "Title": c, "Items": "[1,2,3]", "Lesson": "lesson"} for c in concepts]
        if app_only:
            for note in notes:
                note["app_only"] = app_only.get(note["Concept"], False)
        u = {"deck": "Distributed Systems", "tags": ["distributed_systems"], "model": "Test Model", "template": "Play",
             "front": "front", "back": "back", "css": "css", "media": media, "notes": notes, **({"home": home} if home else {})}
        (self.out / "update.json").write_text(json.dumps(u))

    def run_push(self):
        with contextlib.redirect_stdout(io.StringIO()): push.main(["deck"])

    def assert_failed_before_final_sync(self):
        self.assertEqual(sum(action == "sync" for action, _ in self.fake.actions), 1)
        self.assertNotIn("deleteMediaFile", [action for action, _ in self.fake.actions])

    def test_update_only_keeps_schedule_and_user_deck(self):
        before = (copy.deepcopy(self.fake.cards), copy.deepcopy(self.fake.notes))
        self.run_push()
        self.assertEqual(self.fake.cards, before[0])
        self.assertEqual(self.fake.cards[200]["deckName"], "User Moved")
        self.assertNotIn(900, self.fake.cards_info_ids)
        self.assertEqual(self.fake.cards[200]["type"], 2)
        self.assertEqual(self.fake.cards[200]["queue"], 2)
        self.assertEqual(self.fake.notes[100]["Concept"]["value"], "Retry")

    def test_app_only_tag_is_added_without_discarding_user_tags(self):
        self.fake.tags = {100: ["kept-by-user", "distributed_systems"]}
        self.build(["Retry"], app_only={"Retry": True})
        self.run_push()
        self.assertEqual(self.fake.tags[100], ["kept-by-user", "distributed_systems", "app-only"])

    def test_app_only_tag_is_removed_without_discarding_user_tags(self):
        self.fake.tags = {100: ["kept-by-user", "distributed_systems", "app-only"]}
        self.build(["Retry"], app_only={"Retry": False})
        self.run_push()
        self.assertEqual(self.fake.tags[100], ["kept-by-user", "distributed_systems"])

    def test_undeclared_build_preserves_existing_app_only_tag(self):
        self.fake.tags = {100: ["kept-by-user", "APP-ONLY"]}
        self.build(["Retry"])
        self.run_push()
        self.assertEqual(self.fake.tags[100], ["kept-by-user", "APP-ONLY"])
        self.assertNotIn("addTags", [action for action, _ in self.fake.actions])
        self.assertNotIn("removeTags", [action for action, _ in self.fake.actions])

    def test_insert_only_missing_note_in_target_deck(self):
        self.build(["Retry", "Timeout"])
        before = copy.deepcopy(self.fake.cards)
        self.run_push()
        self.assertEqual(set(self.fake.notes), {100, 900, 101})
        self.assertEqual(self.fake.cards[200], before[200])
        self.assertNotIn(900, self.fake.cards_info_ids)
        self.assertEqual(self.fake.cards[201]["deckName"], "Distributed Systems")
        self.assertEqual((self.fake.cards[201]["type"], self.fake.cards[201]["reps"]), (0, 0))

    def test_new_app_only_note_gets_tag(self):
        self.build(["Retry", "Timeout"], app_only={"Timeout": True})
        self.run_push()
        self.assertEqual(self.fake.tags[101], ["distributed_systems", "app-only"])
        added = next(p for a, p in self.fake.actions if a == "addNote")
        self.assertNotIn("app_only", added["note"]["fields"])

    def test_new_card_goes_to_its_subject_and_old_ones_stay(self):
        self.build(["Retry", "Timeout"], home={"Retry": "Distributed Systems::1 Calls", "Timeout": "Distributed Systems::2 Time"})
        with self.assertRaises(SystemExit): self.run_push()   # the subject is not in Anki yet
        self.assertFalse(any(a in self.fake.writes for a, _ in self.fake.actions))
        self.fake.subdecks = ["Distributed Systems::2 Time"]
        self.run_push()
        self.assertEqual(self.fake.cards[201]["deckName"], "Distributed Systems::2 Time")
        self.assertEqual(self.fake.cards[200]["deckName"], "User Moved")

    def test_twice_adds_nothing_and_preserves_ids(self):
        self.build(["Retry", "Timeout"])
        self.run_push(); ids = (set(self.fake.notes), set(self.fake.cards))
        self.run_push()
        self.assertEqual((set(self.fake.notes), set(self.fake.cards)), ids)

    def test_crash_after_first_add_reruns_cleanly(self):
        self.build(["Retry", "Timeout", "Partition"])
        self.fake.crash_after_add = 1
        with self.assertRaises(RuntimeError): self.run_push()
        self.fake.crash_after_add = None
        self.run_push()
        self.assertEqual(len([n for n in self.fake.note_models.values() if n == "Test Model"]), 3)
        self.assertEqual(len([c for c in self.fake.cards.values() if c["note"] != 900]), 3)

    def test_build_duplicates_make_no_anki_call(self):
        self.build(["Retry", " retry "])
        self.fake.actions.clear()
        with self.assertRaises(SystemExit): self.run_push()
        self.assertEqual(self.fake.actions, [])

    def test_preflight_rejections_have_no_write(self):
        cases = ["duplicate", "case", "unknown", "deck", "model", "refusal"]
        for case in cases:
            with self.subTest(case=case):
                self.tearDown()
                self.setUp()
                self.build(["Retry", "Timeout"])
                if case == "duplicate":
                    self.fake.notes[101] = self.fake.note("Retry"); self.fake.note_models[101] = "Test Model"
                if case == "case": self.fake.notes[100] = self.fake.note("retry")
                if case == "unknown":
                    self.fake.notes[101] = self.fake.note("Other"); self.fake.note_models[101] = "Test Model"
                if case == "deck": self.fake.deck = "Other"; self.fake.notes.pop(100); self.fake.note_models.pop(100); self.fake.cards.pop(200)
                if case == "model":
                    original = self.fake
                    def no_model(action, **p):
                        if action == "modelNames": original.actions.append((action,p)); return []
                        return original(action, **p)
                    self.patch.stop(); self.patch = patch.object(push, "call", no_model); self.patch.start()
                if case == "refusal": self.fake.refuse_add = True
                with self.assertRaises(SystemExit): self.run_push()
                self.assertFalse(any(a in self.fake.writes for a, _ in self.fake.actions))
                self.patch.stop(); self.patch = patch.object(push, "call", self.fake); self.patch.start()

    def test_old_notes_beside_the_new_type_mean_no_write_at_all(self):
        u = json.loads((self.out / "update.json").read_text())
        u.update(model="Savoir Numbers v1", deck="Knowledge::World::Numbers")
        u["notes"][0]["Concept"] = "numbers_a"
        (self.out / "update.json").write_text(json.dumps(u))
        calls = []

        def mixed(action, **p):
            calls.append((action, p))
            return {"modelNames": ["Savoir Numbers v1", "Random Exercises"], "findNotes": [1]}[action]

        with patch.object(push, "call", mixed), self.assertRaisesRegex(SystemExit, "nothing was written"):
            self.run_push()
        self.assertEqual([a for a, _ in calls], ["modelNames", "findNotes"])   # reads only, not even a sync
        self.assertEqual(calls[1][1]["query"], r'"note:Random Exercises" ("deck:Knowledge::World::Numbers" OR "Concept:numbers\_a")')

    def test_old_note_type_without_notes_here_or_another_deck_does_not_block(self):
        with patch.object(push, "call", lambda action, **p: ["Random Exercises"] if action == "modelNames" else []):
            push.refuse_beside_old_notes("Savoir Economics v1", "Knowledge::World::Economics", ["economics_a"])
        push.refuse_beside_old_notes("Test Model", "Distributed Systems", ["Retry"])   # not guarded: asks Anki nothing
        self.assertEqual(self.fake.actions, [])

    def test_schedule_change_stops_before_final_sync(self):
        self.fake.change_schedule = True
        with self.assertRaises(SystemExit): self.run_push()
        self.assert_failed_before_final_sync()

    def test_wrong_deck_add_stops_before_final_sync(self):
        self.build(["Retry", "Timeout"]); self.fake.wrong_deck = True
        with self.assertRaises(SystemExit): self.run_push()
        self.assert_failed_before_final_sync()

    def test_old_media_deleted_after_successful_verification(self):
        (self.out / "_deck_v1.js").write_bytes(b"old1")
        (self.out / "_deck_v2.js").write_bytes(b"old2")
        self.build(["Retry"], "_deck_v3.js")
        self.fake.media.update({"_deck_v1.js": b"old1", "_deck_v2.js": b"old2"})
        self.run_push()
        actions = [action for action, _ in self.fake.actions]
        self.assertEqual([name for name in ("_deck_v1.js", "_deck_v2.js") if name not in self.fake.media],
                         ["_deck_v1.js", "_deck_v2.js"])
        last_verify = max(i for i, action in enumerate(actions)
                          if action in {"retrieveMediaFile", "modelTemplates", "modelStyling", "notesInfo", "cardsInfo"})
        self.assertGreater(actions.index("deleteMediaFile"), last_verify)
        self.assertEqual(actions[-1], "sync")


if __name__ == "__main__":
    unittest.main()
