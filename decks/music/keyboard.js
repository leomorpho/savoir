// Pitch offsets from C4. Both keyboards of a pair show the same keys.
// Strike only on a deliberate tap. Scrubbing or showing the answer stays quiet.
import {C} from '../../cards/stage.js';
import {steps} from '../../cards/steps.js';
import {awake, strike, warm} from '../../cards/sound.js';

const play = pitches => strike(pitches.map(n => 60 + n));
const black = n => [1, 3, 6, 8, 10].includes((n + 24) % 12);
const WIDE = 11.1, LONG = 5.2, SHORT = 3.1;   // a whole keyboard, a white key, a black key
const FEWEST = 8;   // white keys: enough to see where the groups of black keys lie

// Only the keys a question needs, whatever the choice: fewer keys are wider keys.
function span(chords) {
  const used = chords.flatMap(([, notes]) => notes);
  let low = Math.min(...used), high = Math.max(...used);
  if (black(low)) low--;
  if (black(high)) high++;
  const whites = () => range(low, high).filter(n => !black(n)).length;
  for (let up = true; whites() < FEWEST; up = !up) {
    if (up) high += black(high + 1) ? 2 : 1;
    else low -= black(low - 1) ? 2 : 1;
  }
  return range(low, high);
}
const range = (low, high) => Array.from({length: high - low + 1}, (_, i) => low + i);

function keyboard(g, z, pitches, notes, title, color) {
  const back = z - LONG / 2, keys = new Map();
  const whites = pitches.filter(n => !black(n)).length, step = WIDE / whites;
  let index = 0;
  for (const n of pitches) {
    const sharp = black(n);
    const x = (index - (whites - 1) / 2 - (sharp ? .5 : 0)) * step;
    const key = g.slab(x, sharp ? back + SHORT / 2 - .05 : z, sharp ? step * .6 : step - .025,
      sharp ? SHORT : LONG, sharp ? C.dark : C.white, sharp ? .5 : .24);
    if (!sharp) index++;
    if (n % 12 === 0) g.label('C' + (4 + n / 12), x, .25, z + LONG / 2 - .5, 'on2');
    keys.set(n, {key, x, sharp, rest: sharp ? C.dark : C.white});
  }
  // A black key takes taps a little beyond its edges: it is narrower than a fingertip.
  function under({x, z: depth}) {
    const near = sharp => [...keys].filter(([, k]) => k.sharp === sharp)
      .reduce((a, b) => Math.abs(b[1].x - x) < Math.abs(a[1].x - x) ? b : a);
    const [n, k] = near(true);
    return depth < back + SHORT && Math.abs(k.x - x) < step * .38 ? n : near(false)[0];
  }
  function press(n) {
    const k = keys.get(n);
    play([n]);
    g.tween(320, q => {
      const down = Math.sin(Math.PI * Math.sqrt(q));
      k.key.position.y = -.16 * down;
      k.key.m.color.set(k.rest).lerp(k.key.m.color.clone().set(C.pink), .75 * down);
    });
  }
  // One surface for all keys. A tap without a place, from a keyboard or a screen reader, plays the marked notes.
  // Once the sound is awake a key answers when the finger lands. Only a finished tap may wake it.
  let answered = false;
  const {el} = g.button(0, .24, z, WIDE, LONG * .66, 'Piano keys', e => {
    if (answered) answered = false;
    else if (e.clientX || e.clientY) press(under(g.at(e, .24)));
    else play(notes);
  });
  el.onpointerdown = e => {
    answered = awake();
    if (answered) press(under(g.at(e, .24)));
  };
  el.onpointercancel = () => { answered = false; };
  el.classList.add('surface');
  el.dataset.keys = [pitches[0], pitches.at(-1)].map(n => 60 + n).join(' ');
  const top = back - 1.2;
  g.label('▶  ' + title, 0, 0, top, 'pill blue');
  const hit = g.button(0, 0, top, 7, 1.2, 'Hear ' + title, () => play(notes));
  hit.el.setAttribute('title', 'Hear ' + title);
  warm(pitches.map(n => 60 + n));
  return (animate, shared = []) => {
    for (const pitch of notes) {
      const k = keys.get(pitch);
      k.rest = shared.includes(pitch) ? C.purple : color;
      if (animate) { k.key.position.y = 0; g.tint(k.key.m, k.rest); g.hop(k.key); }
      else k.key.m.color.set(k.rest);
    }
  };
}

// The answer is a choice of pitches. Scene, explanation and grading use the same data.
export function comparison(label, rounds, real) {
  const tasks = {};
  for (const kind of Object.keys(rounds)) {
    tasks[kind] = {
      make: r => ({kind, row: Math.floor(r() * rounds[kind].length), pick: -1}),
      q: s => rounds[kind][s.row].question,
      solved: (s, c) => c.pick === rounds[kind][s.row].answer,
      answer: s => ({pick: rounds[kind][s.row].answer}),
      why: s => rounds[kind][s.row].why,
      real,
    };
  }
  const row = s => rounds[s.kind][s.row];
  function settings(s) {
    return [['pick', label, [[-1, 'Choose'], ...row(s).choices.map(([name], i) => [i, name])]]];
  }
  function timeline(g, s, {open} = {}) {
    const ex = row(s), selected = ex.choices[s.pick];
    const [name, notes] = ex.reference, keys = span([ex.reference, ...ex.choices]);
    const first = keyboard(g, -3, keys, notes, name, C.cyan);
    first(false);
    const events = [a => { first(a); return ex.watch; }];
    if (selected) {
      const [next, pitches] = selected;
      const caption = label === 'Missing note' ? 'Add ' + next : next;
      const second = keyboard(g, 4.4, keys, pitches, caption, C.blue);
      const shared = notes.filter(p => pitches.includes(p));
      events.push(a => { second(a); return 'Compare the highlighted keys. Tap a blue label to hear them together, or any key to play it.'; });
      events.push(a => {
        first(a, shared);
        second(a, shared);
        const held = shared.length === 1 ? 'One shared key.' : shared.length + ' shared keys.';
        const summary = held + (shared.length ? ' Purple marks the overlap.' : '');
        return s.pick === ex.answer ? summary + ' ' + ex.why : 'Try another choice. ' + ex.hint;
      });
    } else {
      events.push(() => 'Choose an option above the keyboard to compare the two sets of notes.');
    }
    return steps(s.pick, s.pick === ex.answer, (open ? ex.question + ' ' : '') + 'Tap a blue label or any key to listen.', events, 950);
  }
  return {
    row, tasks, settings, timeline, button: 'Compare keys',
    figures: {compare: {kind: Object.keys(rounds)[0], row: 0, pick: rounds[Object.keys(rounds)[0]][0].answer}},
  };
}

export function checks(model) {
  const settings = s => model.settings(s)[0][2].slice(1).map(([pick]) => ({pick}));
  const claims = [];
  for (const [kind, task] of Object.entries(model.tasks)) {
    for (let i = 0; i < 20; i++) {
      const s = task.make(() => i / 20);
      const options = settings(s);
      claims.push([kind + ': one valid keyboard', options.filter(c => task.solved(s, c)).length === 1]);
      claims.push([kind + ': notes fit both keyboards', [model.row(s).reference, ...model.row(s).choices].every(
        ([, notes]) => notes.length > 0 && new Set(notes).size === notes.length && notes.every(n => Number.isInteger(n) && Math.abs(n) <= 12))]);
    }
  }
  return {settings, claims};
}
