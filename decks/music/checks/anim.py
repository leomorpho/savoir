"""Play the sounding animations of the built deck in a browser: those in lessons, and the ones that show a listening
exercise again on its back. Build the deck first.

python decks/music/checks/anim.py                    check every lesson, and one exercise or more of every ear card
python decks/music/checks/anim.py <concept> ...      check these, and save build/music/anim/<concept>.png to look at
python decks/music/checks/anim.py --serve            try them by hand on http://localhost:8790, or the port given"""
import functools
import http.server
import json
import os
import re
import sys
import threading
from pathlib import Path

ALL = 6     # exercises to look at when an ear card is named
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
OUT = ROOT / "build/music"
PAGE = """<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Music animations</title><style>@@CSS@@
#pick{display:block;margin:10px auto;font-size:16px;max-width:92vw}</style><body class=card>@@PICK@@<div id=qa></div><script>
const NOTES=@@NOTES@@,FRONT=@@FRONT@@,BACK=@@BACK@@;
function show(id,back){const n=NOTES[id];let h=(back?BACK:FRONT).replace(/\\{\\{#(\\w+)\\}\\}([\\s\\S]*?)\\{\\{\\/\\1\\}\\}/g,(m,f,x)=>n[f]?x:'').replace(/\\{\\{(\\w+)\\}\\}/g,(m,f)=>n[f]||'');
 const q=document.querySelector('#qa');q.innerHTML=h;return [...q.querySelectorAll('script:not([type])')].reduce((p,o)=>p.then(()=>new Promise(r=>{const s=document.createElement('script');if(o.src){s.src=o.getAttribute('src');s.onload=s.onerror=r}else s.textContent=o.textContent;o.replaceWith(s);if(!o.src)r()})),Promise.resolve())}
</script>"""
# Words that cover each other or leave the picture, in a drawing that is standing still.
CLASH = r"""svg=>{const V=svg.getBoundingClientRect(),bad=[],shown=e=>{for(let n=e;n!==svg;n=n.parentNode)if(+(n.getAttribute('opacity')??1)===0)return false;return true};
 const T=[...svg.querySelectorAll('text')].filter(e=>e.textContent.trim()&&shown(e)).map(e=>[e.textContent,e.getBoundingClientRect(),+e.getAttribute('font-size')]);
 T.forEach(([t,a,size],i)=>{if(a.left<V.left-1||a.right>V.right+1||a.top<V.top-1||a.bottom>V.bottom+1)bad.push('outside: '+t);if(size<11.5)bad.push('too small: '+t);
  T.slice(i+1).forEach(([u,b])=>{const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(t!==u&&w>2&&h>3)bad.push(t+' over '+u)})});return [...new Set(bad)]}"""


