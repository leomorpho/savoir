// Each package can be rolled back independently. Changes inside a package stay together.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
const names=['Tax','Search','Mail'];
export function rollback({alone,bug}){
 const packages=alone==='all'?[names]:alone==='each'?names.map(n=>[n]):[[alone],names.filter(n=>n!==alone)];
 const removed=packages.find(group=>group.includes(bug));
 return {packages,removed,kept:names.filter(n=>!removed.includes(n))};
}
const pick=(r,items)=>items[Math.floor(r()*items.length)];
function round(r,task){
 const bug=pick(r,names),others=names.filter(n=>n!==bug),keep=pick(r,others);
 return {task,bug,keep,alone:task==='fix'?pick(r,others):bug,show:['alone']};
}
export const tasks={
 fix:{
  make:r=>round(r,'fix'),
  q:s=>'Two packages can ship. '+s.bug+' will fail. Keep both working changes live when its package rolls back.',
  solved:(s,c)=>rollback(c).kept.length===2,
  answer:s=>({alone:s.bug}),
  why:s=>'Ship <kbd>'+s.bug+'</kbd> alone. The two working changes share the other package and stay live.',
  real:'A risky change can have its own release even when several other changes ship together.'},
 break:{
  make:r=>round(r,'break'),
  q:s=>'Two packages ship. '+s.bug+' fails. Make the rollback leave only '+s.keep+' live.',
  solved:(s,c)=>{const {kept}=rollback(c);return kept.length===1&&kept[0]===s.keep},
  answer:s=>({alone:s.keep}),
  why:s=>'Only <kbd>'+s.keep+'</kbd> has its own package. The other good change leaves with '+s.bug+'.',
  real:'Independent changes can still share a fate if they ship in one unit.'},
};
export const figures={ship:{bug:'Search',alone:'all',show:['alone']}};
export const button='Ship the changes';
export const settings=s=>shown([choices('alone',s.task?'Ships alone':'Release plan',
 s.task?{Tax:'Tax',Search:'Search',Mail:'Mail'}:{all:'One package',each:'Three packages'})],s);
export function timeline(g,c){
 const r=rollback(c),x=i=>(i-1)*3.1;
 g.label('Live',0,0,-6.6);

 const packs=r.packages.map(group=>{
  const start=r.packages.slice(0,r.packages.indexOf(group)).flat().length;
  const tray=g.slab(x(start+(group.length-1)/2),3.6,group.length*3.1-.35,3,C.mist);
  group.forEach((n,i)=>g.label(n,x(start+i),0,-.1));
  const pages=group.map((n,i)=>page(g,x(start+i),1.1,3.6,C.white,{w:1.65,h:1.85,ink:C.dark}));
  return {tray,pages,group};
 });
 const bad=packs.find(p=>p.group===r.removed);
 function send(p,z,a){
  for(const o of [p.tray,...p.pages])place(g,o,o.position.x,o.position.y,z,a);
 }
 const done=r.kept.length?'Still live: '+r.kept.join(' and ')+'.':'All three roll back together.';
 return steps(r,c.task?tasks[c.task].solved(c,c):r.kept.length===2,'Each tray is one package. Watch what comes back with '+c.bug+'.',[
  a=>{packs.forEach(p=>send(p,-3.1,a));return 'All three changes go live in '+(packs.length===1?'one package.':packs.length+' packages.')},
  a=>{
   const broken=bad.pages[bad.group.indexOf(c.bug)];
   broken.m.color.set(C.red);if(a)g.shake(broken);
   return c.bug+' fails. Only a whole package can roll back.';
  },
  a=>{
   send(bad,3.6,a);
   packs.filter(p=>p!==bad).forEach(p=>p.pages.forEach(o=>o.m.color.set(C.green)));
   return done+(r.removed.length===1?' Only the failed change comes back.':r.removed.length===2?' One working change comes back too.':' Two working changes are lost.');
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>c.alone+' stays live, but '+rollback(c).removed.find(n=>n!==s.bug)+' shares a package with '+s.bug+' and rolls back too.',
 break:(s,c)=>c.alone===s.bug?s.bug+' ships alone, so both working changes stay live. The goal was to leave only '+s.keep+'.'
  :s.keep+' shares a package with '+s.bug+' and rolls back. Only '+c.alone+' stays live.',
};
