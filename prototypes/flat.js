// Five flat prototypes. Each: q the question, mount(host, api) the drawing, why the reason, about its notes.
// api.ready(bool) unlocks Check. mount returns {check(), optional close()}. check answers {ok, say} once the reveal has played.
import {el, set, text, board, person, drag, keys, play, smooth, button} from './kit.js';
import {crowd, flagged, rising, swap, squares, distances, gap, wait, steps, migrate, safe} from './rules.js';

const pickers = (host, list, fn) => {
 const row = document.createElement('div');
 row.className = 'picks';
 host.append(row);
 const all = list.map((t, i) => button(row, t, () => { all.forEach((b, j) => b.setAttribute('aria-pressed', i === j)); fn(i); }));
 all.forEach(b => b.setAttribute('aria-pressed', false));
 return all;
};

const alarm = {
 id: 'alarm', name: 'The alarm', kind: 'Still picture', use: 'Recall',
 q: 'A shop scanner never misses a thief. It flags about 1 in 20 honest visitors. Just 1 in 200 visitors steals. If it beeps, is the visitor a thief?',
 why: 'Honest visitors are so many that a few wrong beeps outnumber the one right beep. How rare the thing is matters as much as how good the scanner is.',
 about: {
  Goal: 'See why a good detector still gives mostly false alarms when the event is rare.',
  Before: 'Text only (rare-positive-alerts). The words "low false-positive rate" are exactly what misleads.',
  Adds: 'You see the honest crowd the false alarms come from.',
  Medium: 'A still picture. Nothing changes over time, so nothing should move.',
  Checked: 'You commit first. The picture would give the answer away, so it comes after.',
  Cost: 'About 420 small shapes, no movement, no library.',
 },
 mount(host, api) {
  const pic = document.createElement('div');
  let pick = null;
  const b = pickers(host, ['Almost surely', 'About half', 'Probably not'], i => { pick = i; api.ready(true); });
  host.append(pic);
  return {check() {
   b.forEach((x, i) => { x.disabled = true; x.classList.toggle('right', i === 2); x.classList.toggle('wrong', i === pick && i !== 2); });
   const s = board(pic, 360, 262, 'Two hundred visitors: one thief and ten honest people make the scanner beep');
   for (let i = 0; i < crowd.n; i++) {
    const thief = i === 87, flag = thief || flagged.includes(i);
    s.append(person(14 + i % 25 * 13.8, 24 + (i / 25 | 0) * 20, 4.4, thief ? 'thief' : flag ? 'flag' : 'faint'));
   }
   s.append(el('path', {d: 'M180 176v14m-6-6 6 7 6-7', class: 'line'}), text('everyone it beeps at', 180, 206, {class: 'small'}));
   for (let i = 0; i < 11; i++) s.append(person(50 + i * 26, 236, 8, i ? 'flag' : 'thief'));
   s.append(text('thief', 50, 254, {class: 'small thiefword'}), text('honest visitors', 206, 254, {class: 'small'}));
   return {ok: pick === 2, say: '1 thief, 10 honest people'};
  }};
 },
};

