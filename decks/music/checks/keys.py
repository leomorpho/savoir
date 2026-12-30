"""Press every key of the five keyboard lessons with a finger, over http so that the real samples play.
Each must sound its own pitch, once, and at once. Build the deck first."""
import statistics
import sys

from anim import OUT, folder, serve

HOLD = 60        # ms a finger stays down
SOON = 40        # ms from the finger to the start of the note, before what the device itself adds
LEAD = 27        # ms of silence at the start of every piano sample
# Few frames: without a graphics chip, drawing takes most of the time.
WATCH = """(()=>{window.struck=[];window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),150);addEventListener('pointerdown',()=>{window.down=performance.now()},true);
const own=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(when=0,skip=0,...x){
 const m=/_([A-G]s?)(\\d)\\.mp3$/.exec(this.buffer._src||'');
 if(m)struck.push([12*(+m[2]+1)+['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B'].indexOf(m[1])+Math.round(12*Math.log2(this.playbackRate.value)),
  performance.now()-down+Math.max(0,when-this.context.currentTime)*1000+%d-skip*1000]);
 return own.call(this,when,skip,...x)}})()""" % LEAD


def main(part=0, parts=1):
    from playwright.sync_api import sync_playwright
    from cards.checks import EXE
    site, notes = folder()
    server, late, n = serve(site), [], 0
    with sync_playwright() as w:
        browser = w.chromium.launch(executable_path=EXE)
        page = browser.new_context(viewport={"width": 375, "height": 1900}, has_touch=True).new_page()
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.add_init_script(WATCH)
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        touch = page.context.new_cdp_session(page)

        def press(x, y):
            page.evaluate("struck.length=0")
            touch.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            page.wait_for_timeout(HOLD)
            touch.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
            page.wait_for_function("()=>struck.length>0", timeout=5000)
            page.wait_for_timeout(30)
            return page.evaluate("struck")

        for concept in [c for c, x in notes.items() if "data-lab" in x["Lesson"]][part::parts]:
            page.evaluate("c=>show(c)", concept)
            page.locator(".surface").nth(1).wait_for()
            page.wait_for_timeout(400)
            for i in range(2):
                piano = page.locator(".surface").nth(i)
                low, high = map(int, piano.get_attribute("data-keys").split())
                whites = sum(p % 12 not in (1, 3, 6, 8, 10) for p in range(low, high + 1))
                b, white = piano.bounding_box(), 0
                for pitch in range(low, high + 1):
                    sharp = pitch % 12 in (1, 3, 6, 8, 10)
                    got = press(b["x"] + b["width"] * (white + (0 if sharp else .5)) / whites, b["y"] + b["height"] * (.3 if sharp else .8))
                    white += not sharp
                    assert [p for p, _ in got] == [pitch], (concept, "keyboard", i + 1, "key", pitch, "played", got)
                    if n:   # the first tap of all also starts the audio
                        late.append(got[0][1])
                    n += 1
                    if pitch == low + 6:
                        page.screenshot(path=str(OUT / f"keys-{concept}-{i + 1}.png"))
        browser.close()
    server.shutdown()
    print(f"{n} keys pressed, each plays its own note; {statistics.median(late):.0f} ms after the finger, at worst {max(late):.0f}")
    if errors or statistics.median(late) > SOON:
        sys.exit("\n".join(errors) or "too slow")


if __name__ == "__main__":
    main()
