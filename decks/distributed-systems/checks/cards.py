"""Import into a throwaway collection, then review the Anki-rendered cards in a browser.
uv run --with genanki --with markdown --with anki==26.9.4 --with playwright==1.65.1 python decks/distributed-systems/checks/cards.py [day|night|model1|model2|scenes1|scenes2]   (no argument: all; they can run side by side)
day, night:  lesson first, every exercise, picks kept from front to back, no dead ends, screenshots in build/
model1, model2: the hands-on card (light, dark), played with real taps: lesson, right and wrong setups, front to back, both themes
scenes1, scenes2: every choice of many rounds acted out; the scene must end the way the answer key says"""
import json
import sys
import tempfile
from pathlib import Path

from anki.collection import Collection, ImportAnkiPackageRequest
from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
import build as builder  # noqa: E402

build = builder.Deck("distributed-systems")

# check.sh runs these side by side
PARTS = ("model1", "model2", "day", "night", "scenes1", "scenes2")
PART = sys.argv[1] if len(sys.argv) > 1 else ""
EXE = str(next(Path.home().glob("Library/Caches/ms-playwright/**/chrome-headless-shell")))
SHOW = """h=>{const q=document.querySelector('#qa');q.innerHTML=h;q.querySelectorAll('script:not([type])').forEach(o=>{const n=document.createElement('script');n.textContent=o.textContent;o.replaceWith(n)})}"""
FAST = "{const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>f(t*%d))}"
DONE = "()=>{const s=window.DistributedSystems.status();return s.of&&s.played===s.of}"


def text_card_test(p, concept, q, a, data, tag):
    exercises = data["exercises"]
    ids = {item["id"] for item in exercises}
    p.evaluate(SHOW, q)
    p.get_by_text("Start exercise").first.wait_for()
    assert p.locator(".lbody h2").count() >= 2 and p.locator("canvas").count() == 0, concept
    assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), concept
    assert "undefined" not in p.locator("#qa").inner_text().lower(), concept
    p.screenshot(path=str(build.out / f"{concept}-lesson-{tag}.png"), full_page=True)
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
            p.screenshot(path=str(build.out / f"{item_id}-front-{tag}.png"), full_page=True)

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
            p.screenshot(path=str(build.out / f"{item_id}-back-{tag}.png"), full_page=True)

    assert set(seen[:len(exercises)]) == ids and seen[-1] in ids, (concept, seen, ids)