def folder():
    """A folder that behaves like Anki's: the script and the media side by side."""
    data = json.loads((OUT / "update.json").read_text())
    site = OUT / "anim"
    site.mkdir(exist_ok=True)
    for f in [OUT / data["media"], *(OUT / "media").iterdir()]:
        link = site / f.name
        try:
            link.symlink_to(f)
        except FileExistsError:   # from before, or from a part that runs beside this one
            pass
    js = lambda x: json.dumps(x, ensure_ascii=False).replace("</", "<\\/")
    notes = {n["Concept"]: n for n in data["notes"] if re.search("data-(anim|lab)", n["Lesson"]) or n["Concept"].startswith("ear-")}
    pick = '<select id=pick onchange="show(this.value)">' + "".join(f"<option value={c}>{n['Title']}" for c, n in notes.items() if re.search("data-(anim|lab)", n["Lesson"])) + "</select>"
    html = PAGE.replace("@@CSS@@", data["css"]).replace("@@PICK@@", pick).replace("@@NOTES@@", js(notes)).replace("@@FRONT@@", js(data["front"])).replace("@@BACK@@", js(data["back"]))
    page = site / f"{os.getpid()}.html"
    page.write_text(html + "<script>show(document.querySelector('#pick').value)</script>")
    page.replace(site / "index.html")
    return site, notes


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def serve(site, port=0):
    server = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=site))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def check(page, concept, sheet):
    page.evaluate("c=>show(c)", concept)
    figures = page.locator(".animfig .anim")
    figures.first.wait_for()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (concept, "too wide")
    n = 0
    for f in range(figures.count()):
        fig = figures.nth(f)
        views = max(1, fig.locator(".animlever button").count())
        for i in range(views):
            where = f"{concept}, animation {f + 1}, option {i + 1}"
            # a tap on the lever plays at once; without a lever the play button does
            (fig.locator(".animlever button").nth(i) if views > 1 else fig.locator(".labgo")).tap()
            page.wait_for_function("()=>window.__mcatAU.nodes.length>0", timeout=30000)
            page.wait_for_function("h=>+h.querySelector('input').value>.05", arg=fig.element_handle(), timeout=30000)
            fig.locator(".labgo").tap()
            assert fig.locator(".labgo").get_attribute("aria-label") == "Resume" or fig.locator(".labgo").get_attribute("aria-label") == "Play", where
            for part in (0, .4, .75, 1):
                fig.locator("input").evaluate("(e,x)=>{e.value=e.max*x;e.dispatchEvent(new Event('input',{bubbles:true}))}", part)
                bad = fig.locator("svg").first.evaluate(CLASH) if fig.locator(".animview svg").count() else []
                assert not bad, (where, f"at {part:.0%}", bad)
                if sheet is not None and part in (0, .4, 1):
                    sheet.append((f"{fig.locator('.animlever button').nth(i).inner_text() if views > 1 else ''} {part:.0%}", fig.screenshot()))
            assert "NaN" not in fig.locator(".animview").inner_html() and "undefined" not in fig.inner_text(), where
            n += 1
    return n


