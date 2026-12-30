"""Plays the hands-on cards of a deck in a browser with real taps. A deck's checks/cards.py calls model_cards_test."""
import json
import subprocess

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
 for(const e of h.querySelectorAll('.lever,.settings>*,.transport input,.stepping button'))status.push([e.getAttribute('aria-label')||e.innerText||e.tagName,e.getBoundingClientRect()]);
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
# Timeline controls must remain usable and keep their labels separate from each other.
TIMELINE = r"""h=>{const bad=[],labels=[...h.querySelectorAll('.settings>*')],controls=[...h.querySelectorAll('.settings select,.settings button,.transport input,.stepping button')];
 for(const [i,e] of labels.entries()){const r=e.getBoundingClientRect();if(r.width<80||r.height<40)bad.push(['small setting label',i,r.width,r.height]);
  for(const q of labels.slice(i+1)){const b=q.getBoundingClientRect();if(Math.min(r.right,b.right)-Math.max(r.left,b.left)>2&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>2)bad.push(['overlapping setting labels',i])}}
 for(const [i,e] of controls.entries()){const r=e.getBoundingClientRect(),tag=e.tagName;
  if(getComputedStyle(e).display==='none'||r.width<(tag==='SELECT'?80:tag==='INPUT'?100:44)||r.height<44)bad.push(['small or hidden timeline control',tag,r.width,r.height]);
  if(r.left<0||r.right>innerWidth)bad.push(['timeline control outside screen',tag,r.left,r.right]);
  if(tag==='SELECT'){const pen=document.createElement('canvas').getContext('2d'),css=getComputedStyle(e);pen.font=css.font;   // the words must end before the arrow
   for(const o of e.options)if(pen.measureText(o.text).width>e.clientWidth-parseFloat(css.paddingLeft)-30)bad.push(['menu text under the arrow',o.text])}
  if(tag!=='INPUT'&&e.scrollWidth>e.clientWidth+1)bad.push(['clipped control text',e.innerText]);
  for(const q of controls.slice(i+1)){const b=q.getBoundingClientRect();if(Math.min(r.right,b.right)-Math.max(r.left,b.left)>2&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>2)bad.push(['overlapping timeline controls',tag,q.tagName])}}
 return bad}"""
# Step to the end and back with the two step buttons. The scene and the slider must stay where they are at every caption.
STEPS = r"""h=>{const bad=[],q=s=>h.querySelector(s),[back,,next]=h.querySelectorAll('.stepping button'),seek=q('.transport input'),out=q('.labout'),
 at=()=>[q('.labstage'),seek].map(e=>Math.round(e.getBoundingClientRect().top-h.getBoundingClientRect().top)).join(),look=()=>{
  if(at()!==place)bad.push([seek.value,'moved',place,at(),out.innerText]);
  if(out.getBoundingClientRect().bottom>q('.labstage').getBoundingClientRect().top+1)bad.push([seek.value,'caption not above the scene'])};
 seek.value=0;seek.dispatchEvent(new Event('input',{bubbles:true}));const place=at();
 if(!back.disabled)bad.push(['back works at the start']);
 for(let n=1;n<=+seek.max;n++){next.click();if(+seek.value!==n)bad.push(['next went to',seek.value,'not',n]);look()}
 if(!next.disabled)bad.push(['next works at the end']);
 for(let n=+seek.max-1;n>=0;n--){back.click();if(+seek.value!==n)bad.push(['back went to',seek.value,'not',n]);look()}
 return bad}"""
# Every setting, whichever control it has: first() goes to its first value, next() to the one after, or returns false.
SETTINGS = """const fire=(e,n)=>{e.selectedIndex=n;e.dispatchEvent(new Event('change',{bubbles:true}))},
 first=b=>{const e=b.querySelector('select'),k=b.querySelectorAll('button');if(e)fire(e,0);else if(b.matches('.switch'))k[0].click();else while(!k[0].disabled)k[0].click()},
 next=b=>{const e=b.querySelector('select'),k=b.querySelectorAll('button');
  if(e){if(e.selectedIndex===e.options.length-1)return false;fire(e,e.selectedIndex+1);return true}
  if(b.matches('.switch')){if(k[1].getAttribute('aria-pressed')==='true')return false;k[1].click();return true}
  if(k[1].disabled)return false;k[1].click();return true};"""
