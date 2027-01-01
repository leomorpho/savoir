import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,brick,database} from '../../../../cards/parts.js';

export function run(mode){
 const created=mode==='inside'?6:mode==='before'?2:1,active=Math.min(2,created),waiting=created-active;
 const result=waiting?'Two tasks run, but four more already exist and wait in memory.'
  :active===1?'Only one task exists. The second connection sits idle even with more work available.'
  :'Two tasks use both connections. The source waits before creating any more.';
 return {created,active,waiting,result,ok:!waiting&&active===2};
}
const modes={"inside": "Inside each task", "before": "Before creation", "serial": "One at a time"};
const fixCases=[
 {q:"Keep both connections busy without creating a single waiting task.",ok:r=>r.active===2&&!r.waiting,why:"Reserve a permit before creating each task. The third job stays at the source."},
 {q:"Each job needs the previous result. Let just one task exist at a time.",ok:r=>r.created===1,why:"Serial admission leaves the second connection idle until the dependency clears."},
];
const breakCases=[
 {q:"Keep both connections busy but make four extra tasks wait in memory.",ok:r=>r.waiting===4,why:"Every task exists before it asks for its permit. Only the first two get connections."},
 {q:"Six independent jobs are ready. Leave one connection idle without leaving any task waiting.",ok:r=>r.active===1,why:"One-at-a-time admission keeps the other connection idle despite the backlog."},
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
 fix:task('fix',fixCases,"An internal permit check runs after the task already occupies memory."),
 break:task('break',breakCases,"The permit limits use of the resource but leaves other tasks waiting.")
};
export const figures={run:{mode:"inside",show:['mode']}};
export const button="Admit jobs";
export const settings=s=>shown([choices('mode',"Permit check",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // Jobs wait at the top. A created task takes a memory cell. The permit gate sits above or below the cells.
 const x=i=>(i-2.5)*1.36,first=[2,3,1,4,0,5];
 const jobs=Array.from({length:6},(_,i)=>page(g,x(i),.6,-5.2,C.white,{w:.8,h:1}));
 first.forEach(i=>g.slab(x(i),-.4,1.2,2,C.pale,.12));
 const gate=c.mode==='inside'?3:-2.4;
 brick(g,0,.3,gate,7.6,.45,.3,C.blue);
 const dbs=[-1.3,1.3].map(d=>database(g,d,5.4,C.cyan));
 g.label('Jobs waiting',0,0,-7.2);g.label('Tasks in memory',-2.9,0,1.7);
 g.label('Permit check',-3.7,0,gate+(gate>0?1.3:-1.3));g.label('2 connections',4,0,5.4);
 const tasks_=[];
 return steps(r,ok,'Six jobs are ready. Each purple block is a task in memory.',[
  a=>{
   first.slice(0,r.created).forEach(i=>{
    tasks_[i]=brick(g,x(i),.45,-.4,1.05,.6,1.6,C.purple);
    place(g,jobs[i],x(i),1.3,-.4,a);
   });
   return r.created===6?'All six jobs become tasks. Each one asks for a permit later.':r.created===2?'The check comes first, so only two jobs become tasks.':'Only one job becomes a task. The rest stay at the top.';
  },
  a=>{
   first.slice(0,r.active).forEach((i,n)=>{
    g.link([x(i),.6],[n?1.3:-1.3,4.8],C.green,.22);
    tasks_[i].m.color.set(C.green);
   });
   return r.active===1?'That task takes one connection.':'Two tasks take the two connections.';
  },
  a=>{
   first.slice(r.active,r.created).forEach(i=>{tasks_[i].m.color.set(C.gold);if(a)g.shake(tasks_[i])});
   if(r.active<2){dbs[1].m.color.set(C.red);if(a)g.shake(dbs[1])}
   return r.result;
  }
 ],1250);
}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
