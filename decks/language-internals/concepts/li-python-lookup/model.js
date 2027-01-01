// Attribute lookup as three floors with trapdoors. The read falls until a floor holds the name.
// kind: the class attribute is a 'property' (data descriptor) or a 'cached' property (non-data). entry: obj.__dict__ holds 'total'.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

export function run({kind,entry}){
 const level=kind==='property'?0:entry?1:2;
 return {level,stored:level===1,computed:level!==1,hidden:entry&&level===0};
}
export const tasks={
 fix:{
  make(r){const local=r()<.5;return {task:'fix',local,entry:true,kind:local?'property':'cached',show:['kind']}},
  q:s=>'Both the instance and the class supply a total. Make the read '+(s.local?'reuse the stored total.':'compute the total even though a stored one exists.'),
  solved:(s,c)=>run(c).stored===s.local,
  answer:s=>({kind:s.local?'cached':'property'}),
  why:s=>s.local?'A cached property yields to an existing instance entry.':'A property controls the read even when the dictionary holds a value.',
  real:'Use a property for a value that must always come from a calculation.'},
 break:{
  make(r){const key=r()<.5?'total':'tax';return {task:'break',key,kind:'cached',entry:false,show:['kind','entry']}},
  q:s=>'The getter computes today\'s '+s.key+'. Make the read silently return yesterday\'s stored value instead.',
  solved:(s,c)=>run(c).stored,
  answer:()=>({kind:'cached',entry:true}),
  why:()=>'With a cached property, the stale entry wins and the getter never runs.',
  real:'When inputs change, delete stored results that depend on them.'},
};
export const figures={demo:{kind:'cached',entry:true,show:['kind']}};
export const button='Read the value';
export const settings=s=>shown([
 choices('kind','Class attribute',{property:'Property',cached:'Cached property'}),
 ['entry','Old entry',[[false,'Absent'],[true,'Present']]]
],s);
export function timeline(g,c){
 const r=run(c),key=c.key||'total',Z=[-2.9,.4,3.7],X=1.2;
 const holds=[c.kind==='property',!!c.entry,c.kind==='cached'];
 const names=['1. data descriptor','2. obj.__dict__','3. other class attribute'];
 const inside=[key+' = property',key+': 120 (old)',key+' = cached_property'];
 // a floor with a hole at the left; a held name plugs the hole
 const floors=Z.map((z,i)=>{
  const parts=[g.slab(-3.45,z,1.3,1.5,C.pale,.3),g.slab(1.2,z,6,1.5,C.pale,.3)];
  g.label(names[i],1,0,z-1.65);
  const plug=holds[i]?g.slab(-2.3,z,1,1.4,C.blue,.3):null;
  const tag=g.label(holds[i]?inside[i]:'no '+key+' here',X,.5,z,'pill'+(holds[i]?' blue':' off'));
  return {parts,plug,tag};
 });
 g.label('obj.'+key,0,0,-5.9,'pill');
 const marble=g.ball(-2.3,.9,-5,C.gold,.45);
 const out=g.label('',1.2,0,6.3,'pill none');
 const value=r.stored?'120':'150';
 const fall=(i,a)=>place(g,marble,-2.3,i===r.level?.75:.3,Z[i],a);
 const floor=(i,a)=>{
  if(i>r.level)return null;
  fall(i,a);
  if(i<r.level)return 'Level '+(i+1)+' has no matching name, so the read falls through.';
  floors[i].tag.set(inside[i],'pill green');floors[i].plug.m.color.set(C.green);
  return ['The property sits on level 1 and catches the read.','The stored entry on level 2 catches the read.','The read reaches the cached property on level 3.'][i];
 };
 const finish=a=>{
  out.set('result: '+value+(r.stored?' (old)':' (new)'),'pill '+(r.stored?'gold':'green'));
  if(r.level===2){
   if(!c.entry)floors[1].tag.set(key+': 150 saved','pill green');
   return 'The getter computes 150 and saves it in obj.__dict__ for next time.';
  }
  if(r.stored)return 'The old 120 is returned. The getter never runs.';
  return 'The getter runs and returns 150.'+(c.entry?' The entry below is never read.':'');
 };
 const events=[0,1,2].filter(i=>i<=r.level).map(i=>a=>floor(i,a));
 events.push(finish);
 return steps(r,c.task?tasks[c.task].solved(c,c):true,
  'The read falls from the top. The first level holding '+key+' catches it.',events,1200);
}
const source=c=>run(c).stored?'instance':'class';
export const miss={
 fix:(s,c)=>source(c)==='instance'?'The instance already had a value, so the cached property skipped the calculation.':'The property ran its getter even though a stored result was available.',
 break:(s,c)=>!c.entry?'The instance held no old value to return, so the getter had to run.':'The ordinary property outranks the stored value, so the read returns today\'s result.',
};
