// Each packet carries its lock grant. Only arrival order determines what the store sees.
import {C} from '../../../../cards/stage.js';
export function trace({tokens,guard}){
 let high=0,stored=0;
 return tokens.map(token=>{
  const stale=token<high,accept=!guard||!stale;
  if(accept)stored=token;
  high=Math.max(high,token);
  return {token,accept,stored,stale};
 });
}
const sequences=[[1,3,2],[1,1,4],[4,2,3],[2,1,2],[3,3,1],[1,4,4]];
const round=r=>{
 const start=1+Math.floor(r()*8);
 return sequences[Math.floor(r()*sequences.length)].map(v=>start+v);
};
export function arrival(c){const order=[0,1,2];if(c.pause>=0)[order[c.pause],order[c.pause+1]]=[order[c.pause+1],order[c.pause]];return order}
export const deliver=c=>trace({tokens:arrival(c).map(i=>c.tokens[i]),guard:c.guard});
const verdict=s=>trace(s).map(e=>e.accept?1:0);
const same=(a,b)=>a.every((v,i)=>v===b[i]);
export const tasks={
 gate:{
  make:r=>({tokens:round(r),guard:true,choices:[-1,-1,-1]}),
  q:()=> 'Saves arrive from left to right at an empty store. For each one, decide whether the store should accept or reject it. The numbers are lock grants.',
  solved:(s,c)=>same(verdict(s),c.choices),
  answer:s=>({choices:verdict(s)}),
  why:s=>trace(s).map(e=>e.accept?'Save '+e.token+' sets the record to '+e.stored+'.':'Refuse '+e.token+' because the record is already '+e.stored+'.').join(' '),
  real:'Keep the highest grant alongside the value. Compare and save in one atomic step.'
 },
 race:{
  make:r=>({tokens:round(r).slice().sort((a,b)=>a-b).map((v,i)=>v+3*i),guard:false,pause:-1,race:true,transient:r()<.5}),
  q:s=>'Grants were issued left to right. Every sender checked its lock before sending; the store accepts every save. Delay one packet by one arrival. '+(s.transient?'Cause an old save to overwrite newer work temporarily, but leave the newest holder’s save as the final value.':'Leave an older holder’s save as the final value, overwriting the newest holder’s work.'),
  solved:(s,c)=>{const es=deliver({...s,...c});return es.some(e=>e.stale&&e.accept)&&((es.at(-1).stored===Math.max(...s.tokens))===s.transient)},
  answer:s=>({pause:s.transient?0:1}),
  why:s=>'The delayed sender checked its lock before pausing. '+(s.transient?'The oldest packet lands after the middle one, overwrites it, then the newest packet replaces both.':'The middle packet lands after the newest one and replaces it. Nothing newer arrives afterward.')+' Only an atomic token check at storage can reject that stale save.',
  real:'A lock check at the sender cannot take back a packet already in flight. Check its grant where the write takes effect.'
 }
};
export const figures={delay:{tokens:[4,7,8],pause:1,guard:false}};
export const button='Deliver saves';
export function result(r,s,opts,rawSpan){
 const span=(c,t)=>'<div style="padding-top:10px">'+rawSpan(c,t)+'</div>';
 if(!r)return span('dim',s.choices?'Predict each arrival, then deliver':'Choose a packet to pause after its sender’s lock check');
 if(s.choices)return span(r.correct?'good':'bad',r.correct?'Predictions match the store':'Some predictions differ from the store');
 if(s.race)return span(r.taskOK?'good':'bad',r.taskOK?'Overwrite demonstrated as requested':'This arrival order misses the requested outcome');
 return span(r.unsafe?'bad':'good',r.unsafe?'Stale write accepted; newer work lost':r.refused?'Older grant rejected; newer work kept':'Stored grants never went backward');
}
export function board(g,ui,s,{onChange=()=>{},open=false,attempt=null}={}){
 const gate=!!s.choices,c={pause:s.pause??-1,guard:s.guard,choices:s.choices?.slice()};
 const original=gate&&open?attempt?.choices?.slice():null;
 const x=i=>3.3*(i-1),z=-3.25;
 g.label('Original order: '+s.tokens.join(' → '),0,1.8,-4.4,'');
 const packs=s.tokens.map((v,i)=>{
  const box=g.slab(x(i),z,2.1,1.15,C.white,.55);
  const label=g.label('Grant '+v,x(i),.95,z,'num');
  const control=g.label('',x(i),.2,-1.6,'pill btn');
  control.el.style.fontSize='10px';control.el.style.width='70px';control.el.style.whiteSpace='nowrap';
  const landed=g.label('',x(i),0,2.4,'');landed.el.style.fontSize='10px';
  return {box,label,control,landed};
 });
 const orderLabel=g.label('Arrival order: not delivered',0,0,3.2,'');orderLabel.el.style.fontSize='11px';
 [0,1,2].forEach(i=>g.slab(x(i),1.45,2.5,1.25,C.floor,.1));
 const store=g.label('',0,0,4.25,'pill');
 const guard=g.label('',0,0,5.5,'pill');
 let generation=0;
 const decision=v=>v<0?'Decide':v?'Accept':'Reject';
 function reset(){
  generation++;ui.out(null);orderLabel.set('Arrival order: not delivered');store.set('Stored: empty · highest: none');
  guard.set(c.guard?'Store rejects older grants':'Store accepts every save','pill '+(!gate&&open?'btn blue':'off'));
  packs.forEach(({control,box,label,landed},i)=>{
   box.position.set(x(i),0,z);box.m.color.set(C.white);label.at(x(i),.95,z);landed.set('','none');
   let text=gate?decision(c.choices[i]):i===2?'Last':c.pause===i?'Delay':'Send';
   if(gate&&original)text='Set: '+decision(c.choices[i])+'<i>You: '+decision(original[i])+'</i>';
   control.set(text,'pill '+(!gate&&i===2?'off':(gate?c.choices[i]>=0:c.pause===i)?'btn blue':'btn'));
  });
 }
 function set(v){Object.assign(c,v);if(v.choices)c.choices=v.choices.slice();reset()}
 function change(){reset();onChange({...c,choices:c.choices?.slice()})}
 packs.forEach((p,i)=>{
  if(!gate&&i===2)return;
  g.button(x(i),0,-1.2,3,2.2,'Grant '+s.tokens[i],()=>{
   if(gate)c.choices[i]=(c.choices[i]+1)%2;
   else c.pause=c.pause===i?-1:i;
   change();
  });
 });
 if(!gate&&open)g.button(0,0,5.5,7,1.3,'Storage rule',()=>{c.guard=!c.guard;change()});
 async function run(){
  reset();const id=generation,order=arrival(c),events=deliver({...s,...c});let high=0;
  for(const [k,e] of events.entries()){
   const j=order[k],{box,label}=packs[j],from=box.position.clone(),to=[x(k),0,1.45];
   // Move the grant label in the same tween as its packet, including the travel arc.
   await g.tween(600,t=>{if(id!==generation)return;const q=t*t*(3-2*t);box.position.set(from.x+(to[0]-from.x)*q,Math.sin(Math.PI*q)*.9,from.z+(to[2]-from.z)*q);label.at(box.position.x,box.position.y+.95,box.position.z)});
   if(id!==generation)return;
   box.m.color.set(!e.accept||e.stale?C.red:C.green);high=Math.max(high,e.token);
   packs[k].landed.set(e.accept?'accepted':'rejected','');orderLabel.set('Arrival order: '+order.slice(0,k+1).map(n=>s.tokens[n]).join(' → '));
   store.set('Stored: '+e.stored+' · highest: '+high+(e.accept&&e.stale?' · went backward':''));
   await g.wait(420);if(id!==generation)return;
  }
  ui.out({correct:gate&&same(verdict(s),c.choices),taskOK:s.race&&tasks.race.solved(s,c),unsafe:events.some(e=>e.stale&&e.accept),refused:events.some(e=>!e.accept)});
 }
 reset();return {set,run};
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 gate:(s,c)=>{
  if(c.choices.includes(-1))return 'Some saves have no decision yet. The store must accept or reject every save that reaches it.';
  const es=trace(s),i=es.findIndex((e,n)=>(e.accept?1:0)!==c.choices[n]),e=es[i],t=e.token,old=i?es[i-1].stored:0;
  if(!e.accept)return 'You accepted '+t+' after the store already had '+e.stored+'. A worker with an older lock then overwrites newer work.';
  return !i?'The store was empty, so nothing was newer than '+t+'. Rejecting it throws away good work.'
   :t===old?'You rejected a second save numbered '+t+'. It comes from the same lock holder, not an older one, so that work is lost for no reason.'
   :'You rejected '+t+', which is higher than the '+old+' the store had. It comes from a newer lock holder, whose work is now lost.';
 },
 race:(s,c)=>c.pause<0?'Nothing was delayed, so the saves arrived in the order the locks were given. No older save landed on newer work.'
  :s.transient?'The delayed save arrived last and stayed. The question asks for a short overwrite that the newest holder’s save then repairs.'
  :'The old save did overwrite newer work, but the newest save arrived after it and repaired the record. The damage did not last.',
};
