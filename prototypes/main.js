// The page around the prototypes: one at a time, question first, reveal after Check, then a verdict from the person testing it.
import {flat} from './flat.js';

const $ = id => document.getElementById(id), KEY = 'savoir-verdicts';
const load = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
const list = [...flat.slice(0, 3), {id: 'valley', name: 'The valley', get: async () => { if (!window.Valley) await load('valley.js'); return window.Valley.valley; }}, ...flat.slice(3)];
const VERDICTS = [['clicked', 'It clicked'], ['knew', 'Too easy'], ['confusing', 'Confusing'], ['pointless', 'Text was enough']];
let saved = {}, live = null, turn = 0;
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch {} };

list.forEach((x, i) => {
 const b = document.createElement('button');
 b.textContent = x.name.replace('The ', '');
 b.onclick = () => { location.hash = x.id; };
 b.dataset.id = x.id;
 $('tabs').append(b);
});

async function open(id, variant = 0) {
 const me = ++turn, item = list.find(x => x.id === id) || list[0];
 if (live && live.close) live.close();
 live = null;
 for (const b of $('tabs').children) b.setAttribute('aria-current', b.dataset.id === item.id);
 $('go').disabled = true;
 $('after').hidden = $('notes').hidden = true;
 $('stage').replaceChildren();
 $('out').textContent = '';
 $('out').className = '';
 let x;
 try { x = item.get ? await item.get() : item; }
 catch {
  if (me === turn) $('q').textContent = 'Could not load the valley. Keep valley.js beside this page and reload.';
  return;
 }
 if (me !== turn) return;
 $('kind').textContent = `${x.kind} · ${x.use}`;
 $('q').textContent = x.q;
 $('why').textContent = x.why;
 $('about').innerHTML = Object.entries(x.about).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
 $('notes').open = false;
 $('stage').className = 'p-' + x.id;
 const go = $('go');
 let phase = 'try';
 go.textContent = 'Check';
 $('reset').onclick = () => open(x.id, variant);
 live = x.mount($('stage'), {variant, changed() {
  $('out').textContent = ''; $('out').className = '';
  $('why').hidden = true;
  if (phase === 'again') { phase = 'try'; go.textContent = 'Check'; }
 }, ready: ok => { if (me === turn && phase === 'try') go.disabled = !ok; }});
 const tried = saved[x.id] || (saved[x.id] = {});
 go.onclick = async () => {
  if (phase === 'again') return open(x.id, variant + 1);
  phase = 'busy'; go.disabled = true; $('out').className = ''; $('out').textContent = '';
  const r = await live.check();
  if (me !== turn) return;
  phase = 'try';
  if (!r) { go.disabled = false; return; }   // changed while it was running
  if (tried.first === undefined) { tried.first = r.ok; keep(); }
  $('out').textContent = (r.ok ? '✓ ' : '✕ ') + r.say;
  $('out').className = r.ok ? 'good' : 'bad';
  $('notes').hidden = false;
  $('after').hidden = false;
  $('why').hidden = !!r.again && !r.ok;   // a build or a setting can be tried again before the reason shows
  const stay = r.adjust;               // here the setting is simply moved again
  if (!stay) { phase = 'again'; go.textContent = 'Try again'; }
  go.disabled = false;
 };
 verdicts(x.id);
}
function verdicts(id) {
 $('verdicts').replaceChildren(...VERDICTS.map(([v, t]) => {
  const b = document.createElement('button');
  b.textContent = t;
  b.setAttribute('aria-pressed', saved[id]?.verdict === v);
  b.onclick = () => { saved[id].verdict = v; keep(); verdicts(id); };
  return b;
 }));
 $('note').value = saved[id]?.note || '';
 $('note').oninput = e => { saved[id].note = e.target.value; keep(); };
 for (const b of $('tabs').children) b.classList.toggle('done', !!saved[b.dataset.id]?.verdict);
}
$('copy').onclick = async () => {
 const t = list.map(x => { const s = saved[x.id] || {}; return `${x.id}: ${s.verdict || 'no verdict'}${s.first === undefined ? '' : s.first ? ', first try right' : ', first try wrong'}${s.note ? ' — ' + s.note : ''}`; }).join('\n');
 try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copied'; } catch { $('dump').hidden = false; $('dump').value = t; $('dump').select(); }
 setTimeout(() => { $('copy').textContent = 'Copy all verdicts'; }, 1500);
};
$('dark').onclick = () => { document.documentElement.classList.toggle('dark'); open(location.hash.slice(1)); };
if (matchMedia('(prefers-color-scheme:dark)').matches) document.documentElement.classList.add('dark');
addEventListener('hashchange', () => open(location.hash.slice(1)));
open(location.hash.slice(1));
