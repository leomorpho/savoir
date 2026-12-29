// The one prototype in 3D: walking down a long valley. The shape of the ground is the lesson.
import {WebGLRenderer, Scene, PerspectiveCamera, PlaneGeometry, Mesh, MeshLambertMaterial, MeshBasicMaterial, BackSide, DirectionalLight, AmbientLight, SphereGeometry, BufferGeometry, Line, LineBasicMaterial, Vector3, ConeGeometry, DoubleSide} from 'three';
import {height, walk, arrived, valley as V} from './rules.js';
import {play, smooth, button} from './kit.js';

const W = 4, D = 1.75, up = (x, z) => height(x, z) * .85;
export const valley = {
 id: 'valley', name: 'The valley', kind: 'Turn it in 3D', use: 'Learn',
 q: 'Each step starts in the steepest downhill direction. Turn the valley, pick a step size, and get it to the flag in 14 steps.',
 why: 'A steep slope sends the ball across the valley. A long step can land higher on the opposite wall. The steep walls limit how large a step can be, and that makes the gentle direction slow.',
 about: {
  Goal: 'See why a correct direction still needs a careful step size.',
  Before: 'Text only (gradient-paths): "overshoot where curvature is steep".',
  Adds: 'From above you see the zigzag. From the side you see the ball climb out of the valley. Neither view shows both.',
  Medium: '3D, because the reason is the shape: steep one way, gentle the other. Turning it is what explains it.',
  Checked: 'By the real sum behind gradient descent. Too small ends short, too large climbs out.',
  Cost: 'Needs three.js, about 0.5 MB, which the cards already carry. Loaded for this one only and freed when you leave.',
 },
 mount(host, api) {
  const box = document.createElement('div');
  box.className = 'three';
  host.append(box);
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  let r;
  try { r = new WebGLRenderer({antialias: true, alpha: true}); } catch { box.textContent = 'This one needs 3D graphics, which are off here.'; return {check: () => ({ok: false, say: ''}), close() {}}; }
  r.setPixelRatio(Math.min(2, devicePixelRatio));
  box.append(r.domElement);
  r.domElement.setAttribute('aria-label', 'A long valley with a ball at one end and a flag at the bottom');
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1.32, .1, 60), trash = [];
  const own = (g, m) => { trash.push(g, m); return [g, m]; };
  scene.add(new AmbientLight(0xffffff, 2)); const sun = new DirectionalLight(0xffffff, 1.7); sun.position.set(-4, 7, 3); scene.add(sun);
  const ground = new PlaneGeometry(W * 2, D * 2, 80, 40).rotateX(-Math.PI / 2), p = ground.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, up(p.getX(i), p.getZ(i)));
  ground.computeVertexNormals();
  scene.add(new Mesh(...own(ground, new MeshLambertMaterial({color: css('--land'), side: DoubleSide}))));
  const ink = css('--edge'), line = (pts, color, opacity = 1) => { const l = new Line(...own(new BufferGeometry().setFromPoints(pts), new LineBasicMaterial({color, transparent: opacity < 1, opacity}))); scene.add(l); return l; };
  for (const h of [.02, .12, .32, .62, 1.0, 1.5]) {        // rings of equal height, so that steepness can be read from above
   let run = [];
   const flush = () => { if (run.length > 1) line(run, ink, .38); run = []; };
   for (let a = 0; a <= 180; a++) { const t = a / 90 * Math.PI, k = Math.sqrt(h / .85 / .055), x = k * Math.cos(t), z = k * Math.sin(t) / Math.sqrt(V.az); Math.abs(x) <= W && Math.abs(z) <= D ? run.push(new Vector3(x, h + .012, z)) : flush(); }
   flush();
  }
  const edge = (n, f) => line(Array.from({length: n + 1}, (_, i) => { const [x, z] = f(i / n * 2 - 1); return new Vector3(x, up(x, z), z); }), ink);
  for (const k of [-1, 1]) { edge(60, t => [t * W, k * D]); edge(60, t => [k * W, t * D]); }
  const ballG = new SphereGeometry(.15, 24, 16), ball = new Mesh(...own(ballG, new MeshLambertMaterial({color: css('--blue')}))), rim = new Mesh(...own(new SphereGeometry(.18, 24, 16), new MeshBasicMaterial({color: ink, side: BackSide})));
  ball.add(rim); scene.add(ball);
  line([new Vector3(0, 0, 0), new Vector3(0, .85, 0)], ink);
  const flag = new Mesh(...own(new ConeGeometry(.17, .42, 3).rotateZ(-Math.PI / 2), new MeshBasicMaterial({color: css('--green'), side: DoubleSide}))); flag.position.set(.21, .7, 0); scene.add(flag);
  const arrow = new Mesh(...own(new ConeGeometry(.1, .28, 12), new MeshBasicMaterial({color: css('--blue')}))); scene.add(arrow);
  let trail = null, yaw = .55, tilt = .72, rate = .05, turn = 0;
  const draw = () => { const R = 11.4; cam.position.set(Math.sin(yaw) * Math.cos(tilt) * R, Math.sin(tilt) * R + .3, Math.cos(yaw) * Math.cos(tilt) * R); cam.lookAt(0, .35, 0); r.render(scene, cam); };
  const place = (x, z, hop = 0) => { ball.position.set(x, up(x, z) + .15 + hop, z); };
  const size = () => { const w = box.clientWidth; r.setSize(w, w / 1.32); draw(); };
  const seen = new ResizeObserver(size);
  const clear = () => { if (trail) { scene.remove(trail); trail.geometry.dispose(); trail.material.dispose(); trail = null; } };
  function start() {
   turn++; clear();
   const [x, z] = V.start, d = new Vector3(-V.ax * x, 0, -V.az * z).normalize(), a = d.clone().multiplyScalar(.42).add(new Vector3(x, 0, z));
   place(x, z);
   arrow.visible = true; arrow.position.set(a.x, up(a.x, a.z) + .16, a.z); arrow.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(d.x, (up(a.x, a.z) - up(x, z)) / .42, d.z).normalize());
   draw();
  }
  let down = null;
  const c = r.domElement;
  c.style.touchAction = 'none';
  c.onpointerdown = e => { down = [e.clientX, e.clientY]; c.setPointerCapture(e.pointerId); };
  c.onpointermove = e => { if (!down) return; yaw -= (e.clientX - down[0]) * .01; tilt = Math.min(1.5, Math.max(.12, tilt + (e.clientY - down[1]) * .008)); down = [e.clientX, e.clientY]; draw(); };
  c.onpointerup = c.onpointercancel = () => { down = null; };
  const views = document.createElement('div');
  views.className = 'views';
  box.append(views);
  const look = (y, t) => { const a = yaw, b = tilt; play(350, q => { q = smooth(q); yaw = a + (y - a) * q; tilt = b + (t - b) * q; draw(); }, () => c.isConnected); };
  button(views, 'Above', () => look(0, 1.5)); button(views, 'Side', () => look(1.4, .16));
  const lab = document.createElement('label');
  lab.className = 'slide';
  lab.innerHTML = '<span>small steps</span><input type="range" min="0.02" max="0.3" step="0.01" value="0.05" aria-label="Step size"><span>large steps</span>';
  host.append(lab);
  lab.querySelector('input').oninput = e => { rate = +e.target.value; api.changed(); start(); };
  start(); seen.observe(box); api.ready(true);
  return {
   async check() {
    start(); arrow.visible = false;
    const me = turn, path = walk(rate), end = arrived(rate), pts = [new Vector3(path[0][0], up(...path[0]) + .05, path[0][1])];
    for (let i = 1; i < path.length; i++) {
     const [a, b] = path[i - 1], [x, z] = path[i];
     await play(130, q => place(a + (x - a) * q, b + (z - b) * q, Math.sin(q * Math.PI) * .12) || draw(), () => me === turn);
     if (me !== turn) return null;
     for (let k = 1; k <= 8; k++) { const u = a + (x - a) * k / 8, w = b + (z - b) * k / 8; pts.push(new Vector3(u, up(u, w) + .05, w)); }
     clear(); trail = new Line(new BufferGeometry().setFromPoints(pts), new LineBasicMaterial({color: css('--blue')})); scene.add(trail); draw();
     if (Math.abs(z) > D) break;
    }
    return {ok: end === 'there', say: {there: 'It reaches the flag', short: 'Too small: it ends short', out: 'Too large: it climbs out', shaking: 'Too large: it jumps from wall to wall'}[end], again: end !== 'there', adjust: end !== 'there'};
   },
   close() { turn++; seen.disconnect(); clear(); trash.forEach(x => x.dispose()); r.dispose(); r.forceContextLoss(); },
  };
 },
};
