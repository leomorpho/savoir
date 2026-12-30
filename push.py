"""python3 push.py <deck> : update the installed deck in place through AnkiConnect (Anki open), then sync. Card history is kept.
Run build.py first. It syncs before touching anything, so reviews made on the phone come in first."""
import base64
import hashlib
import json
import re
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
APP_ONLY_TAG = "app-only"
FIELDS = ("Concept", "Title", "Items", "Lesson")
# Decks that continue an older note type: note type here -> older one. Adding beside its notes would make second copies.
TAKES_OVER = {"Savoir Economics v1": "Random Exercises", "Savoir Numbers v1": "Random Exercises"}


def call(action, **params):
    body = json.dumps({"action": action, "version": 6, "params": params}).encode()
    r = json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8765", body), timeout=180))
    if r["error"]:
        sys.exit(f"{action}: {r['error']}")
    return r["result"]


def norm(concept):
    return concept.strip().casefold()


def note_rows(model):
    return call("notesInfo", notes=call("findNotes", query='"note:%s"' % model))


def literal(text):
    """A value inside an Anki search, where quotes, * and _ would otherwise mean something."""
    return "".join("\\" + c if c in '\\"*_' else c for c in text)


def refuse_beside_old_notes(model, deck, concepts):
    """Stop, before anything is written, while the older note type still has notes in this deck or for these concepts."""
    old = TAKES_OVER.get(model)
    if not old or old not in call("modelNames"):
        return
    either = " OR ".join([f'"deck:{literal(deck)}"', *(f'"Concept:{literal(c)}"' for c in concepts)])
    left = call("findNotes", query=f'"note:{old}" ({either})')
    if left:
        sys.exit(f"{len(left)} {old!r} notes for this deck are still in Anki, nothing was written. "
                 "Move them to the new note type or remove them first, or they would be duplicated.")


def note_fields(note):
    return {field: note[field] for field in FIELDS}