# Tap settings at random until the round is solved, or until something was changed and it is not.
WALK = "([lab,want])=>{" + SETTINGS + """const s=window.__mcatState,i=JSON.parse(document.querySelector('#mcat-items').textContent).find(x=>x.id===s.id),t=window[lab].task(i.model,i.task,s.seed),boxes=[...document.querySelectorAll('.labslot .settings>*')];
 if(boxes.length){let tries=0;function choose(k){if(k===boxes.length)return !!s.cfg&&t.solved(s.cfg)===want?++tries:-1;
  first(boxes[k]);do{const got=choose(k+1);if(got>0)return got}while(next(boxes[k]));return -1}
  return choose(0)}
 for(let n=0;n<4000;n++){if(n&&window.__mcatState.cfg&&t.solved(window.__mcatState.cfg)===want)return n;
  const b=[...document.querySelectorAll('.labslot .labhit')];if(!b.length)return -1;b[Math.floor(Math.random()*b.length)].click()}return -1}"""
NEXT = "id=>{localStorage.removeItem('mcat:log');window.__mcatLog=null;window.__mcatState=null;window.__mcatForce=id}"
ENDED = "e=>e.querySelector('.labout .good,.labout .bad')&&!e.querySelector('.labout .dim')"


# Lose the drawing memory, as a phone does with an app in the background. The picture must come back by itself.
LOSE = "()=>{const c=document.querySelector('.lab:not(.still) canvas');window.__lost=c;c.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()}"
DRAWN = """()=>{const c=document.querySelector('.lab:not(.still) canvas');if(!c||c===window.__lost)return false;
 const d=document.createElement('canvas');d.width=d.height=60;const x=d.getContext('2d');x.drawImage(c,0,0,60,60);return x.getImageData(0,0,60,60).data.some((v,i)=>i%4===3&&v>0)}"""
# What the back says about each wrong setup.
REASONS = """async([lab,model,list])=>{const slot=document.createElement('div'),bad=[],seen=new Set();
 for(const x of list){if(x.miss)continue;const end=await window[lab].outcome(slot,model,x.s,x.c),why=!end?'no result':end.ok?'the result sounds right: '+end.text:end.text.length<40?'too short: '+end.text:'';
  if(why&&!seen.has(x.task+why)){seen.add(x.task+why);bad.push([x.task,why,JSON.stringify(x.c),x.goal?'a goal fails':'no goal fails'])}}
 return bad}"""


