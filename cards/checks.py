"""Shared card-rendering checks used across decks (throwaway Anki collection + Playwright)."""
import json
import tempfile
from pathlib import Path

from anki.collection import Collection, ImportAnkiPackageRequest
from playwright.sync_api import sync_playwright

EXE = str(next(Path.home().glob("Library/Caches/ms-playwright/**/chrome-headless-shell")))
SHOW = """h=>{const q=document.querySelector('#qa');q.innerHTML=h;q.querySelectorAll('script:not([type])').forEach(o=>{const n=document.createElement('script');n.textContent=o.textContent;o.replaceWith(n)})}"""
FAST = "{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*%d))}"


def text_card_test(p, out, concept, q, a, data, tag):
    exercises = data["exercises"]
    ids = {item["id"] for item in exercises}
    p.evaluate(SHOW, q)
    p.get_by_text("Start exercise").first.wait_for()
    assert p.locator(".lbody h2").count() >= 2 and p.locator("canvas").count() == 0, concept
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), concept
    assert "undefined" not in p.locator("#qa").inner_text().lower(), concept
    p.screenshot(path=str(out / f"{concept}-lesson-{tag}.png"), full_page=True)
    p.get_by_text("Start exercise").first.tap()

    seen = []
    for turn in range(len(exercises) + 1):
        if turn:
            p.evaluate("localStorage.removeItem('mcat:log');window.__mcatLog=null")
            p.evaluate(SHOW, q)
        p.locator(".showans").wait_for()
        item_id = p.evaluate("window.__mcatState.id")
        item = next(x for x in exercises if x["id"] == item_id)
        seen.append(item_id)
        kind = item["type"]
        front = p.locator(".q").first.inner_text()
        assert p.locator(".verdict,.why,.ans").count() == 0, (item_id, "the front gives nothing away")
        assert p.locator("canvas").count() == 0, (item_id, "text card has canvas")

        right = turn % 2 == 0
        if kind == "qa":
            pass
        elif kind in ("mcq", "find_error"):
            n_opts = len(item["options"] if kind == "mcq" else item["steps"])
            answer = item["answer"] if kind == "mcq" else item["wrong"]
            pick = answer if right else (answer + 1) % n_opts
            order = p.evaluate("window.__mcatState.order") if kind == "mcq" else list(range(n_opts))
            p.locator(".opt").nth(order.index(pick)).tap()
            assert p.locator(".opt.sel").count() == 1, item_id
        elif kind == "multi_select":
            correct = set(item["answers"])
            wrong_opts = [i for i in range(len(item["options"])) if i not in correct]
            picks = correct if right else ({wrong_opts[0]} if wrong_opts else set(item["answers"][:1]))
            order = p.evaluate("window.__mcatState.order")
            for pos, option in enumerate(order):
                if option in picks:
                    p.locator(".opt").nth(pos).tap()
            assert p.locator(".opt.sel").count() == len(picks), item_id
        elif kind == "match":
            p.wait_for_timeout(260)
            p.mouse.wheel(0, 1)
            np = len(item["pairs"])
            order = p.evaluate("window.__mcatState.order")
            for i in range(np):
                target = i if right else (i + 1) % len(order)
                p.locator(".pool .mrow").nth(order.index(target)).tap()
            assert p.locator(".stage.filled").count() == np, item_id
        else:
            raise AssertionError(f"unsupported text/1 exercise type: {kind}")

        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), item_id
        assert "undefined" not in p.locator("#qa").inner_text().lower(), item_id
        if turn < len(exercises):
            p.screenshot(path=str(out / f"{item_id}-front-{tag}.png"), full_page=True)

        p.locator(".showans").tap()
        p.evaluate(SHOW, a)
        assert p.evaluate("window.__mcatState.id") == item_id, "same exercise on the back"
        assert p.locator(".q").first.inner_text() == front, "same round on the back"
        assert item["why"] in p.locator(".why").inner_text(), (item_id, "why missing")

        if kind == "qa":
            assert p.locator(".verdict").count() == 0, item_id
            assert item["a"] in p.locator(".ans").inner_text(), (item_id, "answer missing")
        elif kind in ("mcq", "find_error"):
            verdict = p.locator(".verdict").inner_text()
            assert verdict == ("Correct" if right else "Not quite"), (item_id, verdict)
            opts = p.locator(".opt")
            assert "ok" in (opts.nth(order.index(answer)).get_attribute("class") or "").split(), item_id
            if not right:
                assert "bad" in (opts.nth(order.index(pick)).get_attribute("class") or "").split(), item_id
        elif kind == "multi_select":
            verdict = p.locator(".verdict").inner_text()
            found = sum(1 for i in picks if i in correct)
            wrong = sum(1 for i in picks if i not in correct)
            want = f"Correct · {found} of {found} found" if right else f"{found} of {len(correct)} found" + (f" · {wrong} wrong pick{'s' if wrong > 1 else ''}" if wrong else "")
            assert verdict == want, (item_id, verdict, want)
            opts = p.locator(".opt")
            for pos, option in enumerate(order):
                cls = set((opts.nth(pos).get_attribute("class") or "").split())
                if option in correct and option in picks:
                    assert "ok" in cls, (item_id, option, cls)
                elif option in correct:
                    assert "miss" in cls, (item_id, option, cls)
                elif option in picks:
                    assert "bad" in cls, (item_id, option, cls)
        elif kind == "match":
            verdict = p.locator(".verdict").inner_text()
            want = f"Correct · {np} of {np} right" if right else f"0 of {np} right"
            assert verdict == want, (item_id, verdict, want)
            for i in range(np):
                cls = (p.locator(".stages .stage").nth(i).locator(".slot").get_attribute("class") or "").split()
                assert ("right" if right else "wrong") in cls, (item_id, i, cls)

        assert p.locator("#mcat-lesson summary").count() == 1, item_id
        assert p.locator("canvas").count() == 0, (item_id, "text card has canvas")
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), item_id
        assert "undefined" not in p.locator("#qa").inner_text().lower(), item_id
        if turn < len(exercises):
            p.screenshot(path=str(out / f"{item_id}-back-{tag}.png"), full_page=True)

    assert set(seen[:len(exercises)]) == ids and seen[-1] in ids, (concept, seen, ids)


