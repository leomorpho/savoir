// A hands-on model inside a card: the board and its one button. Everything stays touchable at all times.
import {timeline} from './timeline.js';
import * as deck from '#deck';
import {rng} from './rng.js';
import {icon} from './icons.js';
import {levers} from './levers.js';
import {controls} from '#theme';
export function task(m,t,seed){
 const T=deck.models[m].tasks[t],s=T.make(rng(seed));
 return {s,q:T.q(s),answer:T.answer(s),why:T.why(s),real:T.real,goals:c=>(T.goals||[]).map(g=>({t:g.t,ok:c?g.ok({...s,...c}):null})),solved:c=>!!c&&T.solved(s,{...s,...c}),miss:c=>deck.models[m].miss?.[t]?.(s,{...s,...c})||''};
}
export const figure=(m,name)=>deck.models[m].figures[name];
const span=(c,t)=>'<span class="'+c+'">'+t+'</span>';
// Build board and controls into host.
export function open(host,g,m,s,opts){
 const M=deck.models[m],box=host.querySelector('.labctl');
 if(M.timeline)return timeline(host,g,M,s,opts);
 box.innerHTML='<div></div><div class="labout" role="status"></div><button class="labgo tappable">'+icon('play')+M.button+'</button>'+(opts.note?'<div class="labnote">'+opts.note+'</div>':'');
 const out=box.querySelector('.labout');
 // The board is cut to what the scene needs. An engine calls look() for every setting it can show; a run may go a little further, or say how much: `room`, a part of the board's height.
 let top=1,bottom=0;const look=()=>{const [a,b]=g.reach();top=Math.min(top,a);bottom=Math.max(bottom,b)};
 const api=M.board(g,{out(r){out.innerHTML=M.result(r,s,opts,span)},look,levers:(...a)=>(controls||levers)(box.firstChild,...a,deck.icons)},s,{...opts,onSent(c,r){
  // In an exercise the tick says whether the question is solved, not whether the run went well.
  const e=opts.judge&&out.querySelector('.good,.bad');
  if(e){const ok=opts.judge(c);e.className=ok?'good':'bad';e.innerHTML=e.innerHTML.replace(/^[✓✗]/,ok?'✓':'✗')}
  if(opts.onSent)opts.onSent(c,r)}});
 look();
 const cut=v=>'calc(min(460px,100%)*'+(-Math.max(0,v)/1.06).toFixed(3)+' + var(--board-pad))',above=top-.07,under=1-bottom-.05-(M.room||0),view=host.querySelector('.labstage');
 view.style.margin=cut(above)+' auto calc('+cut(under)+' + var(--board-gap))';
 view.style.setProperty('--top',Math.max(0,above)*100+'%');view.style.setProperty('--bottom',Math.max(0,under)*100+'%');
 return api;
}
