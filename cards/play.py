"""Plays the hands-on cards of a deck in a browser with real taps. A deck's checks/cards.py calls model_cards_test."""
import json

from cards.checks import SHOW

# The words of a model must not cover each other or leave the screen: [text, text] pairs, or [text] when outside.
CLASH = r"""h=>{const L=[...h.querySelectorAll('.ltag')].filter(e=>e.textContent.trim()&&getComputedStyle(e).display!=='none').map(e=>[e.innerText.replace(/\n/g,' '),e.getBoundingClientRect()]),bad=[];
 L.forEach(([t,a],i)=>{if(a.left<0||a.right>innerWidth)bad.push([t]);
  L.slice(i+1).forEach(([u,b])=>{const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(w>2&&h>2&&w*h>.12*Math.min(a.width*a.height,b.width*b.height))bad.push([t,u])})});return bad}"""
# Labels against the levers and the words of the result. If a run ends lower than the scene before it, export `room` from its model.js.
OUT_CLASH = r"""h=>{const out=h.querySelector('.labout');if(!out)return [];
 const status=[],walker=document.createTreeWalker(out,NodeFilter.SHOW_TEXT);let node;
 while(node=walker.nextNode()){if(!node.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(node);
  for(const rect of range.getClientRects())status.push([node.textContent.trim(),rect])}
 for(const e of h.querySelectorAll('.lever'))status.push(['lever '+e.getAttribute('aria-label'),e.getBoundingClientRect()]);
 const bad=[];
 for(const e of h.querySelectorAll('.ltag')){if(!e.textContent.trim()||getComputedStyle(e).display==='none')continue;
  const a=e.getBoundingClientRect();for(const [text,b] of status){
   const w=Math.min(a.right,b.right)-Math.max(a.left,b.left),height=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
   if(w>2&&height>2)bad.push([e.innerText.replace(/\n/g,' '),text])}}
 return bad}"""
# A word on the board or on a lever must not be cut in two, or be wider than its lever.
CUT = r"""h=>{const bad=[];for(const e of h.querySelectorAll('.ltag,.lever')){if(getComputedStyle(e).display==='none'||(e.matches('.lever')&&e.scrollWidth>e.clientWidth+1&&bad.push(e.innerText)))continue;
 const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode())for(const m of n.textContent.matchAll(/[\p{L}\p{N}]+/gu)){const r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);
  if(new Set([...r.getClientRects()].map(x=>Math.round(x.top))).size>1)bad.push(m[0])}}return bad}"""
# Visible choice groups must keep one selected, labelled, usable option at every setting.
CHOICES = r"""h=>{const bad=[],groups=h.matches('.ctl')?[h]:[...h.querySelectorAll('.ctl')];for(const g of groups){
 const label=g.getAttribute('aria-label'),opts=[...g.querySelectorAll('[data-k]')],on=opts.filter(o=>o.classList.contains('on'));
 if(!label)bad.push(['missing group label']);
 if(g.querySelectorAll('.ctname .labico').length!==1)bad.push([label,'missing group icon']);
 if(opts.length<2||on.length!==1)bad.push([label,'expected one selected option',opts.length,on.length]);
 for(const o of opts){const r=o.getBoundingClientRect(),p=g.getBoundingClientRect(),pressed=o.getAttribute('aria-pressed');
  if(getComputedStyle(o).display==='none'||r.width===0||r.height===0)bad.push([label,'hidden option',o.innerText]);
  if(o.tagName==='BUTTON'&&pressed!==(o.classList.contains('on')?'true':'false'))bad.push([label,'pressed state mismatch',o.innerText]);
  if(o.scrollWidth>o.clientWidth+1||r.left<p.left-1||r.right>p.right+1)bad.push([label,'clipped option',o.innerText]);
  const w=document.createTreeWalker(o,NodeFilter.SHOW_TEXT);let n;
  while(n=w.nextNode()){if(!n.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(n);
   for(const b of range.getClientRects())if(b.left<r.left-1||b.right>r.right+1||b.top<r.top-1||b.bottom>r.bottom+1)bad.push([label,'text outside option',n.textContent.trim()])}
 }}return bad}"""
# Tap settings at random until the round is solved, or until something was changed and it is not.
WALK = """([lab,want])=>{const s=window.__mcatState,i=JSON.parse(document.querySelector('#mcat-items').textContent).find(x=>x.id===s.id),t=window[lab].task(i.model,i.task,s.seed);
 for(let n=0;n<4000;n++){if(n&&window.__mcatState.cfg&&t.solved(window.__mcatState.cfg)===want)return n;
  const b=[...document.querySelectorAll('.labslot .labhit')];if(!b.length)return -1;b[Math.floor(Math.random()*b.length)].click()}return -1}"""
NEXT = "id=>{localStorage.removeItem('mcat:log');window.__mcatLog=null;window.__mcatState=null;window.__mcatForce=id}"
ENDED = "e=>e.querySelector('.labout .good,.labout .bad')&&!e.querySelector('.labout .dim')"