const door = {
 id: 'swap', name: 'The swap', kind: 'Step by step', use: 'Learn',
 q: 'Two programs check a file, then read it. In between, someone moves the name tag. Step through, then tap the program that reads the secret.',
 why: 'A name is looked up again each time it is used. An open file stays the same file, wherever the name goes afterwards.',
 about: {
  Goal: 'See that a check protects only the thing that was checked, not its name.',
  Before: 'Text only (file-capabilities). The dangerous moment is a gap in time, which a sentence hides.',
  Adds: 'Two programs live through the same moment side by side. You can go back and look again.',
  Medium: 'Flat and stepped: the order of events is the lesson. No depth is needed.',
  Checked: 'The steps stop before the ending. You choose, then the ending plays.',
  Cost: 'One small drawing. Frames are drawn only during a step.',
 },
 mount(host, api) {
  const s = board(host, 360, 270, 'Two programs, one name tag and two files'), FX = {public: 100, secret: 260};
  let at = 0, pos = FX.public, held = 0, pick = null, over = false;
  const file = (k, y) => el('g', {class: 'file ' + k, transform: `translate(${FX[k]} ${y})`}, el('path', {d: 'M-24-28h34l14 14v42h-48z'}), el('path', {d: 'M10-28v14h14', fill: 'none'}),
   k === 'secret' ? el('path', {d: 'M-9 0h18v14h-18zM-5 0v-5a5 5 0 0 1 10 0v5', class: 'lock'}) : el('path', {d: 'M-13-6h22M-13 4h26M-13 14h20', class: 'line thin'}));
  const tag = el('g', {class: 'tag'}, el('path', {d: 'M-36-12h72v24h-72z'}), text('report', 0, 5), el('path', {d: 'M0 12v16m-6-6 6 7 6-7', class: 'line'}));
  const ropeA = el('path', {class: 'rope'}), ropeB = el('path', {class: 'rope'});
  const prog = (x, t, i) => {
   const g = el('g', {class: 'prog', transform: `translate(${x} 224)`, tabindex: -1, role: 'button', 'aria-label': t}, el('rect', {x: -72, y: -22, width: 144, height: 46, rx: 11}), text(t, 0, 7));
   const choose = () => { if (at === 2 && !over) { pick = i; progs.forEach((p, j) => p.classList.toggle('on', i === j)); api.ready(true); } };
   g.onclick = choose;
   g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } };
   return g;
  };
  const progs = [prog(92, 'Uses the name', 0), prog(268, 'Keeps it open', 1)], note = text('', 180, 17, {class: 'note'});
  s.append(ropeA, ropeB, file('public', 116), file('secret', 116), tag, ...progs, note);
  const say = ['The name tag points to a public file', 'Both check: public, fine', 'The tag moves. Who reads the secret?', 'Both read'];
  const rope = (x0, x1, q) => q ? `M${x0} 200L${x0 + (x1 - x0) * q} ${200 + (150 - 200) * q}` : '';
  const paint = () => {
   set(tag, {transform: `translate(${pos} 54)`});
   note.textContent = say[at];
   progs.forEach(p => { p.classList.toggle('ask', at === 2 && !over); set(p, {tabindex: at === 2 && !over ? 0 : -1}); });
   dots.forEach((d, i) => d.classList.toggle('on', i <= at));
   back.disabled = at === 0 || over;
   next.disabled = at >= 2;
  };
  let turn = 0;
  async function go(to) {
   const me = ++turn, from = pos, end = FX[swap[to].name], h = held, h1 = swap[to].byHandle ? 1 : 0, look = to === 1 && at === 0;
   at = to;
   progs.forEach(p => p.classList.remove('on'));
   pick = null; api.ready(false);
   paint();
   await play(520, q => {
    q = smooth(q); pos = from + (end - from) * q; held = h + (h1 - h) * q;
    set(tag, {transform: `translate(${pos} ${54 - Math.sin(q * Math.PI) * (from === end ? 0 : 12)})`});
    set(ropeB, {d: rope(268, FX.public, held)});
    set(ropeA, {d: look ? rope(92, FX.public, Math.sin(q * Math.PI)) : ''});
   }, () => s.isConnected && me === turn);
  }
  const bar = document.createElement('div');
  bar.className = 'steps';
  host.append(bar);
  const back = button(bar, '‹', () => go(at - 1)), mid = document.createElement('span');
  bar.append(mid);
  const dots = swap.map(() => { const i = document.createElement('i'); mid.append(i); return i; });
  const next = button(bar, '›', () => go(at + 1));
  back.setAttribute('aria-label', 'Step back'); next.setAttribute('aria-label', 'Next step');
  paint();
  return {async check() {
   turn++; over = true; at = 3; paint();
   await play(600, q => { set(ropeA, {d: rope(92, FX.secret, smooth(q)), class: 'rope bad'}); ropeB.classList.add('good'); });
   progs[0].classList.add('leak'); progs[1].classList.add('safe');
   return {ok: pick === 0, say: 'The name now leads to the secret'};
  }};
 },
};