def cards_test(new_page, cards, themes):
    n = 0
    for night in themes:
        p = new_page(375, 667, 14)
        if night:
            p.evaluate("document.body.classList.add('nightMode','night_mode');document.documentElement.classList.add('night-mode')")
        tag = "night" if night else "day"
        for concept, q, a in cards:
            data = json.loads((build.dir / "concepts" / concept / "exercises.json").read_text())
            if data.get("format") == "text/1":
                text_card_test(p, concept, q, a, data, tag)
                n += len(data["exercises"]) + 1
                continue
            if concept == "retry":
                continue   # model_test
            p.evaluate(SHOW, q)
            p.get_by_text("Start exercise").first.wait_for()
            assert p.locator(".lbody h2").count() >= 2 and p.locator("canvas").count() == 0, "the lesson comes first"
            if concept == "fence":
                p.screenshot(path=str(build.out / f"lesson-{tag}.png"))
            p.get_by_text("Start exercise").first.click()
            seen = set()
            for turn in range(6):   # the bag shows all three before repeating: twice through
                if turn:   # other cards came in between: the same card straight after its back would count as Undo
                    p.evaluate("localStorage.removeItem('mcat:log');window.__mcatLog=null")
                    p.evaluate(SHOW, q)
                p.locator(".showans").wait_for()
                item = p.evaluate("window.__mcatState.id")
                scene = item not in ("fence-requirements", "shared-pool-chain", "stampede-defence-match", "write-skew-undetected")
                front = p.locator(".q").first.inner_text()
                right = None
                if scene:
                    st = p.evaluate("(()=>{const s=window.__mcatState,i=JSON.parse(document.querySelector('#mcat-items').textContent).find(x=>x.id===s.id),r=DistributedSystems.ask(i.scene,s.seed);return {order:r.order,key:r.key}})()")
                    assert p.locator(".labstage canvas").count() == 1
                    assert p.locator(".verdict,.why,.labbtns").count() == 0, "the front gives nothing away"
                    pos = st["order"].index(st["key"])
                    if turn < 3:
                        right = turn % 2 == 0
                        pick = pos if right else (pos + 1) % len(st["order"])
                        p.locator(".opt").nth(pick).click()
                        assert p.locator(".opt.sel").count() == 1
                    p.wait_for_timeout(250)
                    if turn < 3:
                        p.screenshot(path=str(build.out / f"{item}-front-{tag}.png"), full_page=True)
                if turn == 2:   # AnkiMobile can open the back as a fresh page
                    p.evaluate("window.__mcatState=null")
                p.evaluate(SHOW, a)
                assert p.locator(".q").first.inner_text() == front, "same round on the back"
                p.locator(".labstage canvas").wait_for()
                p.wait_for_function(DONE, timeout=30000)
                s = p.evaluate("DistributedSystems.status()")
                assert s["text"] and "undefined" not in s["text"], s
                if scene:
                    want = "Not answered" if right is None else "Correct" if right else "Not quite"
                    assert p.locator(".verdict").inner_text() == want, (item, want)
                    assert s["good"] and s["of"] == (2 if right is False else 1), (item, s)
                    assert p.locator(".why").count() == 2 and p.locator(".expl").count() == p.locator(".opt").count()
                    assert p.locator(".labbtns .btn-quiet").count() == (2 if right is False else 1)
                    if right is False:
                        p.locator(".labbtns .btn-quiet").first.click()
                        p.wait_for_function(DONE, timeout=30000)
                        assert not p.evaluate("DistributedSystems.status().good") and "Your answer" in p.locator(".labcap").inner_text()
                assert p.locator("#mcat-lesson summary").count() == 1
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), item
                assert "undefined" not in p.locator("#qa .mx").inner_text()
                if turn < 3:
                    p.screenshot(path=str(build.out / f"{item}-back-{tag}.png"), full_page=True)
                if turn < 3:
                    seen.add(item)
                n += 1
            assert len(seen) == 3, (concept, seen)
    print(n, "reviews passed,", " and ".join("night" if x else "day" for x in themes))


