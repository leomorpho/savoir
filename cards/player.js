// A sounding animation: one play button, a slider, one caption and at most one lever.
// A kind turns a view (its settings) into a score, and draws that same score. So what you see is always what you hear.
//   score(view)                  -> {end, notes, inst}   (sound.js says what a note is)
//   draw(K, view, score, before) -> frame(t, u)          t: seconds, u: 0 to 1 while the picture changes from the view before
import {icon} from './icons.js';
import {C,css,night} from '#theme';
import {preload,start} from './sound.js';

const LETTER={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
let count=0;
// 'Eb4' -> 63. Numbers pass through.
export function midi(name){
 if(typeof name==='number')return name;
 const m=/^([A-G])([#b]{0,2})(-?\d)$/.exec(name);if(!m)throw new Error('not a pitch: '+name);
 return 12*(+m[3]+1)+LETTER[m[1]]+[...m[2]].reduce((n,x)=>n+(x==='#'?1:-1),0);
}
export const spell=name=>typeof name==='number'?['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][name%12]:name.replace(/-?\d$/,'').replace(/#/g,'♯').replace(/b/g,'♭');
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
export const mix=(a,b,q)=>a+(b-a)*q;

// Drawing on a board 360 wide. Text and lines take their colours from the card, so they work in light and dark mode.
function pen(svg,H){
 const add=(tag,attrs={},text,parent=svg)=>{
  const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const k in attrs)e.setAttribute(k,attrs[k]);
  if(text!=null)e.textContent=text;
  parent.appendChild(e);return e};
 return {W:360,H,C,add,ink:'var(--fg)',soft:'var(--fg-3)',line:'var(--lever-line)',paper:'var(--surface)',
  set(e,attrs){for(const k in attrs)e.setAttribute(k,attrs[k])},
  text:(s,x,y,o={},parent)=>add('text',{x,y,'text-anchor':'middle','dominant-baseline':'central','font-size':13,'font-weight':600,fill:'var(--fg)',...o},s,parent),
  // shows only what lies left of an x: returns the attribute value and a function that moves the edge
  wipe(){const id='wipe'+ ++count,r=add('rect',{x:0,y:0,width:0,height:H},null,add('clipPath',{id}));return {clip:`url(#${id})`,to:x=>r.setAttribute('width',clamp(x,0,360))}},
 };
}
// A view also knows the whole spec, so that a kind can give all options the same scale.
export const viewAt=(spec,i)=>spec.options?{...spec,...spec.options[i],spec}:spec;

export function player(kinds){
 return function animate(slot,spec,{at=0}={}){
  const kind=kinds[spec.kind],host=document.createElement('div');
  host.className='lab timeline anim';
  const look={...css,...(document.querySelector('.nightMode,.night_mode,.night-mode')?night:{})};
  for(const k in look)host.style.setProperty('--'+k,look[k]);
  host.innerHTML='<div class="animlever"></div><div class="animview"></div><div class="labctl"><div class="transport"><button class="labgo tappable"></button><input class="tappable" type="range" min="0" step="any" value="0" aria-label="Position"></div><div class="labout" role="status"></div></div>';
  const [lever,board]=host.children,go=host.querySelector('.labgo'),seek=host.querySelector('input'),out=host.querySelector('.labout');
  let view,score,frame,clock=null,turn=0,t=0;
  const buttons=(spec.options||[]).map((o,i)=>{
   const b=document.createElement('button');b.className='tappable';b.textContent=o.label;b.onclick=()=>{pick(i);run()};lever.appendChild(b);return b});
  if(spec.options){lever.setAttribute('role','group');lever.setAttribute('aria-label',spec.lever)}else lever.remove();
  const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paint(){
   const done=t>=score.end-.01;
   go.innerHTML=clock?'Ⅱ':done?'↻':icon('play');go.setAttribute('aria-label',clock?'Pause':done?'Replay':'Play');
  }
  function show(x,u=1){t=clamp(x,0,score.end);seek.value=t;frame(t,u)}
  function halt(){turn++;const c=clock;clock=null;if(c&&c.stop)c.stop()}
  function pick(i,first){
   halt();
   const before=first?null:view,H=(view=viewAt(spec,i),kind.height?kind.height(view):view.height||220);
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox',`0 0 360 ${H}`);svg.setAttribute('aria-hidden','true');board.replaceChildren(svg);
   score=kind.score(view);frame=kind.draw(pen(svg,H),view,score,before);
   seek.max=score.end;out.textContent=view.say;host.anim={spec,view,score,morph:!!before&&!!kind.morph&&!calm};
   show(0,host.anim.morph?0:1);paint();preload(score);
  }
  const next=()=>new Promise(requestAnimationFrame);
  async function run(){
   if(clock){halt();paint();return}
   const from=t>=score.end-.01?0:t,me=++turn;
   clock={};paint();
   // The sound has to start inside the tap, so it is asked for now and the picture changes shape while it loads.
   const lead=host.anim.morph&&from===0?kind.morph:0,sound=start(lead?{...score,notes:score.notes.map(n=>({...n,t:n.t+lead}))}:score,from);
   const c=await sound;
   if(me!==turn){if(c)c.stop();return}
   if(!c){clock=null;paint();return}
   clock=c;host.anim.morph=false;
   while(me===turn){
    if(!host.isConnected||!c.on()){turn++;clock=null;paint();return}
    const x=c.time();
    if(x>=score.end+lead){halt();show(score.end);paint();return}
    if(lead&&x<lead)frame(0,ease(x/lead));else show(Math.max(from,x-lead));
    await next();
   }
  }
  go.onclick=run;
  seek.oninput=()=>{const x=seek.valueAsNumber;halt();host.anim.morph=false;show(x);paint()};
  slot.textContent='';slot.appendChild(host);pick(at,true);
  return {pick,run,host};
 };
}