def card_state(cards):
    keys = ("cardId", "note", "deckName", "reps", "lapses", "interval", "due", "queue", "type")
    return {c["cardId"]: tuple(c.get(k) for k in keys[1:]) for c in cards}


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1:
        sys.exit(__doc__)
    deck = Path(argv[0])
    if not deck.is_dir():
        deck = HERE / "decks" / argv[0]
    out = HERE / "build" / deck.name
    try:
        u = json.loads((out / "update.json").read_text())
    except (OSError, json.JSONDecodeError) as e:
        sys.exit(f"{e}; run build.py again")
    if "deck" not in u or "tags" not in u:
        sys.exit("update.json is missing deck or tags; run build.py again")
    concepts = [n.get("Concept", "") for n in u.get("notes", [])]
    for n in u.get("notes", []):
        if "app_only" in n and not isinstance(n["app_only"], bool):
            sys.exit(f"build app_only for {n.get('Concept', '')!r} must be a boolean")
    seen = set()
    for concept in concepts:
        key = norm(concept) if isinstance(concept, str) else ""
        if not key:
            sys.exit("build has an empty Concept")
        if key in seen:
            sys.exit(f"build has duplicate Concept after normalising: {concept}")
        seen.add(key)
    model = u["model"]

    assets = u.get("assets", [])
    for name in assets:
        if Path(name).name != name or not (out / "media" / name).is_file():
            sys.exit("Missing media. Stage the files and rebuild.")
    refuse_beside_old_notes(model, u["deck"], concepts)
    call("sync")
    models = call("modelNames")
    if model not in models:
        sys.exit(f"note type {model!r} is not installed; import the .apkg first")
    installed = note_rows(model)
    by_norm = {}
    for n in installed:
        concept = n["fields"]["Concept"]["value"]
        key = norm(concept)
        by_norm.setdefault(key, []).append((concept, n["noteId"]))
    duplicates = [(v[0][0], [x[1] for x in v]) for v in by_norm.values() if len(v) > 1]
    if duplicates:
        sys.exit("duplicate installed concepts: " + "; ".join(f"{c!r} note ids {ids}" for c, ids in duplicates))
    build_by_norm = {norm(n["Concept"]): n for n in u["notes"]}
    unknown = [(c, nid) for key, rows in by_norm.items() for c, nid in rows if key not in build_by_norm]
    if unknown:
        sys.exit("installed concepts not in build: " + "; ".join(f"{c!r} note id {nid}" for c, nid in unknown))
    ambiguous = [(c, nid, build_by_norm[key]["Concept"]) for key, rows in by_norm.items() for c, nid in rows
                 if c != build_by_norm[key]["Concept"]]
    if ambiguous:
        sys.exit("installed/build concept spelling differs: " + "; ".join(f"{c!r} note id {nid} vs {want!r}" for c, nid, want in ambiguous))
    exact_ids = {n["fields"]["Concept"]["value"]: n["noteId"] for n in installed}
    missing = [n for n in u["notes"] if n["Concept"] not in exact_ids]
    home = u.get("home") or dict.fromkeys(concepts, u["deck"])   # the subdeck of each concept's subject
    absent = {home[n["Concept"]] for n in missing} - set(call("deckNames")) if missing else set()
    if absent:
        sys.exit(f"target deck {', '.join(sorted(absent))} does not exist; import the .apkg first")
    add_payloads = [(n["Concept"], {"deckName": home[n["Concept"]], "modelName": model, "fields": note_fields(n),
                                    "tags": u["tags"] + ([APP_ONLY_TAG] if n.get("app_only", False) else []),
                                    "options": {"allowDuplicate": False}}) for n in missing]
    if add_payloads:
        refused = call("canAddNotes", notes=[payload for _, payload in add_payloads])
        if any(not ok for ok in refused):
            sys.exit("Anki refused to add one or more notes")

    before_ids = set(call("findCards", query="deck:*"))
    model_cards_before = call("cardsInfo", cards=call("findCards", query='"note:%s"' % model))
    before = card_state(model_cards_before)
    # Shared recordings may already belong to another deck. Never overwrite them.
    if assets:
        present = set(call("getMediaFilesNames", pattern="*"))
        for name in assets:
            if name not in present:
                path = out / "media" / name
                if call("storeMediaFile", filename=name, path=str(path), deleteExisting=False) != name:
                    sys.exit(f"Could not add {name}")
    js = out / u["media"]
    if call("storeMediaFile", filename=u["media"], path=str(js), deleteExisting=True) != u["media"]:
        sys.exit("media differs")
    call("updateModelTemplates", model={"name": model, "templates": {u["template"]: {"Front": u["front"], "Back": u["back"]}}})
    call("updateModelStyling", model={"name": model, "css": u["css"]})
    for n in u["notes"]:
        if n["Concept"] in exact_ids:
            nid = exact_ids[n["Concept"]]
            call("updateNoteFields", note={"id": nid, "fields": note_fields(n)})
            installed_note = next(row for row in installed if row["noteId"] == nid)
            current_tags = installed_note.get("tags") or []
            if "app_only" in n:
                current_app_only = any(tag.casefold() == APP_ONLY_TAG.casefold() for tag in current_tags)
                wanted_app_only = bool(n.get("app_only", False))
                if current_app_only != wanted_app_only:
                    action = "addTags" if wanted_app_only else "removeTags"
                    call(action, notes=[nid], tags=APP_ONLY_TAG)
    added = []
    for concept, payload in add_payloads:
        nid = call("addNote", note=payload)
        if nid is None:
            sys.exit(f"addNote failed for {concept!r}")
        added.append((concept, nid))

    got = hashlib.sha256(base64.b64decode(call("retrieveMediaFile", filename=u["media"]))).hexdigest()
    if got != hashlib.sha256(js.read_bytes()).hexdigest():
        sys.exit("media differs")
    t = call("modelTemplates", modelName=model)[u["template"]]
    if t["Front"].strip() != u["front"].strip() or t["Back"].strip() != u["back"].strip():
        sys.exit("templates differ")
    if call("modelStyling", modelName=model)["css"].strip() != u["css"].strip():
        sys.exit("styling differs")
    final_notes = note_rows(model)
    final_ids = {n["fields"]["Concept"]["value"]: n["noteId"] for n in final_notes}
    for n in final_notes:
        if len(json.loads(n["fields"]["Items"]["value"])) < 3:
            sys.exit(f"note {n['noteId']} has fewer than 3 items")
        wanted = build_by_norm[norm(n["fields"]["Concept"]["value"])].get("app_only", False)
        has_tag = any(tag.casefold() == APP_ONLY_TAG.casefold() for tag in (n.get("tags") or []))
        if "app_only" in build_by_norm[norm(n["fields"]["Concept"]["value"])] and has_tag != wanted:
            sys.exit(f"note {n['noteId']} app-only tag differs from build")
    after_ids = set(call("findCards", query="deck:*"))
    if not before_ids <= after_ids:
        sys.exit(f"cards disappeared: {before_ids - after_ids}")
    if len(after_ids) != len(before_ids) + len(added):
        sys.exit(f"card count changed: expected {len(before_ids) + len(added)}, got {len(after_ids)}")
    model_cards_after = call("cardsInfo", cards=call("findCards", query='"note:%s"' % model))
    after = card_state(model_cards_after)
    if {cid: state for cid, state in after.items() if cid in before} != before:
        sys.exit(f"schedule changed: before {before}, after {after}")
    for concept, nid in added:
        new_cards = [c for c in model_cards_after if c["note"] == nid]
        if len(new_cards) != 1 or new_cards[0]["deckName"] != home[concept] or new_cards[0]["type"] != 0 or new_cards[0]["reps"] != 0:
            sys.exit(f"added note {concept!r} did not get exactly one new card in {home[concept]!r}")
    if set(final_ids) != set(concepts):
        sys.exit(f"installed concepts differ: {set(final_ids)}")

    stem, version = re.fullmatch(r"(.*_v)(\d+)\.js", u["media"]).groups()
    for f in [f"{stem}{n}.js" for n in range(1, int(version))]:
        call("deleteMediaFile", filename=f)
    call("sync")
    added_text = f"{len(added)} added" + (f" ({', '.join(c for c, _ in added)})" if added else "")
    print(f"{len(model_cards_before)} cards updated in place, schedule unchanged, {added_text}, synced")


if __name__ == "__main__":
    main()
