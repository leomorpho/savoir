"""Import the package twice. Test interactive cards, staff, sound and review rotation."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from build import Deck
from cards.checks import SHOW, run
from cards.play import model_cards_test, NEXT

build = Deck(ROOT / "decks/music")
PARTS = ("play", "keys", "day1", "day2", "night1", "night2", "media", "anim1", "anim2", "anim3", "anim4")
part = sys.argv[1] if len(sys.argv) > 1 else "day1"


def media_test(page):
    # Exercise each delivered recording through Chromium's decoder without playing it aloud.
    import base64
    files = [build.out / "media" / f for f in json.loads((build.out / "media.json").read_text()) if f.endswith(".mp3")]
    page.evaluate("window.decoder = new OfflineAudioContext(1, 1, 44100); true")
    for i in range(0, len(files), 12):
        block = files[i:i + 12]
        results = page.evaluate("""async files => Promise.all(files.map(async f => {
          const bytes = Uint8Array.from(atob(f), c => c.charCodeAt(0));
          const sound = await decoder.decodeAudioData(bytes.buffer);
          return sound.duration > .05 && sound.getChannelData(0).some(x => Math.abs(x) > .0001);
        }))""", [base64.b64encode(f.read_bytes()).decode() for f in block])
        assert all(results), [f.name for f, ok in zip(block, results) if not ok]
    print(len(files), "non-silent audio files decoded")


def keys_test(page, front):
    """Tap all 25 keys of both keyboards where they are seen. Each must sound its own pitch and nothing else."""
    page.evaluate(SHOW, front)
    page.locator(".surface").first.wait_for()
    page.evaluate("window.struck=[];const v=window.__mcatSound.voice;window.__mcatSound.voice=(ac,out,f,...x)=>{struck.push(Math.round(69+12*Math.log2(f/440)));return v(ac,out,f,...x)};true")
    for i in range(page.locator(".surface").count()):
        piano = page.locator(".surface").nth(i)
        b, white = piano.bounding_box(), 0
        for pitch in range(48, 73):
            sharp = pitch % 12 in (1, 3, 6, 8, 10)
            x, y = b["x"] + b["width"] * (white + (0 if sharp else .5)) / 15, b["y"] + b["height"] * (.3 if sharp else .8)
            white += not sharp
            page.evaluate("struck.length=0")
            page.touchscreen.tap(x, y)
            page.wait_for_function("()=>struck.length>0", timeout=8000)
            assert page.evaluate("struck") == [pitch], ("keyboard", i + 1, "key", pitch, "played", page.evaluate("struck"))
            if pitch in (61, 64):
                page.wait_for_timeout(60)
                page.screenshot(path=str(build.out / f"key-{i + 1}-{pitch}.png"))
    print("50 piano keys tapped, each sounds its own pitch")


def main(new_page, cards):
    if part == "keys":
        keys_test(new_page(375, 1700, 1), next(front for name, front, _ in cards if name == "harmony-common-tones"))
        return
    if part.startswith("play"):
        model_cards_test(build, new_page, cards, [False, True], only=part.partition(":")[2] or None)
        return
    p = new_page(375, 667, 14)
    p.set_default_timeout(6000)
    if part == "media":
        media_test(p)
        return
    tone = part.rstrip("12")   # day1 and day2 take every other card, to run side by side
    if part[-1] in "12":
        cards = cards[int(part[-1]) - 1::2]
    if tone == "night":
        p.evaluate("document.body.classList.add('nightMode','night_mode');document.documentElement.classList.add('night-mode')")
    count = 0
    heard = set()
    for name, front, back in cards:
        data = json.loads((build.dir / "concepts" / name / "exercises.json").read_text())
        if data["format"] == "interactive/1":
            continue
        p.evaluate(SHOW, front)
        p.get_by_text("Start exercise").first.wait_for()
        assert p.locator(".lbody h2").count() >= 2, name
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), name
        p.screenshot(path=str(build.out / f"{name}-lesson-{tone}.png"), full_page=True)
        p.get_by_text("Start exercise").first.tap()
        p.locator(".showans").wait_for()
        for i, item in enumerate(data["exercises"]):
            key = item["id"]
            p.evaluate(NEXT, key)
            p.evaluate(SHOW, front)
            if p.locator(".intro").count():
                p.get_by_text("Start exercise").first.tap()
            p.locator(".showans").wait_for()
            assert p.evaluate("window.__mcatState.id") == key, key
            assert not p.locator(".verdict,.why,.ans").count(), key
            if item.get("staff"):
                p.locator(".staff svg").first.wait_for()
            if name.startswith("ear-"):
                assert p.locator(".audio .playbtn").count(), key
                if isinstance(item["audio"], str):
                    assert p.locator(".audio audio").first.get_attribute("src") == item["audio"], key
                else:
                    assert p.evaluate("Number.isFinite(window.__mcatState.au.root)"), key
                kind = type(item["audio"])
                if kind not in heard and tone == "day":
                    p.locator(".audio .playbtn").first.tap()
                    if kind is str:
                        p.wait_for_function("() => document.querySelector('.audio audio').currentTime > 0")
                    else:
                        p.wait_for_function("() => window.__mcatAU.nodes.length > 0 && !window.__audioErr")
                    p.locator(".audio .playbtn").first.tap()
                    heard.add(kind)
            if i == 0:
                p.screenshot(path=str(build.out / f"{name}-front-{tone}.png"), full_page=True)
            if item["type"] == "mcq":
                k = p.evaluate("a => window.__mcatState.order.indexOf(a)", item["answer"])
                p.locator(".opt").nth(k).evaluate("e=>e.click()")
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), key
            p.evaluate(SHOW, back)
            assert p.evaluate("window.__mcatState.id") == key, key
            assert p.locator(".why").first.inner_text().strip(), key
            if item.get("answer_audio"):
                assert p.locator(".answer-audio").count() == 1, key
            if item["type"] == "mcq":
                assert p.locator(".verdict").inner_text() == "Correct", key
            if item["type"] == "qa":
                assert p.locator(".ans").inner_text().strip(), key
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth && !window.__staffErr"), key
            if i == 0:
                p.screenshot(path=str(build.out / f"{name}-back-{tone}.png"), full_page=True)
            count += 1
    print(part, count, "reviews")


if part.startswith("anim"):   # it brings its own page, with the media over http, so that the real samples play
    from anim import main as animations
    animations([], int(part[4:]) - 1, 4)
else:
    run(build, main)