def reasons_test(p, build, concept, model):
    """Every wrong setup gets a reason of its own. When the run itself ends well, model.js needs a text in miss."""
    out = subprocess.run(["node", "cards/wrong.js", str(build.dir), concept], capture_output=True, text=True, check=True).stdout
    bad = p.evaluate(REASONS, [build.lab, model, json.loads(out)])
    (build.out / f"{concept}-reasons.json").write_text(json.dumps(bad, indent=1, ensure_ascii=False))
    assert not bad, (concept, "wrong setups without a reason", len(bad), bad[:3])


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
            if h.locator(".settings>*").count():
                timeline = h.evaluate(TIMELINE)
                if timeline:
                    shot("timeline-clash")
                assert not timeline, (concept, where, "timeline controls overlap or are too small", timeline)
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
        go = box.locator(".labgo")
        if go.get_attribute("aria-label") != "Pause":   # "Your setup" already started it
            go.tap()
        p.wait_for_function(ENDED, arg=box.element_handle(), timeout=25000)
        fits(where)

    def timeline_steps(box, where):
        """The caption stands above the scene, and going step by step never moves the scene or the slider."""
        moved = box.evaluate(STEPS)
        if moved:
            shot("steps-move")
        assert not moved, (concept, where, "stepping moves the picture, or a caption is too long", moved)

    def timeline_cycle(box, where):
        if not box.locator(".timeline .transport").count():
            return
        timeline_steps(box, where)
        go = box.locator(".timeline .labgo")
        seek = box.locator(".timeline .transport input[type=range]")
        assert go.count() == 1 and seek.count() == 1, (concept, where, "timeline transport is incomplete")
        # Pause as soon as the first step is drawn. At test speed a run can end before a tap or a poll from here arrives.
        p.evaluate("""()=>{const h=document.querySelector('.timeline:not(.still)'),b=h.querySelector('.labgo'),r=h.querySelector('.transport input'),
 o=new MutationObserver(()=>{if(+r.value<1||b.getAttribute('aria-label')!=='Pause')return;o.disconnect();b.click()});
 o.observe(h.querySelector('.transport span'),{childList:true,characterData:true,subtree:true})}""")
        go.tap()
        p.wait_for_function("()=>document.querySelector('.timeline:not(.still) .labgo')?.getAttribute('aria-label')==='Resume'")
        seek.evaluate("e=>{e.value='0';e.dispatchEvent(new Event('input',{bubbles:true}))}")
        assert seek.input_value() == "0", (concept, where, "timeline seek did not rewind")
        go.tap()
        p.wait_for_function(ENDED, arg=box.element_handle(), timeout=25000)
        fits(where + " timeline resumed")

    def timeline_settings(box, where):
        if box.locator(".still").count():   # wake it first: the live controls replace the ones of a still
            box.locator(".still .labstage").evaluate("e=>e.click()")
        for i, setting in enumerate(box.locator(".settings>*").all()):
            setting.evaluate("b=>{" + SETTINGS + "if(!next(b))first(b)}")
            fits(f"{where}, timeline setting {i + 1}")

    p.evaluate(SHOW, q)
    p.locator(".intro .labfig canvas").wait_for()
    figs = p.locator(".intro .labfig")
    fits("lesson")
    shot("lesson")
    for i in range(figs.count()):
        levers(figs.nth(i), f"lesson model {i + 1}")
        timeline_settings(figs.nth(i), f"lesson model {i + 1}")
        timeline_cycle(figs.nth(i), f"lesson model {i + 1}")
        play(figs.nth(i), f"lesson model {i + 1}")
    shot("lesson-played")
    for i in range(figs.count()):   # every setting can be touched, also in the middle of a run
        for k in range(figs.nth(i).locator(".labhit").count()):
            figs.nth(i).locator(".labgo").tap()
            figs.nth(i).locator(".labhit").nth(k).evaluate("b=>b.click()")
            fits(f"lesson model {i + 1}, setting {k + 1}")
        play(figs.nth(i), f"lesson model {i + 1} again")
    p.evaluate(LOSE)
    p.wait_for_function(DRAWN)
    fits("lesson after the picture was lost")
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
                    if slot.locator(".timeline .transport").count():
                        timeline_steps(slot, where)
                    play(slot, where + " front played")
                    if mode == "wrong":
                        assert not slot.locator(".labout .good").count(), (where, "a wrong setup ends in green", slot.locator(".labout").inner_text())
            p.evaluate(SHOW, a)
            assert p.evaluate("window.__mcatState.id") == x["id"], where
            if "task" in x:
                want = {"right": "Correct", "wrong": "Incorrect", "untouched": "Not answered"}[mode]
                assert p.locator(".verdict").inner_text() == want, (where, p.locator(".verdict").inner_text())
            if "task" in x or "lab" in x:
                p.wait_for_function(ENDED, arg=slot.element_handle(), timeout=25000)
                if mode == "wrong":
                    assert len(p.locator(".verdict-box .labwhy").first.inner_text()) > 30, (where, "no reason why it is wrong")
                fits(where + " back")
                shot(x["id"] + "-back" + ("-wrong" if mode == "wrong" else ""))
            if mode == "wrong" and p.locator(".labbtns").get_by_text("Your setup").count():
                p.locator(".labbtns").get_by_text("Your setup").tap()
                play(slot, where + " your setup")
            n += 1
    task = next((x for x in data["exercises"] if "task" in x), None)
    if task:
        p.evaluate(NEXT, task["id"])
        p.evaluate(SHOW, q)
        p.evaluate(LOSE)   # and the next card on a lost picture
        p.evaluate(SHOW, q)
        p.wait_for_function(DRAWN)
        reasons_test(p, build, concept, task.get("model", concept))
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
