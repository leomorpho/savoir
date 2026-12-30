// Pitch offsets from C4. Each pair of keyboards uses the same C3–C5 axis.
// Strike only on a deliberate tap. Scrubbing or showing the answer stays quiet.
import {C} from '../../cards/stage.js';
import {steps} from '../../cards/steps.js';

let context;
function strike(notes) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  if (!context || context.state === 'closed') context = new Audio();
  context.resume();
  const t = context.currentTime;
  for (const pitch of notes) {
    const wave = context.createOscillator(), gain = context.createGain();
    wave.frequency.value = 440 * 2 ** ((pitch - 9) / 12);
    wave.type = 'triangle';
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(.28 / notes.length, t + .015);
    gain.gain.exponentialRampToValueAtTime(.0001, t + 1);
    wave.connect(gain).connect(context.destination);
    wave.start(t);
    wave.stop(t + 1.01);
  }
}

const black = n => [1, 3, 6, 8, 10].includes((n + 12) % 12);
function keyboard(g, z, notes, title, color) {
  const keys = [];
  let index = 0;
  for (let n = -12; n <= 12; n++) {
    const sharp = black(n);
    const x = (index - 7 - (sharp ? .5 : 0)) * .685;
    const key = g.slab(x, z - (sharp ? .64 : 0), sharp ? .39 : .66,
      sharp ? 1.95 : 3.25, sharp ? C.dark : C.white, sharp ? .5 : .24);
    if (!sharp) index++;
    if (n % 12 === 0) g.label('C' + (4 + n / 12), x, .25, z + 1.18, 'on2');
    if (notes.includes(n)) keys.push([n, key]);
  }
  g.label('▶  ' + title, 0, 0, z - 2.95, 'pill blue');
  const hit = g.button(0, 0, z - 2.95, 7, 1.6, 'Hear ' + title, () => strike(notes));
  hit.el.setAttribute('title', 'Hear ' + title);
  return (animate, shared = []) => {
    keys.forEach(([pitch, key]) => {
      const hue = shared.includes(pitch) ? C.purple : color;
      if (animate) { g.tint(key.m, hue); g.hop(key); }
      else key.m.color.set(hue);
    });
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
    const [name, notes] = ex.reference;
    const first = keyboard(g, -2.6, notes, name, C.cyan);
    first(false);
    const events = [a => { first(a); return ex.watch; }];
    if (selected) {
      const [next, pitches] = selected;
      const caption = label === 'Missing note' ? 'Add ' + next : next;
      const second = keyboard(g, 4.15, pitches, caption, C.blue);
      const shared = notes.filter(p => pitches.includes(p));
      events.push(a => { second(a); return 'Compare the highlighted keys. Tap each blue label to hear its notes.'; });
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
    return steps(s.pick, s.pick === ex.answer, (open ? ex.question + ' ' : '') + 'Tap a blue label to listen.', events, 950);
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
