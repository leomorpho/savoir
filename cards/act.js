// The engine of a staged model: levers, one run at a time, and a clean board after every change.
// controls: [{key, name, values}]. A value is an index into values (a list, or cfg => list). They appear as levers under the board (levers.js).
// draw(k,cfg) builds the scene before the run and returns its parts. act(k,cfg,parts) plays it and returns what ui.out gets.
// k is the stage (stage.js). What k makes is removed on the next change, and an await on an old run never comes back.
// After a lever moved, whatever is new or different on the board pops up, so that the learner sees what that lever does.
import {Abort} from './stage.js';
import {motion} from '#theme';
const LATER=['wait','tween','move','shake','hop','tint'],MAKES=['group','slab','rack','person','ball','disc','link'];
const say=v=>typeof v==='number'?v.toFixed(2):v&&v.color?v.color.getHexString():typeof v==='string'?v:Array.isArray(v)?v.map(say).join():'';
export function staged({controls,draw,act},g,ui,s,{onChange=()=>{},onSent=()=>{}}={}){
 const cfg={...s},list=c=>typeof c.values==='function'?c.values(cfg):c.values;
 let turn=0,made=[],parts,looks=new Map(),before=[];
 const hand=me=>new Proxy(g,{get(o,n){
  const f=o[n];
  if(LATER.includes(n))return (...a)=>{
   const p=(me===turn?Promise.resolve(f(...a)):Promise.reject(new Abort())).then(v=>{if(me!==turn)throw new Abort();return v});
   p.catch(()=>{});return p};
  if(n==='label')return (...a)=>{const l=f(...a);made.push(()=>l.el.remove());return l};
  if(n==='box'||n==='put')return (p,...a)=>{looks.set(p,(looks.get(p)||'')+'|'+a.map(say));return f(p,...a)};
  if(MAKES.includes(n))return (...a)=>{const m=f(...a);looks.set(m,n+a.map(say));made.push(()=>g.remove(m));return m};
  return f}});
 const paint=ui.levers(controls.map(c=>({...c,values:()=>list(c)})),i=>cfg[controls[i].key],(i,to)=>{
  const c=controls[i];cfg[c.key]=to==null?(cfg[c.key]+1)%list(c).length:to;fresh(true);onChange({...cfg})});
 function fresh(moved){
  turn++;made.forEach(f=>f());made=[];looks=new Map();
  paint();ui.out(null);const k=hand(turn);parts=draw(k,cfg);
  const same=[...before];before=[...looks.values()];
  if(moved)for(const [o,look] of looks){const i=same.indexOf(look);if(i>=0)same.splice(i,1);else pop(k,o)}
  return k;
 }
 function pop(k,o){const to=o.scale.clone();k.tween(motion.popMs,q=>o.scale.copy(to).multiplyScalar(motion.pop(q)))}
 // show every setting once, unseen, so that the board gets a size that fits them all
 const start={...cfg};
 (function all(i){if(i===controls.length){fresh();ui.look();return}list(controls[i]).forEach((_,v)=>{cfg[controls[i].key]=v;all(i+1)})})(0);
 Object.assign(cfg,start);fresh();
 return {set(c){Object.assign(cfg,c);fresh()},async run(){const k=fresh(),r=await act(k,cfg,parts);ui.out(r);onSent({...cfg},r)}};
}