def model_card_test(p, build, concept, q, a, tag):
    """The lesson, then every exercise answered right, wrong and not at all."""
    data = json.loads((build.dir / "concepts" / concept / "exercises.json").read_text())

    def shot(name):
        p.screenshot(path=str(build.out / f"{concept}-{name}-{tag}.png"), full_page=True)

    def fits(where):
        text = p.locator("#qa").inner_text()
        assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"), (concept, where, "too wide")
        assert "undefined" not in text and "NaN" not in text, (concept, where, "undefined or NaN")
        for h in p.locator(".lab:not(.still)").all():
            bad = h.evaluate(CLASH)
            if bad:
                shot("clash")
            assert not bad, (concept, where, "labels cover each other or leave the screen", bad)
            cut = h.evaluate(CUT)
            if cut:
                shot("cut-word")
            assert not cut, (concept, where, "words cut in two", cut)
            choices = h.evaluate(CHOICES)
            if choices:
                shot("choice-clash")
            assert not choices, (concept, where, "visible choices are not selected, labelled, or fully visible", choices)
            status_overlap = h.evaluate(OUT_CLASH)
            if status_overlap:
                shot("status-clash")
            assert not status_overlap, (concept, where, "labels cover a lever or the result", status_overlap)

    def levers(box, where):
        for b in box.locator(".lever").all():
            assert b.locator("svg").count() == 1, (concept, where, "a lever without an icon: add it to icons in deck.js", b.inner_text())
            assert b.locator(".lvdots .on").count() == 1, (concept, where, "no present value", b.inner_text())
    def play(box, where):
        """Press the one button and wait for the end: a finished run always shows a green or a red result."""
        box.locator(".labgo").tap()
        p.wait_for_function(ENDED, arg=box.element_handle(), timeout=25000)
        fits(where)

    p.evaluate(SHOW, q)
    p.locator(".intro .labfig canvas").wait_for()
    figs = p.locator(".intro .labfig")
    fits("lesson")
    shot("lesson")
    for i in range(figs.count()):
        levers(figs.nth(i), f"lesson model {i + 1}")
        play(figs.nth(i), f"lesson model {i + 1}")
    shot("lesson-played")
    for i in range(figs.count()):   # every setting can be touched, also in the middle of a run
        for k in range(figs.nth(i).locator(".labhit").count()):
            figs.nth(i).locator(".labgo").tap()
            figs.nth(i).locator(".labhit").nth(k).evaluate("b=>b.click()")
            fits(f"lesson model {i + 1}, setting {k + 1}")
        play(figs.nth(i), f"lesson model {i + 1} again")
    p.get_by_text("Start exercise").last.tap()
    # Start swaps the lesson on the next tick. Wait before replacing the page.
    p.locator(".showans").wait_for()
    n = 0
    for x in data["exercises"]:
        for mode in (("right", "wrong", "untouched", "right") if "task" in x else ("plain",)):
            where = f"{x['id']} {mode}"
            p.evaluate(NEXT, x["id"])
            p.evaluate(SHOW, q)
            if p.locator(".intro").count():   # the lesson comes back until the card was answered once
                p.get_by_text("Start exercise").last.tap()
            p.locator(".showans").wait_for()
            assert p.evaluate("window.__mcatState.id") == x["id"], (where, p.evaluate("window.__mcatState.id"))
            slot = p.locator(".labslot")
            if "task" in x:
                fits(where + " front")
                if mode == "untouched":
                    shot(x["id"] + "-front")
                if mode != "untouched":
                    assert p.evaluate(WALK, [build.lab, mode == "right"]) >= 0, (where, "cannot be reached by tapping")
                    fits(where + " set")
                    play(slot, where + " front played")
            p.evaluate(SHOW, a)
            assert p.evaluate("window.__mcatState.id") == x["id"], where
            if "task" in x:
                want = {"right": "Correct", "wrong": "Not quite", "untouched": "Not answered"}[mode]
                assert p.locator(".verdict").inner_text() == want, (where, p.locator(".verdict").inner_text())
            if "task" in x or "lab" in x:
                p.wait_for_function(ENDED, arg=slot.element_handle(), timeout=25000)
                fits(where + " back")
                shot(x["id"] + "-back" + ("-wrong" if mode == "wrong" else ""))
            if mode == "wrong" and p.get_by_text("Your setup").count():
                p.get_by_text("Your setup").tap()
                play(slot, where + " your setup")
            n += 1
    return n


def model_cards_test(build, new_page, cards, themes, part=0, parts=1, only=None):
    """part and parts split the cards so that check.sh can run them side by side; only names a single concept."""
    hands_on = [c for c in build.concepts if json.loads((build.dir / "concepts" / c / "exercises.json").read_text()).get("format", "").startswith("interactive/")]
    mine, n, bad = [only] if only else hands_on[part::parts], 0, []
    for night in themes:
        for concept, q, a in cards:
            if concept in mine:
                p = new_page(375, 667, 40)
                if night:
                    p.evaluate("document.body.classList.add('nightMode','night_mode');document.documentElement.classList.add('night-mode')")
                p.set_default_timeout(8000)
                try:
                    n += model_card_test(p, build, concept, q, a, "night" if night else "day")
                except Exception as e:   # go on, so that one run shows every card that needs work
                    p.screenshot(path=str(build.out / f"{concept}-FAILED.png"), full_page=True)
                    bad.append(f"{concept}: {str(e)[:300]}")
                p.close()
    assert not bad, "\n" + "\n".join(bad)
    print(len(mine), "hands-on cards,", n, "reviews by real taps")