def text_cards_test(build, new_page, cards, themes):
    n = 0
    for night in themes:
        p = new_page(375, 667, 14)
        if night:
            p.evaluate("document.body.classList.add('nightMode','night_mode');document.documentElement.classList.add('night-mode')")
        tag = "night" if night else "day"
        for concept, q, a in cards:
            data = json.loads((build.dir / "concepts" / concept / "exercises.json").read_text())
            if data.get("format", "").startswith("interactive/"):
                continue   # cards/play.py
            assert data.get("format") == "text/1", (concept, data.get("format"))
            text_card_test(p, build.out, concept, q, a, data, tag)
            n += len(data["exercises"]) + 1
    print(n, "reviews passed,", " and ".join("night" if x else "day" for x in themes))


def run(build, fn):
    with tempfile.TemporaryDirectory() as t:
        t = Path(t)
        col = Collection(str(t / "c.anki2"))
        for _ in range(2):
            col.import_anki_package(ImportAnkiPackageRequest(package_path=str(build.package)))
        assert col.card_count() == len(build.concepts), col.card_count()
        media = Path(col.media.dir())
        assert (media / build.js).exists()
        cards = [(c.note()["Concept"], c.question(), c.answer()) for c in map(col.get_card, col.find_cards(""))]
        (media / "r.html").write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body class="card"><div id="qa"></div>')
        errs = []
        with sync_playwright() as w:
            b = w.chromium.launch(executable_path=EXE, args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])

            def new_page(width, height, speed):
                p = b.new_context(viewport={"width": width, "height": height}, has_touch=True).new_page()
                p.on("pageerror", lambda e: errs.append(str(e) + " " + (e.stack or "")[:400]))
                p.add_init_script(FAST % speed)
                p.goto((media / "r.html").as_uri())
                return p
            fn(new_page, cards)
            b.close()
        col.close()
        assert not errs, errs
