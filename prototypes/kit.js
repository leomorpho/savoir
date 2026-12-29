// What the flat drawings share: SVG nodes, dragging, and movement that stops by itself.
const NS = 'http://www.w3.org/2000/svg';
export const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

export function el(name, attrs = {}, ...kids) {
 const e = document.createElementNS(NS, name);
 set(e, attrs);
 e.append(...kids);
 return e;
}
export function set(e, attrs) { for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }
export const text = (t, x, y, a = {}) => el('text', {x, y, 'text-anchor': 'middle', ...a}, t);
export const board = (host, w, h, label) => { const s = el('svg', {viewBox: `0 0 ${w} ${h}`, role: 'group', 'aria-label': label}); host.append(s); return s; };

// A little person, drawn from its feet.
export const person = (x, y, r = 6, cls = '') => el('g', {class: 'person ' + cls, transform: `translate(${x} ${y})`},
 el('path', {d: `M${-r} 0v${-r * .7}a${r} ${r} 0 0 1 ${2 * r} 0v${r * .7}z`}), el('circle', {cx: 0, cy: -r * 2.15, r: r * .78}));

// fn(x, y) in the drawing's own units while a finger or mouse is down.
export function drag(svg, fn, from = svg) {
 const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); fn(p.x, p.y); };
 let on = false;
 from.style.touchAction = 'none';
 from.addEventListener('pointerdown', e => { on = true; from.setPointerCapture(e.pointerId); at(e); });
 from.addEventListener('pointermove', e => on && at(e));
 for (const n of ['pointerup', 'pointercancel']) from.addEventListener(n, () => { on = false; });
}
// Arrow keys do what dragging does.
export function keys(node, label, fn) {
 set(node, {tabindex: 0, role: 'slider', 'aria-label': label});
 node.addEventListener('keydown', e => {
  const d = {ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0]}[e.key];
  if (d) { e.preventDefault(); fn(...d); }
 });
}
// Plays f(0..1). It asks for frames only while it runs, and ends early once `alive()` is false.
export const play = (ms, f, alive = () => true) => new Promise(done => {
 if (calm()) { f(1); return done(); }
 const t0 = performance.now(), step = t => {
  if (!alive()) return done();
  const q = Math.min(1, Math.max(0, (t - t0) / ms));
  f(q);
  q < 1 ? requestAnimationFrame(step) : done();
 };
 requestAnimationFrame(step);
});
export const smooth = q => q * q * (3 - 2 * q);
export function button(host, label, fn, cls = '') {
 const b = document.createElement('button');
 b.className = cls;
 b.textContent = label;
 b.onclick = fn;
 host.append(b);
 return b;
}
