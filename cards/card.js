// The 3D side of a card. The card template (template/) owns the question, choices, answer and rating flow.
import {stage,Abort} from './stage.js';
import {games,rules,questions} from '#deck';   // decks/<deck>/deck.js, chosen by build.py
import {rng} from './rng.js';
import {open,task,figure} from './lab.js';
import {controls,sheet} from '#theme';
export {task,figure};
export * from '#deck';   // a deck can add its own, such as animate
export const version=VERSION;   // deck.json
let host,cap,g,key='',run=0,loop=0,revived=0,scene=null,state={},ui;
window.addEventListener('unhandledrejection',e=>{if(e.reason instanceof Abort)e.preventDefault()});
const round=(id,seed)=>typeof seed==='number'?rules[id].make(rng(seed)):seed;   // a demo passes its exact situation instead of a seed
// One round of a question, the same for the same seed: the front and the back must agree.
export function ask(id,seed){
 const s=round(id,seed),Q=questions[id],q=Q.ask(s),opts=q.opts.filter(Boolean),r=rng(seed+1),order=opts.map((_,i)=>i);
 if(Q.shuffle)for(let i=order.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return {q:q.q,read:q.read||'',texts:opts.map(o=>o.t),expl:opts.map(o=>o.e),answers:opts.map(o=>o.a),key:opts.findIndex(o=>rules[id].judge(s,o.a).win),order,idea:Q.idea,real:Q.real};
}
function boot(){
 const host_=document.createElement('div');host_.className='lab';host_.innerHTML='<div class="labstage"><canvas aria-hidden="true"></canvas><div class="labels" aria-hidden="true"></div></div><div class="labcap" role="status"></div><div class="labctl"></div>';
 const look=(controls?controls.css:'')+sheet;if(look){const e=document.createElement('style');e.textContent=look;host_.insertBefore(e,host_.lastChild)}
 g=stage(host_.querySelector('canvas'),host_.querySelector('.labels'));host=host_;cap=host.querySelector('.labcap');key='';
}
// A phone may throw away the drawing memory of a page in the background. The canvas then stays blank for good, so a new one takes its place.
function ready(slot,text){
 if(host&&!g.lost())return true;
 try{boot()}catch(e){if(!host){slot.textContent=text+' needs WebGL, which is not available here.';return false}}
 return true;
}
function revive(){
 const old=host,was=g,v=live,step=old.querySelector('.transport input')?.value,go=old.querySelector('.labgo')?.getAttribute('aria-label'),ended=old.querySelector('.labout .good,.labout .bad');
 try{boot()}catch(e){return}   // still not available: tick tries again
 was.reset();old.remove();
 if(!v){if(scene)mount(...scene);return}
 live=null;wake(v);
 if(step){const slider=host.querySelector('.transport input');slider.value=step;slider.oninput();if(go==='Pause')v.send()}
 else if(ended)v.send();
}
const tick=t=>{
 if(!host.isConnected)return;
 if(!g.lost())g.frame(t);else if(t-revived>1000){revived=t;revive()}
 start();
};
const start=()=>{cancelAnimationFrame(loop);loop=requestAnimationFrame(tick)};
const say=(t,c='')=>{cap.textContent=t;cap.className='labcap '+c};
function clearTimeline(){
 if(host.classList.contains('timeline')){g.cam.position.set(2.1,14,19.4);g.cam.lookAt(0,.55,0);g.cam.updateMatrixWorld()}
 host.querySelector('.tlhead')?.remove();host.classList.remove('timeline');
}
function setup(id,s){
 g.reset();const u=ui={go:null,alt:null,locked:false,done:false,lead:'',
  api:{say:t=>say(u.lead+t),need:()=>true,busy(){u.locked=true},free(){u.locked=false},go(f){u.go=f},alt(f){u.alt=f},
   end(t,good){u.done=true;say(u.lead+t,good?'good':'bad')}}};
 const G=games.find(x=>x.id===id),[top,bottom]=G.trim||[0,0];{const v=host.firstChild.style,cut=x=>'calc('+-x+'% + var(--board-pad))';v.margin=cut(top)+' auto calc('+cut(bottom)+' + var(--board-gap))';v.setProperty('--top',top*1.06+'%');v.setProperty('--bottom',bottom*1.06+'%')}G.setup(g,s,u.api);return u;
}
async function act(id,s,a,lead){
 const u=setup(id,s);u.lead=lead?lead+': ':'';await g.wait(500);
 for(const m of games.find(x=>x.id===id).play(s,a)){
  while(u.locked&&!u.done)await g.wait(60);
  if(u.done)break;
  await (m==='go'?u.go():m==='alt'?u.alt():g.press(m));if(!u.done)await g.wait(450);
 }
 while(!u.done)await g.wait(60);
}
// Put the scene into slot. Without `show` it only sets the situation up. With it, it acts out each {a, lead} in turn.
// The same key again (the card redraws on every tap) keeps whatever is running.
export function mount(slot,k,id,seed,show,note){
 if(!ready(slot,'The 3D scene'))return;
 scene=[slot,k,id,seed,show,note];live=null;slot.appendChild(host);start();
 if(k===key)return;
 clearTimeline();host.lastChild.innerHTML='';host.classList.remove('live');key=k;const me=++run,s=round(id,seed);state={id,played:0,of:show?show.length:0};g.frame(performance.now());
 if(!show){setup(id,s);say(note||'');return}
 (async()=>{for(const [i,x] of show.entries()){if(i)await g.wait(2600);if(me!==run)return;await act(id,s,x.a,x.lead);state.played++}})().catch(e=>{if(!(e instanceof Abort))throw e});
}
// A model to play with (lab.js). opts.cfg overrides the round's own settings, for example with what the learner had set up.
// A page can hold several, but there is only one 3D board: it moves to the model being touched, and the others stay as stills.
let live=null;
function still(){
 const v=live;live=null;if(!v||!v.slot.isConnected||!v.slot.contains(host))return;
 const c=host.cloneNode(true),img=new Image(),btns=n=>[...n.querySelectorAll('button')];
 img.src=host.querySelector('canvas').toDataURL();img.alt='';c.querySelector('canvas').replaceWith(img);c.classList.add('still','tappable');
 const selects=n=>[...n.querySelectorAll('select')];
 selects(c).forEach((el,i)=>el.selectedIndex=selects(host)[i].selectedIndex);
 c.onchange=e=>{
  const i=selects(c).indexOf(e.target),n=e.target.selectedIndex;
  if(i<0)return;
  wake(v);const input=selects(host)[i];input.selectedIndex=n;input.onchange();
 };
 c.oninput=e=>{
  if(e.target.type!=='range')return;
  const n=e.target.value;wake(v);const slider=host.querySelector('input');slider.value=n;slider.oninput();
 };
 c.onclick=e=>{if(e.target.closest('select,label,input'))return;const b=e.target.closest('button'),i=btns(c).indexOf(b),n=c.querySelector('input')?.value;wake(v);
  if(b?.classList.contains('step')){const slider=host.querySelector('input');slider.value=n;slider.oninput()}   // one step from where the still stopped
  if(i>=0)btns(host)[i].click()};
 v.slot.textContent='';v.slot.appendChild(c);
}
function wake(v){
 still();live=v;v.slot.textContent='';v.slot.appendChild(host);start();
 clearTimeline();key=v.k;run++;say('');host.classList.add('live');g.frame(performance.now());g.reset();
 v.api=open(host,g,v.m,{...v.s,...v.cfg},{...v.opts,onChange(c){v.cfg=c;if(v.opts.onChange)v.opts.onChange(c)}});
 host.querySelector('.labgo').onclick=v.send;g.frame(performance.now());
}
export function lab(slot,k,m,s,opts={}){
 if(!ready(slot,'The 3D model'))return null;
 const v={slot,k,m,s,opts,cfg:opts.cfg,send:()=>v.api.run().catch(e=>{if(!(e instanceof Abort))throw e})};wake(v);
 return {run(){if(live!==v)wake(v);v.send()},set(c){v.cfg=c;if(live!==v)wake(v);else v.api.set(c)}};
}
// How a run with these settings ends, in the words of the model: played to the end at once, without being drawn.
export async function outcome(slot,m,s,cfg){
 if(!ready(slot,'The 3D model'))return null;
 let done=false;live=null;run++;key='';clearTimeline();g.reset();
 open(host,g,m,{...s,...cfg},{open:true,onSent(){done=true}}).run().catch(()=>{});
 for(let i=0;i<4000&&!done;i++){g.advance(g.now+5000);for(let k=0;k<12;k++)await null}
 const e=host.querySelector('.labout .good,.labout .bad'),end=e&&{ok:e.classList.contains('good'),text:e.innerHTML.replace(/^[✓✗] /,'')};
 g.reset();g.advance(performance.now());
 return end;
}
export const status=()=>({...state,good:cap.classList.contains('good'),text:cap.textContent});
