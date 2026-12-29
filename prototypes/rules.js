// What is true in each prototype, without any drawing. rules.test.js checks it.

// Rare events: of `n` people `real` are thieves. The scanner catches them all and wrongly flags `wrong` of the others.
export const crowd = {n: 200, real: 1, wrong: 10};
export const flagged = Array.from({length: crowd.wrong}, (_, i) => 20 * i + (7 * i + 3) % 20);
export function rising(v) {
 return v.every((y, i) => y >= (i ? v[i-1] : 2)) && v[3] >= 7 && v[3] - v[1] > (v[1] - 2) * 1.5;
}
export const honestAlert = c => c.real / (c.real + c.wrong);

// Check, then open: who holds what at each moment. `name` is where the name points.
export const swap = [
 {name: 'public', byName: null, byHandle: null},
 {name: 'public', byName: null, byHandle: 'public'},
 {name: 'secret', byName: null, byHandle: 'public'},
 {name: 'secret', byName: 'secret', byHandle: 'public'},
];

// Two ways to fit a line. Points are [x, y].
export function squares(p) {
 const n = p.length, mx = p.reduce((a, q) => a + q[0], 0) / n, my = p.reduce((a, q) => a + q[1], 0) / n;
 const m = p.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0) / p.reduce((a, q) => a + (q[0] - mx) ** 2, 0);
 return [m, my - m * mx];
}
// For these distinct x values, at least one minimum absolute-error line passes through two points, so trying each pair finds it.
export function distances(p) {
 let best = [0, 0], low = Infinity;
 for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) {
  if (p[i][0] === p[j][0]) continue;
  const m = (p[i][1] - p[j][1]) / (p[i][0] - p[j][0]), b = p[i][1] - m * p[i][0];
  const t = p.reduce((a, q) => a + Math.abs(q[1] - m * q[0] - b), 0);
  if (t < low - 1e-9) { low = t; best = [m, b]; }
 }
 return best;
}
export const gap = (p, a, b) => Math.max(...[0, 10].map(x => Math.abs(squares(p)[0] * x + squares(p)[1] - distances(p)[0] * x - distances(p)[1])));

// Time in a one-worker system with random arrivals and job sizes, compared with an empty system (M/M/1).
export const wait = busy => 1 / (1 - busy);

// Renaming a field while the system runs. After every step one row is written and all rows are read.
export const steps = {
 add: {t: 'Add the new field', f: s => { s.hasNew = true; }},
 both: {t: 'Write both fields', f: s => { s.toNew = true; }},
 copy: {t: 'Copy old rows over', f: s => { if (!s.hasNew) throw 'There is no new field to copy into.'; s.rows.forEach(r => { r.new = true; }); }},
 read: {t: 'Read the new field', f: s => { s.reads = 'new'; }},
 stop: {t: 'Stop writing the old', f: s => { s.toOld = false; }},
 drop: {t: 'Remove the old field', f: s => { s.hasOld = false; s.rows.forEach(r => { r.old = false; }); }},
};
export function migrate(order) {
 const s = {hasOld: true, hasNew: false, toOld: true, toNew: false, reads: 'old', rows: [{old: true}, {old: true}, {old: true}]}, seen = [];
 for (const id of order) {
  let error = '';
  try {
   steps[id].f(s);
   if (s.toOld && !s.hasOld) throw 'Programs still write the old field. It is gone.';
   if (s.toNew && !s.hasNew) throw 'Programs write a new field that does not exist yet.';
   s.rows.push({old: s.toOld, new: s.toNew});
   if (s.reads === 'new' && !s.hasNew) throw 'Programs read a field that does not exist yet.';
   if (s.reads === 'old' && !s.hasOld) throw 'Programs still read the old field. It is gone.';
   if (s.rows.some(r => !r[s.reads])) throw s.reads === 'new' ? 'Some rows were never copied to the new field.' : 'New rows no longer reach the field that is read.';
  } catch (e) { if (typeof e !== 'string') throw e; error = e; }
  seen.push({id, error, ...s, rows: s.rows.map(r => ({...r}))});
  if (error) break;
 }
 return seen;
}
export const safe = order => order.length === 6 && migrate(order).every(s => !s.error);

// Walking downhill in a long valley: gentle along x, steep across z.
export const valley = {ax: 1, az: 8, start: [-3.4, 1.05], steps: 14, near: .12};
export const height = (x, z, v = valley) => .5 * (v.ax * x * x * .11 + v.az * z * z * .11);
export function walk(rate, v = valley) {
 const path = [v.start];
 for (let i = 0; i < v.steps; i++) { const [x, z] = path.at(-1); path.push([x - rate * v.ax * x, z - rate * v.az * z]); }
 return path;
}
export function arrived(rate, v = valley) {
 const [x, z] = walk(rate, v).at(-1);
 return Math.abs(z) > Math.abs(v.start[1]) ? 'out' : Math.abs(x / v.start[0]) < v.near && Math.abs(z / v.start[1]) < v.near ? 'there' : Math.abs(x / v.start[0]) >= v.near ? 'short' : 'shaking';
}