const outlier = {
 id: 'pull', name: 'The pull', kind: 'Drag and see', use: 'Learn',
 q: 'Both lines follow the dots. Drag one dot until the lines part. Then say which line counts each miss squared.',
 why: 'Squared, a miss twice as long costs four times as much. So one far dot drags the whole line, while the other line stays with the crowd.',
 about: {
  Goal: 'Feel how the choice of loss decides which mistakes a model tries to fix.',
  Before: 'Text only (loss-is-a-choice): "squared error heavily punishes large errors".',
  Adds: 'You pull a dot and feel one line follow. After Check the squares are drawn: each area measures one squared error.',
  Medium: 'Flat and live. Two numbers and a line fit on a page. Depth would add nothing.',
  Checked: 'Both fits are worked out exactly while you drag. Check opens once the lines have clearly parted.',
  Cost: 'Redraws only while you drag.',
 },
 mount(host, api) {
  const s = board(host, 360, 270, 'Nine dots and two lines fitted to them'), X = x => 20 + x * 32, Y = y => 250 - y * 28;
  const p = [[1, 2.2], [2, 2.5], [3, 3.6], [4, 3.7], [5, 4.6], [6, 5.0], [7, 5.4], [8, 6.3], [9, 6.6]], start = p.map(q => [...q]);
  const boxes = el('g', {class: 'squares'}), A = el('path', {class: 'fit a'}), B = el('path', {class: 'fit b'}), la = text('A', 0, 0, {class: 'a'}), lb = text('B', 0, 0, {class: 'b'});
  s.append(el('path', {d: 'M20 16V250H346', class: 'axis'}), boxes, A, B, la, lb);
  let parted = false, over = false, pick = null, cur = 8;
  const dots = p.map((q, i) => {
   const g = el('g', {class: 'dot'}, el('circle', {r: 22, class: 'hit'}), el('circle', {r: 8}));
   keys(g, `Dot ${i + 1}`, (dx, dy) => { cur = i; move(q[0] + dx * .4, q[1] + dy * .4); });
   g.addEventListener('pointerdown', () => { cur = i; });
   s.append(g);
   return g;
  });
  const flip = api.variant % 2, answer = 1 - flip;
  if (flip) {
   la.textContent = 'B'; lb.textContent = 'A';
   set(A, {class: 'fit b'}); set(B, {class: 'fit a'});
   set(la, {class: 'b'}); set(lb, {class: 'a'});
   p.forEach((q,i) => { q[1] = start[i][1] = 8.6 - q[1]; });
  }
  const row = pickers(host, ['Line A', 'Line B'], i => { pick = i; api.ready(parted); });
  row.forEach(b => { b.disabled = true; });
  const line = ([m, b]) => `M${X(0)} ${Y(b)}L${X(10)} ${Y(m * 10 + b)}`;
  function paint() {
   const a = distances(p), b = squares(p);
   dots.forEach((g, i) => { set(g, {transform: `translate(${X(p[i][0])} ${Y(p[i][1])})`, 'aria-valuenow': p[i][1].toFixed(1)}); g.classList.toggle('out', Math.hypot(p[i][0] - start[i][0], p[i][1] - start[i][1]) > .3); });
   set(A, {d: line(a)}); set(B, {d: line(b)});
   const ya = Y(a[0] * 10 + a[1]), yb = Y(b[0] * 10 + b[1]), mid = Math.abs(ya - yb) < 18 ? (18 - Math.abs(ya - yb)) / 2 : 0, up = ya <= yb ? -1 : 1;
   set(la, {x: X(10) + 10, y: ya + 5 + up * mid}); set(lb, {x: X(10) + 10, y: yb + 5 - up * mid});
   parted = gap(p) > 1.3;
   row.forEach(x => { x.disabled = over || !parted; });
   api.ready(parted && pick !== null);
   boxes.replaceChildren(...(over ? p.map(([x, y]) => { const e = b[0] * x + b[1] - y, w = Math.abs(e) * 28; return el('rect', {x: x > 5 ? X(x) - w : X(x), y: Math.min(Y(y), Y(y + e)), width: w, height: w}); }) : []));
  }
  // Only one dot is out of place at a time: the point is what a single one can do.
  function move(x, y) {
   if (over) return;
   p.forEach((q, i) => { if (i !== cur) [q[0], q[1]] = start[i]; });
   p[cur][0] = Math.min(9.8, Math.max(.3, x)); p[cur][1] = Math.min(8.3, Math.max(.2, y));
   paint();
  }
  dots.forEach(g => drag(s, (x, y) => move((x - 20) / 32, (250 - y) / 28), g));
  paint();
  return {check() { over = true; paint(); row[answer].classList.add('right'); if (pick !== answer) row[pick].classList.add('wrong'); return {ok: pick === answer, say: lb.textContent + ' minimizes the total area of the squares'}; }};
 },
};

