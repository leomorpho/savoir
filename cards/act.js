// The plumbing of a staged model: blue settings, one run at a time, and a clean board after every change.
// controls: [{key, name, values, at:[x,y,z], size:[w,h]}]. A value is an index into values (a list, or cfg => list).
// draw(k,cfg) builds the scene before the run and returns its parts. act(k,cfg,parts) plays it and returns what ui.out gets.
// k is the stage (stage.js). What k makes is removed on the next change, and an await on an old run never comes back.
import {Abort} from './stage.js';
const LATER=['wait','tween','move','shake','hop','tint'],MAKES=['group','slab','rack','person','ball','disc','link'];
export function staged({controls,draw,act},g,ui,s,{onChange=()=>{},onSent=()=>{}}={}){
 const cfg={...s},list=c=>typeof c.values==='function'?c.values(cfg):c.values;
 let turn=0,made=[],parts;
 const hand=me=>new Proxy(g,{get(o,n){
  const f=o[n];
  if(LATER.includes(n))return (...a)=>{
   const p=(me===turn?Promise.resolve(f(...a)):Promise.reject(new Abort())).then(v=>{if(me!==turn)throw new Abort();return v});
   p.catch(()=>{});return p};
  if(n==='label')return (...a)=>{const l=f(...a);made.push(()=>l.el.remove());return l};
  if(MAKES.includes(n))return (...a)=>{const m=f(...a);made.push(()=>g.remove(m));return m};
  return f}});
 const pills=controls.map(c=>g.label('',...c.at,'pill btn blue'));
 function fresh(){
  turn++;made.forEach(f=>f());made=[];
  controls.forEach((c,i)=>pills[i].set(c.name+'<i>'+list(c)[cfg[c.key]]+'</i>','pill btn blue'));
  ui.out(null);const k=hand(turn);parts=draw(k,cfg);return k;
 }
 controls.forEach(c=>g.button(...c.at,...(c.size||[4,2]),c.name,()=>{cfg[c.key]=(cfg[c.key]+1)%list(c).length;fresh();onChange({...cfg})}));
 fresh();
 return {set(c){Object.assign(cfg,c);fresh()},async run(){const k=fresh(),r=await act(k,cfg,parts);ui.out(r);onSent({...cfg},r)}};
}
