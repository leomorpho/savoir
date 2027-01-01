import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const live=mode==='small'?4:mode==='near'?10:14,limit=12,room=limit-live;
 const over=room<0,runs=over?6:8/room;
 const result=over?'Live data alone is over the soft limit. Collecting frees too little, so memory goes past it.'
  :runs>1?'Little room is left after each collection, so the collector must run again and again.'
  :'Plenty of room is left, so one collection is enough for all the new data.';
 return {live,over,runs,result,ok:!over&&runs===1};
}
const modes={"small": "Small", "near": "Nearly the limit", "over": "Above the limit"};
const fixCases=[
 {q:"Stay under the limit with as few collections as possible.",ok:r=>r.ok,why:"A small live set leaves the most room between collections."},
 {q:"Stay under the limit while keeping most of it for live data.",ok:r=>!r.over&&r.runs>1,why:"It fits, but the collector pays for the lack of room with many runs."},
];
const breakCases=[
 {q:"Push the heap past the soft limit.",ok:r=>r.over,why:"Referenced data cannot be freed, so a soft limit gives way."},
 {q:"Make the collector run again and again without going past the limit.",ok:r=>!r.over&&r.runs>1,why:"Nearly full of live data, the heap reaches the limit after very little allocation."},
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
 fix:task('fix',fixCases,"Free room between the live data and the limit decides how much can be allocated before the next collection."),
 break:task('break',breakCases,"Referenced cells cannot be freed, and the runtime does not spend all CPU on useless collections.")
};
export const figures={run:{mode:"small",show:['mode']}};
export const button="Keep allocating";
export const settings=s=>shown([choices('mode',"Live data",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Sixteen heap cells filled from the bottom row. The limit sits above the third row. Each gold mark is one collection.
 const pos=i=>[-2.6+(i%4)*1.15,3.2-Math.floor(i/4)*1.7];
 const cells=[...Array(16).keys()].map(i=>{const [x,z]=pos(i);g.slab(x,z,1,1.4,C.grey,.08);const o=g.slab(x,z,.92,1.3,C.cyan,.4);o.visible=i<r.live;return o});
 g.slab(-.9,-.65,5.4,.16,C.red,.55);g.label('Soft limit',2.8,0,-.65);
 g.label('Heap, one cell each',-.9,0,4.9);g.label('Collections',3,0,1);
 const mark=n=>{const o=g.slab(2.45+(n%3)*.55,2.3+Math.floor(n/3)*1,.4,.75,C.gold,.35);return o};
 const fill=(from,to)=>{for(let i=from;i<to;i++){cells[i].visible=true;cells[i].m.color.set(C.mute)}};
 const sweep=()=>{for(let i=r.live;i<16;i++)cells[i].visible=false};
 return steps(r,ok,'Blue cells are live: something still references them. The red line is the soft limit.',[
  a=>{
   fill(r.live,Math.max(r.live,12));
   return r.over?'The live data is already above the line.':'New objects fill the room. Once dropped, they turn grey.';
  },
  a=>{
   mark(0);sweep();
   if(a)for(let i=0;i<r.live;i+=3)g.hop(cells[i]);
   return r.over?'The collector runs, but every cell is still referenced.':'The collector frees the grey cells. The blue ones stay.';
  },
  a=>{
   for(let n=1;n<r.runs;n++)mark(n);
   if(r.over){for(let i=r.live;i<16;i++){cells[i].visible=true;cells[i].m.color.set(C.red)}for(let i=12;i<r.live;i++)cells[i].m.color.set(C.red)}
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
