"""python3 push.py : update the installed deck in place through AnkiConnect (Anki open), then sync. Card history is kept.
Run build.py first. It syncs before touching anything, so reviews made on the phone come in first."""
import base64
import hashlib
import json
import sys
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent / "build"
OLD_MEDIA = ("_systems_lab.js", "_systems_lab.woff2", "_systems_lab_v3.js", "_systems_lab_v4.js", "_systems_lab_v5.js")   # earlier versions


def call(action, **params):
    body = json.dumps({"action": action, "version": 6, "params": params}).encode()
    r = json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8765", body), timeout=180))
    if r["error"]:
        sys.exit(f"{action}: {r['error']}")
    return r["result"]


def schedule():
    keys = ("cardId", "reps", "lapses", "interval", "due", "queue", "type")
    return [[c[k] for k in keys] for c in sorted(call("cardsInfo", cards=call("findCards", query='"deck:Systems Lab"')), key=lambda c: c["cardId"])]


u = json.loads((OUT / "update.json").read_text())
call("sync")
before, total = schedule(), len(call("findCards", query="deck:*"))
ids = {n["fields"]["Concept"]["value"]: n["noteId"] for n in call("notesInfo", notes=call("findNotes", query='"note:%s"' % u["model"]))}
assert set(ids) == {n["Concept"] for n in u["notes"]}, ids
js = OUT / u["media"]
assert call("storeMediaFile", filename=u["media"], path=str(js), deleteExisting=True) == u["media"]
call("updateModelTemplates", model={"name": u["model"], "templates": {u["template"]: {"Front": u["front"], "Back": u["back"]}}})
call("updateModelStyling", model={"name": u["model"], "css": u["css"]})
for n in u["notes"]:
    call("updateNoteFields", note={"id": ids[n["Concept"]], "fields": n})

got = hashlib.sha256(base64.b64decode(call("retrieveMediaFile", filename=u["media"]))).hexdigest()
assert got == hashlib.sha256(js.read_bytes()).hexdigest(), "media differs"
t = call("modelTemplates", modelName=u["model"])[u["template"]]
assert t["Front"].strip() == u["front"].strip() and t["Back"].strip() == u["back"].strip(), "templates differ"
assert call("modelStyling", modelName=u["model"])["css"].strip() == u["css"].strip(), "styling differs"
for n in call("notesInfo", notes=list(ids.values())):
    assert len(json.loads(n["fields"]["Items"]["value"])) >= 3, n["noteId"]
for f in OLD_MEDIA:
    call("deleteMediaFile", filename=f)
after = schedule()
assert after == before, ("schedule changed", before, after)
assert len(call("findCards", query="deck:*")) == total
call("sync")
print(len(after), "cards updated in place, schedule unchanged, synced; [cardId, reps, lapses, interval, due, queue, type]:", after)
