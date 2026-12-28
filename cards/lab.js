// A hands-on model inside a card: the board and its one button. Everything stays touchable at all times.
import {models} from '#deck';
import {rng} from './rng.js';
export function task(m,t,seed){
 const T=models[m].tasks[t],s=T.make(rng(seed));
 return {s,q:T.q(s),answer:T.answer(s),why:T.why(s),real:T.real,goals:c=>(T.goals||[]).map(g=>({t:g.t,ok:c?g.ok({...s,...c}):null})),solved:c=>!!c&&T.solved(s,{...s,...c})};
}
export const figure=(m,name)=>models[m].figures[name];
const span=(c,t)=>'<span class="'+c+'">'+t+'</span>';
// Build board and controls into host.
export function open(host,g,m,s,opts){
 const M=models[m],box=host.querySelector('.labctl');
 box.innerHTML='<div class="labout" role="status"></div><button class="labgo tappable">'+M.button+'</button>'+(opts.note?'<div class="labnote">'+opts.note+'</div>':'');
 const out=box.querySelector('.labout');
 return M.board(g,{out(r){out.innerHTML=M.result(r,s,opts,span)}},s,opts);
}