def exercises(concept, many):
    """Exercises of an ear card, with the option to answer with: right and wrong in turn. One of every sort of sound, or up to ALL."""
    path = ROOT / "decks/music/concepts" / concept / "exercises.json"
    items = [e for e in json.loads(path.read_text())["exercises"] if e.get("audio")] if concept.startswith("ear-") else []
    if many:
        chosen = items[::max(1, -(-len(items) // ALL))]
    else:
        # a recording is named after its practice set: _music_e18_fz_03.mp3
        sort = lambda e: e["audio"][:-7] if isinstance(e["audio"], str) else ""
        chosen = list({sort(e): e for e in reversed(items)}.values())
    for i, e in enumerate(chosen):
        yield e, (e["answer"] + i % 2) % len(e["options"]) if e["type"] == "mcq" else None


def check_back(page, concept, item, pick, unclear, sheet):
    from cards.play import NEXT
    where = item["id"]
    page.evaluate(NEXT, item["id"])
    page.evaluate("c=>show(c)", concept)
    page.locator(".intro, .showans").first.wait_for()
    if page.locator(".intro").count():
        page.get_by_text("Start exercise").first.tap()
    page.locator(".showans").wait_for()
    assert not page.locator(".revealslot, .anim").count(), (where, "shows something before the answer")
    if pick is not None:
        page.locator(".opt").nth(page.evaluate("a=>window.__mcatState.order.indexOf(a)", pick)).evaluate("e=>e.click()")
    assert not page.locator(".revealslot, .anim").count(), (where, "shows something before the card is turned")
    page.evaluate("c=>show(c,true)", concept)
    if isinstance(item["audio"], str) and re.search(unclear, item["audio"]):
        page.wait_for_timeout(500)
        assert not page.locator(".revealslot .anim").count(), (where, "is on the list of unclear recordings")
        return 0
    fig = page.locator(".revealslot .anim")
    fig.wait_for(timeout=8000)
    assert fig.locator(".labgo").get_attribute("aria-label") == "Play" and fig.locator("input").input_value() == "0", (where, "plays by itself")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), (where, "too wide")
    levers = fig.locator(".animlever button")
    for i in range(max(1, levers.count())):
        at = f"{where}, option {i + 1}"
        (levers.nth(i) if levers.count() else fig.locator(".labgo")).tap()
        page.wait_for_function("()=>window.__mcatAU.nodes.length>0", timeout=30000)
        page.wait_for_function("h=>+h.querySelector('input').value>.05", arg=fig.element_handle(), timeout=30000)
        fig.locator(".labgo").tap()
        for part in (0, .55, 1):
            fig.locator("input").evaluate("(e,x)=>{e.value=e.max*x;e.dispatchEvent(new Event('input',{bubbles:true}))}", part)
            bad = fig.locator("svg").first.evaluate(CLASH)
            assert not bad, (at, f"at {part:.0%}", bad)
            if sheet is not None and part == .55:
                sheet.append((f"{where}{' · wrong answer' if pick not in (None, item.get('answer')) else ''}", fig.screenshot()))
        drawing = re.sub('data:image[^"]+', "", fig.locator(".animview").inner_html())   # a picture in letters can spell anything
        assert "NaN" not in drawing and "undefined" not in fig.inner_text(), at
    return max(1, levers.count())


def contact(browser, concept, shots, night):
    import base64
    page = browser.new_page(viewport={"width": 1100, "height": 800})
    cells = "".join(f'<figure><figcaption>{t}</figcaption><img src="data:image/png;base64,{base64.b64encode(b).decode()}"></figure>' for t, b in shots)
    page.set_content(f'<style>body{{margin:8px;font:14px sans-serif;display:grid;grid-template-columns:repeat(3,1fr);gap:10px;background:{"#222;color:#eee" if night else "#ddd"}}}figure{{margin:0}}img{{width:100%}}</style>{cells}')
    page.screenshot(path=str(OUT / "anim" / f"{concept}{'-night' if night else ''}.png"), full_page=True)
    page.close()


def main(only, part=0, parts=1):
    """All of `only`, or every card. With parts, only each parts-th job, so that several can run side by side."""
    from playwright.sync_api import sync_playwright
    from cards.checks import EXE
    site, notes = folder()
    lessons = [c for c in only or notes if "data-anim" in notes[c]["Lesson"]]
    backs = [(c, *x) for c in only or notes for x in exercises(c, bool(only))]
    lessons, backs = lessons[part::parts], backs[part::parts]
    unclear = re.search(r"UNCLEAR=/(.+)/;", (ROOT / "decks/music/anim/print.js").read_text())[1]
    server, errors, n, drawn = serve(site), [], 0, 0
    with sync_playwright() as w:
        browser = w.chromium.launch(executable_path=EXE, args=["--autoplay-policy=no-user-gesture-required"])
        for night in ((False, True) if only else (False,)):
            page = browser.new_context(viewport={"width": 375, "height": 667}, has_touch=True, device_scale_factor=2 if only else 1).new_page()
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(f"http://127.0.0.1:{server.server_port}/")
            if night:
                page.evaluate("document.body.classList.add('nightMode','night_mode');document.documentElement.classList.add('night-mode')")
            sheets = {c: [] for c in only}
            for concept in lessons:
                try:
                    n += check(page, concept, sheets.get(concept))
                except Exception as e:
                    errors.append(f"{concept}: {str(e)[:700]}")
            page.set_viewport_size({"width": 375, "height": 2400})   # the whole back at once: out of sight an animation stops, and pictures of it can be empty
            for concept, item, pick in backs:
                try:
                    drawn += check_back(page, concept, item, pick, unclear, sheets.get(concept)) > 0
                except Exception as e:
                    errors.append(f"{item['id']}: {str(e)[:700]}")
            for concept, sheet in sheets.items():
                if sheet:
                    contact(browser, concept, sheet, night)
        browser.close()
    server.shutdown()
    if errors:
        sys.exit("\n".join(errors[:20]))
    print(len(lessons), "animated lessons,", n, "views played with sound;", drawn, "exercises drawn on the back of", len({c for c, *_ in backs}), "ear cards")


if __name__ == "__main__":
    if sys.argv[1:2] == ["--serve"]:
        site, _ = folder()
        port = int(sys.argv[2]) if sys.argv[2:] else 8790
        print(f"http://localhost:{port}  (Ctrl-C to stop)")
        http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=site)).serve_forever()
    else:
        main(sys.argv[1:])
