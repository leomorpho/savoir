// A hands-on model inside a card: the board and its one button. Everything stays touchable at all times.
import {models} from '#deck';
import {rng} from './rng.js';
import {icon} from './icons.js';
import {levers} from './levers.js';
export function task(m,t,seed){
 const T=models[m].tasks[t],s=T.make(rng(seed));
 return {s,q:T.q(s),answer:T.answer(s),why:T.why(s),real:T.real,goals:c=>(T.goals||[]).map(g=>({t:g.t,ok:c?g.ok({...s,...c}):null})),solved:c=>!!c&&T.solved(s,{...s,...c})};
}
export const figure=(m,name)=>models[m].figures[name];
const span=(c,t)=>'<span class="'+c+'">'+t+'</span>';
// Build board and controls into host.
export function open(host,g,m,s,opts){
 const M=models[m],box=host.querySelector('.labctl');
 box.innerHTML='<div></div><div class="labout" role="status"></div><button class="labgo tappable">'+icon('play')+M.button+'</button>'+(opts.note?'<div class="labnote">'+opts.note+'</div>':'');
 const out=box.querySelector('.labout');
 // The board is cut to what the scene needs. An engine calls look() for every setting it can show; a run may go a little further, or say how much: `room`, a part of the board's height.
 let top=1,bottom=0;const look=()=>{const [a,b]=g.reach();top=Math.min(top,a);bottom=Math.max(bottom,b)};
 const api=M.board(g,{out(r){out.innerHTML=M.result(r,s,opts,span)},look,levers:(...a)=>levers(box.firstChild,...a)},s,opts);
 look();
 const cut=v=>'calc(min(460px,100%)*'+(-Math.max(0,v)/1.06).toFixed(3)+')';
 host.querySelector('.labstage').style.margin=cut(top-.07)+' auto '+cut(1-bottom-.05-(M.room||0));
 return api;
}