def model_test(new_page, cards, themes):
    q, a = next((q, a) for c, q, a in cards if c == "retry")
    for night in themes:
        tag = "night" if night else "day"
        p = new_page(375, 667, 12)
        if night:
            p.evaluate("document.body.classList.add('nightMode','night_mode');document.documentElement.classList.add('night-mode')")

        def shot(name):
            p.screenshot(path=str(build.out / f"retry-{name}-{tag}.png"), full_page=True)

        def tap(name):
            p.locator(f'.labhit[aria-label="{name}"]').tap()

        def send():
            p.locator(".labgo").tap()
            p.wait_for_function("()=>/Order (placed|lost)/.test(document.querySelector('.labout').textContent)", timeout=20000)
            return p.locator(".labout").inner_text()

        def fits():
            assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
            assert "undefined" not in p.locator("#qa .mx").inner_text()

        # lesson, on a device that already saw the earlier version of this card
        p.evaluate("localStorage.setItem('mcat:intro:retry','1');localStorage.setItem('mcat:bag:retry',JSON.stringify({ids:['retry-where'],left:['retry-who']}))")
        p.evaluate(SHOW, q)
        # the whole lesson on one page: three models, one of them live, and touching a still wakes it
        p.locator(".intro .labfig canvas").wait_for()
        assert p.locator(".intro .labfig").count() == 3 and p.locator(".still").count() == 2 and p.locator("canvas").count() == 1
        assert p.get_by_text("Next", exact=True).count() == 0 and p.locator(".lcopy-btn").count() == 1
        p.wait_for_function("()=>[...document.querySelectorAll('.still img')].every(i=>i.complete&&i.naturalWidth>300)")
        off = p.evaluate("""()=>[...document.querySelectorAll('.still img')].map(i=>{const a=i.getBoundingClientRect(),b=i.parentElement.getBoundingClientRect(),c=getComputedStyle(i);
            return Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.width-b.width)+Math.abs(a.height-b.height)+(c.backgroundColor==='rgba(0, 0, 0, 0)'?0:99)})""")
        assert max(off) < 1, ("a still looks exactly like the live board", off)
        shot("lesson")

        def fig(i, name):
            p.locator(".labfig").nth(i).locator(f'.labhit[aria-label="{name}"]').tap()

        def go(i):
            f = p.locator(".labfig").nth(i)
            f.locator(".labgo").tap()
            p.wait_for_function("i=>/Order (placed|lost)/.test(document.querySelectorAll('.labfig')[i].querySelector('.labout').textContent)", arg=i, timeout=20000)
            assert f.locator("canvas").count() == 1 and p.locator("canvas").count() == 1
            return f.locator(".labout").inner_text()

        assert "Order lost" in go(0)
        fig(0, "Billing")
        assert "Order placed" in go(0)
        assert "27 database calls" in go(1)
        fig(1, "Website")   # 3 tries -> 1
        fig(1, "Orders")
        assert "3 database calls" in go(1)
        assert "Charged 2" in go(2)
        fig(2, "Website")
        fig(2, "Billing")
        assert "Charged 1" in go(2)
        assert "Order placed" in p.locator(".labfig").nth(0).inner_text(), "a still keeps what it showed"
        shot("lesson-played")
        p.locator(".labgo").nth(0).tap()   # leaving in the middle of a run must be safe
        p.get_by_text("Start exercise").last.tap()
        fits()

        seen = set()
        for turn in range(12):
            if turn:
                p.evaluate("localStorage.removeItem('mcat:log');window.__mcatLog=null")
                p.evaluate(SHOW, q)
            p.locator(".showans").wait_for()
            item = p.evaluate("window.__mcatState.id")
            seen.add(item)
            mode = ("right", "wrong", "untouched")[turn // 4]
            if item == "multiply-chain":
                p.evaluate(SHOW, a)
                p.wait_for_function("()=>/27.*Order lost/.test(document.querySelector('.labout').textContent)", timeout=20000)
                tap("B")   # the back stays touchable
                assert "9 database calls" in send()
                if turn < 4:
                    shot(item + "-back")
                continue
            t = p.evaluate("(()=>{const s=window.__mcatState,i=JSON.parse(document.querySelector('#mcat-items').textContent).find(x=>x.id===s.id),t=DistributedSystems.task(i.model,i.task,s.seed);return {s:t.s,answer:t.answer}})()")
            assert p.locator(".verdict,.labwhy,.opt").count() == 0
            names = ["Website", "Orders", "Billing"]
            if mode != "untouched":
                want = t["answer"] if mode == "right" else None
                if item == "retry-find":
                    before = send()
                    assert "3 database calls" in before
                    tap(names[want["pick"]] if want else names[(t["s"]["culprit"] + 1) % 3])
                    assert p.locator(".labout").inner_text() == before, "marking a suspect keeps the evidence"
                elif want:
                    for i, n in enumerate(names):
                        while (p.evaluate("()=>(window.__mcatState.cfg||{}).att||null") or t["s"]["att"])[i] != want["att"][i]:
                            tap(n)
                    while (p.evaluate("()=>(window.__mcatState.cfg||{}).db||null") or t["s"]["db"]) != want["db"]:
                        tap("Database")
                    out = send()
                    if item == "retry-twice":
                        assert "Charged 2" in out
                else:
                    tap("Database")
                    send()
                fits()
            if turn < 4:
                shot(item + "-front")
            if turn == 5:
                p.evaluate("window.__mcatState=null")   # AnkiMobile can open the back as a fresh page
            p.evaluate(SHOW, a)
            v = p.locator(".verdict").inner_text()
            assert v == {"right": "Correct", "wrong": "Not quite", "untouched": "Not answered"}[mode], (item, mode, v)
            p.wait_for_function("()=>/Order (placed|lost)/.test(document.querySelector('.labout').textContent)", timeout=20000)
            assert p.locator(".labwhy").count() == 1 and p.locator(".labhit").count() == 4
            assert p.locator(".labbtns").count() == (1 if mode == "wrong" and item != "retry-find" else 0)
            assert p.locator(".why").count() == 1, "one reason, then In practice"
            if item == "retry-fix":
                tick = p.evaluate("getComputedStyle(document.querySelector('.labgoals li'),'::before').content")
                assert tick.strip('"') in ("✓", "✗", "•"), tick
                marks = [p.locator(".labgoals ." + c).count() for c in ("yes", "no")]
                assert marks == [3, 0] if mode == "right" else marks[1] > 0 if mode == "wrong" else marks == [0, 0], (mode, marks)
            if mode == "wrong" and item != "retry-find":
                p.get_by_text("Your setup").tap()
                p.wait_for_function("()=>/Order (placed|lost)/.test(document.querySelector('.labout').textContent)", timeout=20000)
            fits()
            if turn < 4 or (mode == "wrong" and item == "retry-fix"):
                shot(item + "-back" + ("-wrong" if mode == "wrong" else ""))
        assert len(seen) == 4, seen
        # the Lesson panel on the back has the same live models, and the answer board still works afterwards
        p.locator("#mcat-lesson summary").tap()
        p.locator("#mcat-lesson .labfig canvas").wait_for()
        assert p.locator("#mcat-lesson .labfig").count() == 3 and p.locator("canvas").count() == 1
        f = p.locator("#mcat-lesson .labfig").nth(1)
        f.locator(".labgo").tap()
        p.wait_for_function("()=>/27.*Order lost/.test(document.querySelectorAll('#mcat-lesson .labfig')[1].textContent)", timeout=20000)
        shot("back-lesson")
        p.locator("#mcat-lesson").get_by_text("Back to answer").tap()
        p.locator(".labslot .labgo").first.tap()
        p.wait_for_function("()=>document.querySelector('.labslot canvas')&&/Order (placed|lost)/.test(document.querySelector('.labslot .labout').textContent)", timeout=20000)
        # what "Copy lesson" takes along is text only and names every model
        md = p.evaluate("(()=>{const t=document.createElement('template');t.innerHTML=JSON.parse(document.querySelector('#mcat-items').textContent).map(i=>i.see||'').join(' ');return t.innerHTML})()")
        assert "<" not in md and "Website" in md
    print("hands-on card: lesson and 12 reviews by real taps,", "light and dark" if len(themes) == 2 else tag)


def scenes_test(new_page, half):
    p = new_page(375, 667, 40)
    p.add_script_tag(url=build.js)
    n = p.evaluate("""async half=>{const slot=document.createElement('div');document.body.appendChild(slot);let n=0;
      const ids=['fenceBreak','fenceGate','bulkFix','bulkFind','stampPredict','stampFix','skewOrder','skewSpot'].filter((_,i)=>half===null||i%2===half);
      for(const id of ids)for(let seed=1;seed<=14;seed++){const r=DistributedSystems.ask(id,seed);
       for(let i=0;i<r.answers.length;i++){DistributedSystems.mount(slot,id+seed+i,id,seed,[{a:r.answers[i],lead:''}]);
        const t=performance.now();while(DistributedSystems.status().played<1){if(performance.now()-t>15000)throw Error('stuck '+id+' '+seed+' '+i);await new Promise(f=>setTimeout(f,15))}
        const s=DistributedSystems.status();if(s.good!==(i===r.key))throw Error('scene and key disagree: '+id+' '+seed+' '+r.texts[i]+' -> '+s.text);n++}}
      return n}""", half)
    print(n, "choices acted out, every ending matches its answer key")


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
        if PART in ("", "model1", "model2"):
            model_test(new_page, cards, {"model1": (False,), "model2": (True,)}.get(PART, (False, True)))
        if PART in ("", "day", "night"):
            cards_test(new_page, cards, {"day": [False], "night": [True]}.get(PART, [False, True]))
        if PART not in ("day", "night", "model1", "model2"):
            scenes_test(new_page, {"scenes1": 0, "scenes2": 1}.get(PART))
        b.close()
    col.close()
    assert not errs, errs