const curve = {
 id: 'curve', name: 'The queue', kind: 'Draw, then see', use: 'Recall',
 q: 'One worker. Random arrivals and service times (M/M/1). At half load, average time including the queue has doubled. Draw the rest.',
 why: 'Gaps between jobs are what let a queue drain. Near full load there are almost none left, so each unlucky bunch stays and the next one lands on top.',
 about: {
  Goal: 'Know that waiting does not grow in step with load: it explodes near the end.',
  Before: 'Existing queue cards let you set a load and run it. You see one result at a time, never the shape.',
  Adds: 'Your own curve stays beside the real one. The distance between them is your wrong belief, drawn.',
  Medium: 'A flat graph, because the shape is the answer.',
  Checked: 'Against the standard result for one worker with random arrivals. You are close if you see the end shoot up.',
  Cost: 'One short movement at the reveal.',
 },
 mount(host, api) {
  const s = board(host, 360, 270, 'Graph: how long a job takes, by how busy the worker is'), X = b => 34 + b * 320, Y = t => 236 - (t - 0) * 20.5, at = [.6, .7, .8, .9], v = at.map(() => null);
  const path = f => 'M' + f.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'), known = Array.from({length: 26}, (_, i) => i / 50);
  const mine = el('path', {class: 'mine'}), truth = el('path', {class: 'truth'}), area = el('rect', {x: X(.5), y: 12, width: X(.96) - X(.5), height: 224, class: 'draw'});
  const hint = el('g', {class: 'hint'}, text('draw here', X(.72), 120), el('path', {d: `M${X(.6)} 140h${X(.84) - X(.6)}m-7-6 7 6-7 6`, class: 'line'}));
  s.append(area, el('path', {d: 'M34 12V236H350', class: 'axis'}), ...[2, 5, 10].flatMap(t => [el('path', {d: `M34 ${Y(t)}H350`, class: 'grid'}), text(t + '×', 17, Y(t) + 4, {class: 'small'})]),
   text('idle', 40, 254, {class: 'small'}), text('half busy', X(.5), 254, {class: 'small'}), text('90%', X(.9), 254, {class: 'small'}), el('path', {d: path(known.map(b => [X(b), Y(wait(b))])), class: 'known'}), hint, mine, truth);
  let over = false;
  const dots = at.map((b, i) => {
   const g = el('g', {class: 'dot small'}, el('circle', {r: 6}));
   keys(g, `Your guess at ${b * 100}% busy`, (_, d) => { if (!over && d) put(i, (v[i] ?? 2) + d * .5); });
   g.addEventListener('focus', () => { if (v[i] === null) put(i, 2); });
   s.append(g);
   return g;
  });
  function put(i, t) {
   v[i] = Math.min(10.8, Math.max(.3, t));
   for (let j = 0; j < i; j++) if (v[j] === null) v[j] = 2 + (v[i] - 2) * (j + 1) / (i + 1);   // a fast finger skips places
   paint();
  }
  function paint() {
   hint.style.display = v.some(x => x !== null) ? 'none' : '';
   dots.forEach((g, i) => { set(g, {transform: `translate(${X(at[i])} ${Y(v[i] ?? 2)})`, 'aria-valuenow': v[i] === null ? '' : v[i].toFixed(1)}); g.style.opacity = v[i] === null ? 0 : 1; });
   const f = [[X(.5), Y(2)], ...at.flatMap((b, i) => v[i] === null ? [] : [[X(b), Y(v[i])]])];
   set(mine, {d: f.length > 1 ? path(f) : ''});
   api.ready(v.every(x => x !== null));
  }
  drag(s, (x, y) => { if (over) return; const b = (x - 34) / 320; put(at.reduce((m, a, i) => Math.abs(a - b) < Math.abs(at[m] - b) ? i : m, 0), (236 - y) / 20.5); });
  dots.forEach(d => { d.style.pointerEvents = 'none'; });
  paint();
  return {async check() {
   over = true;
   await play(1500, q => { const n = Math.max(2, Math.ceil(41 * q)); set(truth, {d: path(Array.from({length: n}, (_, i) => { const b = .5 + i / 100; return [X(b), Y(wait(b))]; }))}); });
   const ok = rising(v);
   return {ok, say: ok ? 'You saw it coming' : v[3] < 7 ? 'The end is far steeper' : 'Check where the curve bends upward'};
  }};
 },
};

