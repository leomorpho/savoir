"""Import into a throwaway collection, then review the Anki-rendered cards in a browser.
uv run --with genanki --with markdown --with anki==26.9.4 --with playwright==1.65.1 python decks/distributed-systems/checks/cards.py [day|night|model1|model2|play1..play4|play:<concept>|scenes1|scenes2]   (no argument: all; they can run side by side)
day, night:  lesson first, every exercise, picks kept from front to back, no dead ends, screenshots in build/
model1, model2: the hands-on card (light, dark), played with real taps: lesson, right and wrong setups, front to back, both themes
play1 to play4: every hands-on card, played with real taps, light and dark; play:<concept> plays one
scenes1, scenes2: every choice of many rounds acted out; the scene must end the way the answer key says"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
import build as builder  # noqa: E402
from cards.checks import SHOW, run, text_card_test  # noqa: E402
from cards.play import model_cards_test  # noqa: E402

build = builder.Deck("distributed-systems")

# check.sh runs these side by side
PARTS = ("play1", "play2", "play3", "play4", "play5", "play6", "play7", "play8", "model1", "model2", "day", "night", "scenes1", "scenes2")
PART = sys.argv[1] if len(sys.argv) > 1 else ""
DONE = "()=>{const s=window.DistributedSystems.status();return s.of&&s.played===s.of}"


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
                text_card_test(p, build.out, concept, q, a, data, tag)
                n += len(data["exercises"]) + 1
                continue
            if data.get("format", "").startswith("interactive/"):
                continue   # model_test and model_cards_test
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
                scene = item != "fence-requirements"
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
                    want = "Not answered" if right is None else "Correct" if right else "Incorrect"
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

        def put(box, title, value):
            """Set one control: a menu by its words, a stepper by tapping until it shows the value."""
            menu = box.locator(f'.menu:has(span:text-is("{title}")) select')
            if menu.count():
                menu.select_option(label=value)
                return
            switch = box.locator(f'.switch[aria-label="{title}"]')
            if switch.count():
                switch.get_by_text(value, exact=True).tap()
                return
            step = box.locator(f'.stepper[aria-label="{title}"]')
            for _ in range(3):
                now = step.locator("output").inner_text()
                if now == value:
                    return
                step.locator("button").nth(0 if int(now) > int(value) else 1).tap()
            assert step.locator("output").inner_text() == value, (title, value)

        def send():
            p.locator(".labgo").tap()
            p.wait_for_function("()=>/The order (went through|is lost)/.test(document.querySelector('.labout').textContent)", timeout=20000)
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

        def fig(i, title, value):
            put(p.locator(".labfig").nth(i), title, value)

        def go(i):
            f = p.locator(".labfig").nth(i)
            f.locator(".labgo").tap()
            p.wait_for_function("i=>/The order (went through|is lost)/.test(document.querySelectorAll('.labfig')[i].querySelector('.labout').textContent)", arg=i, timeout=20000)
            assert f.locator("canvas").count() == 1 and p.locator("canvas").count() == 1
            return f.locator(".labout").inner_text()

        assert "is lost" in go(0)
        fig(0, "Billing tries", "2")
        assert "went through" in go(0)
        assert "27 database calls" in go(1)
        fig(1, "Layers that retry", "1")
        assert "3 database calls" in go(1)
        assert "charged 2 times" in go(2)
        fig(2, "Who retries?", "Billing")
        out = go(2)
        assert "went through" in out and "charged" not in out
        assert "Charged 1×" in p.locator(".labfig").nth(2).inner_text()
        assert "went through" in p.locator(".labfig").nth(0).inner_text(), "a still keeps what it showed"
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
                p.wait_for_function("()=>/is lost after 27/.test(document.querySelector('.labout').textContent)", timeout=20000)
                put(p.locator(".labslot"), "Layers that retry", "2")   # the back stays touchable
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
                    put(p.locator(".labslot"), "Who retries?", names[want["pick"]] if want else names[(t["s"]["who"] + 1) % 3])
                    assert p.locator(".labout").inner_text() == before, "marking a suspect keeps the evidence"
                elif want:
                    put(p.locator(".labslot"), "Who retries?", names[want["who"]])
                    if "tries" in want:
                        put(p.locator(".labslot"), "Tries", str(want["tries"]))
                    else:
                        put(p.locator(".labslot"), "Database", "Drops one call")
                    out = send()
                    if item == "retry-twice":
                        assert "charged 2 times" in out
                else:
                    put(p.locator(".labslot"), "Who retries?", "Website")
                    send()
                fits()
            if turn < 4:
                shot(item + "-front")
            if turn == 5:
                p.evaluate("window.__mcatState=null")   # AnkiMobile can open the back as a fresh page
            p.evaluate(SHOW, a)
            v = p.locator(".verdict").inner_text()
            assert v == {"right": "Correct", "wrong": "Incorrect", "untouched": "Not answered"}[mode], (item, mode, v)
            p.wait_for_function("()=>/The order (went through|is lost)/.test(document.querySelector('.labout').textContent)", timeout=20000)
            assert p.locator(".labwhy").count() == (2 if mode == "wrong" else 1) and p.locator(".labslot .settings>*").count() in (1, 2)
            assert p.locator(".labbtns").count() == (1 if mode == "wrong" and item != "retry-find" else 0)
            assert p.locator(".why").count() == 1, "one reason, then In practice"
            if item == "retry-fix":
                tick = p.evaluate("getComputedStyle(document.querySelector('.labgoals li'),'::before').content")
                assert tick.strip('"') in ("✓", "✗", "•"), tick
                marks = [p.locator(".labgoals ." + c).count() for c in ("yes", "no")]
                assert marks == [3, 0] if mode == "right" else marks[1] > 0 if mode == "wrong" else marks == [0, 0], (mode, marks)
            if mode == "wrong" and item != "retry-find":
                p.locator(".labbtns").get_by_text("Your setup").tap()
                p.wait_for_function("()=>/The order (went through|is lost)/.test(document.querySelector('.labout').textContent)", timeout=20000)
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
        p.wait_for_function("()=>/is lost after 27/.test(document.querySelectorAll('#mcat-lesson .labfig')[1].textContent)", timeout=20000)
        shot("back-lesson")
        p.locator("#mcat-lesson").get_by_text("Back to answer").tap()
        p.locator(".labslot .labgo").first.tap()
        p.wait_for_function("()=>document.querySelector('.labslot canvas')&&/The order (went through|is lost)/.test(document.querySelector('.labslot .labout').textContent)", timeout=20000)
        # what "Copy lesson" takes along is text only and names every model
        md = p.evaluate("(()=>{const t=document.createElement('template');t.innerHTML=JSON.parse(document.querySelector('#mcat-items').textContent).map(i=>i.see||'').join(' ');return t.innerHTML})()")
        assert "<" not in md and "Website" in md
    print("hands-on card: lesson and 12 reviews by real taps,", "light and dark" if len(themes) == 2 else tag)


def scenes_test(new_page, half):
    p = new_page(375, 667, 40)
    p.add_script_tag(url=build.js)
    n = p.evaluate("""async half=>{const slot=document.createElement('div');document.body.appendChild(slot);let n=0;
      const ids=['fenceBreak','fenceGate'].filter((_,i)=>half===null||i%2===half);
      for(const id of ids)for(let seed=1;seed<=14;seed++){const r=DistributedSystems.ask(id,seed);
       for(let i=0;i<r.answers.length;i++){DistributedSystems.mount(slot,id+seed+i,id,seed,[{a:r.answers[i],lead:''}]);
        const t=performance.now();while(DistributedSystems.status().played<1){if(performance.now()-t>15000)throw Error('stuck '+id+' '+seed+' '+i);await new Promise(f=>setTimeout(f,15))}
        const s=DistributedSystems.status();if(s.good!==(i===r.key))throw Error('scene and key disagree: '+id+' '+seed+' '+r.texts[i]+' -> '+s.text);n++}}
      return n}""", half)
    print(n, "choices acted out, every ending matches its answer key")


def main(new_page, cards):
    if PART.startswith("play"):
        one = PART.partition(":")[2]
        model_cards_test(build, new_page, cards, [False, True], *((0, 1, one) if one else (int(PART[4:]) - 1, 8)))
        return
    if PART in ("", "model1", "model2"):
        model_test(new_page, cards, {"model1": (False,), "model2": (True,)}.get(PART, (False, True)))
    if PART in ("", "day", "night"):
        cards_test(new_page, cards, {"day": [False], "night": [True]}.get(PART, [False, True]))
    if PART not in ("day", "night", "model1", "model2"):
        scenes_test(new_page, {"scenes1": 0, "scenes2": 1}.get(PART))


run(build, main)
