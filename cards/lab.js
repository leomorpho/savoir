// A hands-on model inside a card: the board and its one button. Everything stays touchable at all times.
import * as retry from '../concepts/retry/model.js';
import {rng} from './classic/logic.js';
const models={retry};
export function task(m,t,seed){
 const T=models[m].tasks[t],s=T.make(rng(seed));
 return {s,q:T.q(s),answer:T.answer(s),why:T.why(s),real:T.real,goals:c=>(T.goals||[]).map(g=>({t:g.t,ok:c?g.ok({...s,...c}):null})),solved:c=>!!c&&T.solved(s,{...s,...c})};
}
export const figure=(m,name)=>models[m].figures[name];
const span=(c,t)=>'<span class="'+c+'">'+t+'</span>';
// Build board and controls into host.
export function open(host,g,m,s,opts){
 const box=host.querySelector('.labctl');
 box.innerHTML='<div class="labout" role="status"></div><button class="labgo tappable">Send an order</button>'+(opts.note?'<div class="labnote">'+opts.note+'</div>':'');
 const out=box.querySelector('.labout');
 return models[m].board(g,{out(r){
  if(!r){out.innerHTML=span('dim',s.hidden&&!opts.open?'Send an order and watch the calls':'Tap a service or the database to change it');return}
  out.innerHTML=span(r.calls>3?'many':'','<b>'+r.calls+'</b> database call'+(r.calls===1?'':'s'))
   +(r.charges===null?'':span(r.charges>1?'many':'','Charged <b>'+r.charges+'×</b>'))
   +(r.ok===undefined?'':span(r.ok?'good':'bad',(r.ok?'✓ Order placed':'✗ Order lost')));
 }},s,opts);
}