const rename = {
 id: 'rename', name: 'The rename', kind: 'Build it', use: 'Apply',
 q: 'Rename a field while people keep using it. Tap the steps in an order that never breaks anything.',
 why: 'Overlap first, remove last. At every moment, whatever is being read must be there and must be complete.',
 about: {
  Goal: 'Put a change without downtime together yourself, and see which moment is unsafe.',
  Before: 'Text only (api-evolution). People know the words "expand, then remove" and still copy the rows too early.',
  Adds: 'Your order is run. It stops at the first moment that would have hurt somebody, and the hole is visible in the table.',
  Medium: 'A flat table with two columns. The gap in a column is the bug.',
  Checked: 'By running your order, not by comparing it with a key. 720 orders exist and one survives, so tapping at random does not work.',
  Cost: 'Small. The rules run without the drawing, and the test tries all 720.',
 },
 mount(host, api) {
  const s = board(host, 360, 190, 'A table with an old and a new column'), order = [], ids = ['read', 'copy', 'drop', 'add', 'stop', 'both'];
  const view = el('g'), H = 17;
  s.append(view);
  const first = {hasOld: true, hasNew: false, toOld: true, toNew: false, reads: 'old', rows: [{old: true}, {old: true}, {old: true}]};
  function table(st, bad = '') {
   const cx = {old: 142, new: 218}, out = [];
   for (const k of ['old', 'new']) {
    const has = k === 'old' ? st.hasOld : st.hasNew;
    out.push(el('rect', {x: cx[k] - 33, y: 26, width: 66, height: 158, rx: 9, class: has ? 'col' : 'col gone'}), text(k, cx[k], 19, {class: has ? '' : 'faintword'}));
    if (has) st.rows.forEach((r, i) => out.push(el('rect', {x: cx[k] - 26, y: 32 + i * H, width: 52, height: H - 4, rx: 4, class: r[k] ? 'cell' : 'cell hole' + (bad && st.reads === k ? ' bad' : '')})));
   }
   const arrow = (x0, x1, y, c) => el('path', {d: `M${x0} ${y}H${x1}m${x1 > x0 ? -7 : 7}-6 ${x1 > x0 ? 7 : -7} 6 ${x1 > x0 ? -7 : 7} 6`, class: 'line ' + c});
   out.push(person(28, 88, 11, 'writer'), text('writes', 28, 108, {class: 'small'}), person(332, 88, 11, 'reader'), text('reads', 332, 108, {class: 'small'}));
   if (st.toOld) out.push(arrow(48, 104, 66, st.hasOld ? '' : 'bad'));
   if (st.toNew) out.push(el('path', {d: 'M48 84H180', class: 'line dash' + (st.hasNew ? '' : ' bad')}), arrow(172, 181, 84, st.hasNew ? '' : 'bad'));
   const from = st.reads === 'new' ? 256 : 180;
   out.push(arrow(from, 312, 74, bad ? 'bad' : ''));
   view.replaceChildren(...out);
  }
  const grid = document.createElement('div');
  grid.className = 'order';
  host.append(grid);
  const b = ids.map(id => button(grid, '', () => {
   const i = order.indexOf(id);
   if (i >= 0) order.splice(i); else order.push(id);   // tapping a chosen step takes it and everything after it back
   paint();
  }));
  function paint(done = -1, broken = -1) {
   ids.forEach((id, k) => { const i = order.indexOf(id); b[k].innerHTML = `<b>${i < 0 ? '' : i + 1}</b>${steps[id].t}`; b[k].className = i < 0 ? '' : i === broken ? 'in wrong' : i <= done ? 'in right' : 'in'; b[k].setAttribute('aria-pressed', i >= 0); });
   if (done < 0 && broken < 0) { table(first); api.ready(order.length === 6); }
  }
  paint();
  return {async check() {
   b.forEach(x => { x.disabled = true; });
   const seen = migrate(order);
   for (const [i, st] of seen.entries()) { table(st, st.error); paint(st.error ? i - 1 : i, st.error ? i : -1); if (st.error) return {ok: false, say: st.error, again: true}; await play(650, () => {}, () => grid.isConnected); if (!grid.isConnected) return null; }
   return {ok: safe(order), say: 'Nobody noticed'};
  }};
 },
};

export const flat = [curve, outlier, rename, door, alarm];
