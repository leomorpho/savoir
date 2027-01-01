import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const ordered=mode!=='plain',edits=mode==='late';
 const result=!ordered?'Nothing orders the writes before the read. The reader may see the flag and old data.'
  :edits?'The writer changed x after publishing. That write races with the reader.'
  :'The load saw the store, so every earlier write is visible. Nothing changes afterwards.';
 return {ordered,edits,result,ok:ordered&&!edits};
}
const modes={"plain": "Plain flag", "atomic": "Atomic flag", "late": "Atomic, then edit"};
const fixCases=[
 {q:"Let the reader safely read the finished result.",ok:r=>r.ok,why:"The atomic pair orders the earlier writes before the read, and the sheet stays unchanged."},
 {q:"Keep an atomic flag, but leave no race between writer and reader.",ok:r=>r.ordered&&!r.edits,why:"The writer must stop changing the sheet once it has published it."},
];
const breakCases=[
 {q:"Make the reader race even though the flag is atomic.",ok:r=>r.edits,why:"A write after publication has no ordering with the read."},
 {q:"Make the reader unsure it will see any of the writes, even after seeing the flag.",ok:r=>!r.ordered,why:"A plain flag creates no ordering between the two goroutines."},
];
function task(name,cases,real){
 const match=(s,mode)=>cases[s.variant].ok(run(mode));
 const modesFor=(s,ok)=>Object.keys(modes).filter(mode=>match(s,mode)===ok);
 return {
  make(random){
   const variant=random()<.5?0:1,starts=modesFor({variant},false);
   return {task:name,variant,mode:starts[Math.floor(random()*starts.length)],show:['mode']};
  },
  q:s=>cases[s.variant].q,
  solved:(s,c)=>match(s,c.mode),
  answer:s=>({mode:modesFor(s,true)[0]}),
  why:s=>cases[s.variant].why,
  real
 };
}
export const tasks={
 fix:task('fix',fixCases,"The observed store orders the earlier writes before the read, and nothing writes while the reader reads."),
 break:task('break',breakCases,"Publication covers what happened before the store, not writes made later.")
};
export const figures={run:{mode:"plain",show:['mode']}};
export const button="Publish result";
export const settings=s=>shown([choices('mode',"Ready flag",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Two goroutines as columns, time downward. A solid arrow is an order the reader can rely on.
 const op=(x,z,col,text)=>{const o=g.slab(x,z,1.9,1.25,col,.2),t=g.label(text,x<0?x-2.35:x+2.35,0,z);o.visible=false;t.set('');o.on=()=>{o.visible=true;t.set(text)};return o};
 g.slab(-1.5,.2,.16,9.6,C.steel,.06);g.slab(1.5,.2,.16,9.6,C.steel,.06);
 g.label('Writer',-1.5,0,-6);g.label('Reader',1.5,0,-6);
 const write=op(-1.5,-4,C.purple,'x = 42'),store=op(-1.5,-1.5,r.ordered?C.green:C.gold,r.ordered?'atomic store':'ready = true');
 const load=op(1.5,0,r.ordered?C.green:C.gold,r.ordered?'atomic load':'read ready'),read=op(1.5,2.6,C.cyan,'read x');
 const edit=op(-1.5,2.6,C.red,'x = 99');
 const line=(x0,z0,x1,z1,col,dash)=>{const n=dash?6:1;for(let i=0;i<n;i++){const p=i/n,q=(i+(dash?.55:1))/n;g.link([x0+(x1-x0)*p,z0+(z1-z0)*p],[x0+(x1-x0)*q,z0+(z1-z0)*q],col,.22)}};
 const head=(x,z,col)=>g.disc(x,0,z,.24,.3,col);
 return steps(r,ok,'The writer sets x, then signals ready. The reader checks ready, then reads x.',[
  a=>{
   write.on();store.on();
   return r.ordered?'The writer sets x, then stores ready atomically.':'The writer sets x, then writes ready as an ordinary variable.';
  },
  a=>{
   load.on();
   line(-.45,-1.45,.45,-.1,r.ordered?C.green:C.gold,!r.ordered);
   if(r.ordered)head(.45,-.1,C.green);
   return r.ordered?'The load sees the store. That pair makes an arrow from writer to reader.':'The reader may see true, but no arrow links the two goroutines.';
  },
  a=>{
   read.on();
   if(r.edits){edit.on();line(-.45,2.6,.45,2.6,C.red);head(-.45,2.6,C.red);head(.45,2.6,C.red);read.m.color.set(C.red)}
   else if(!r.ordered){line(-.5,-3.6,.9,2.2,C.red,true);read.m.color.set(C.red)}
   else{read.m.color.set(C.green);g.label('sees 42',3.7,0,4.4)}
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
