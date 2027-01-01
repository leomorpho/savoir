import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {} from '../../../../cards/parts.js';

export function run(mode){
 const cpu=mode==='cpu',socket=mode==='socket',file=mode==='file';
 const slots=2,running=2,blocked=file?2:0,parked=socket?2:0,threads=2+blocked,ready=cpu?4:2;
 const result=cpu?'Four goroutines still need a turn. More runnable work cannot add Go execution slots.'
  :socket?'Two goroutines wait in the socket poller. The same two threads run the next two.'
  :'Two threads stay in file calls, while two others execute Go. The slot limit did not cap threads.';
 return {cpu,socket,file,slots,running,blocked,parked,threads,ready,result,ok:socket};
}
const modes={"cpu": "CPU work", "socket": "Socket wait", "file": "Blocking file call"};
const fixCases=[
 {q:"Keep two goroutines waiting for input without dedicating a thread to either wait.",ok:r=>r.socket,why:"Socket waits park the goroutines while the OS threads run other work."},
 {q:"Keep all six goroutines runnable while only two execute at once.",ok:r=>r.cpu,why:"CPU work keeps the remaining goroutines runnable, waiting for a turn."},
];
const breakCases=[
 {q:"Tie up more OS threads than the two Go execution slots.",ok:r=>r.file,why:"Blocking file calls keep their threads while replacement threads use the execution slots."},
 {q:"Leave four goroutines waiting for a CPU turn, with no I/O pending.",ok:r=>r.cpu,why:"CPU work shares the two slots. No I/O wait removes work from the runnable queue."},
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
 fix:task('fix',fixCases,"A parked goroutine does not need a dedicated OS thread while its socket waits."),
 break:task('break',breakCases,"The execution-slot limit does not cap threads blocked in system calls.")
};
export const figures={run:{mode:"cpu",show:['mode']}};
export const button="Schedule work";
export const settings=s=>shown([choices('mode',"First two goroutines",modes)],s);
export function timeline(g,c){
 const r=run(c.mode),ok=c.task?tasks[c.task].solved(c,c):r.ok;
 // A goroutine is a small stack. Outlined rectangles are OS threads; two fixed strips are permission to execute Go.
 const X=[-2.2,2.2],Q=[-3.3,-1.1,1.1,3.3];
 const stack=(x,z,col)=>{const o=g.group(x,0,z);o.m=g.mat(col);for(let i=0;i<3;i++)g.box(o,1.1,.12,.85,.035,o.m,0,.18+i*.18,0);return o};
 const thread=(x,z)=>{const o=g.group(x,0,z),m=g.mat(C.steel);for(const dx of [-1,1])g.box(o,.14,.1,2.1,.03,m,dx,.08,0);for(const dz of [-1,1])g.box(o,2.1,.1,.14,.03,m,0,.08,dz);return o};
 g.label('Ready goroutines',0,0,-6);
 const ready=Q.map(x=>stack(x,-4.5,C.purple));
 const rails=X.map(x=>thread(x,0)),work=X.map(x=>stack(x,0,C.cyan));
 X.forEach(x=>g.slab(x,-1.5,2.1,.35,C.green,.15));g.label('2 Go slots',0,0,-2.65);
 const count=g.label('OS threads: 2',0,0,2.1);
 g.label(r.cpu?'Still runnable':r.socket?'Socket poller':'Blocked file calls',0,0,6);
 return steps(r,ok,'Six goroutines share two Go execution slots. Each outline is an OS thread.',[
  a=>{
   if(r.cpu){if(a)work.forEach(o=>g.hop(o))}
   else X.forEach((x,i)=>{place(g,work[i],x,0,4.4,a);if(!r.socket){place(g,rails[i],x,0,4.4,a);work[i].m.color.set(C.gold)}});
   return r.cpu?'The two running goroutines keep doing CPU work. The other four need a turn.'
    :r.socket?'Two socket reads park their goroutines. Both OS threads become available.'
    :'Two file calls block, keeping their OS threads. The Go slots can move to other threads.';
  },
  a=>{
   if(r.cpu)work.forEach((o,i)=>place(g,o,Q[i],0,-4.5,a));
   if(r.file){X.forEach(x=>thread(x,0));count.set('OS threads: 4')}
   ready.slice(0,2).forEach((o,i)=>{place(g,o,X[i],0,0,a);o.m.color.set(C.cyan)});
   return r.cpu?'The scheduler gives the next two goroutines a turn on the same threads.'
    :r.socket?'The next two goroutines reuse those same threads and slots.'
    :'Two replacement threads use the freed slots while the first two stay blocked.';
  },
  a=>{
   if(r.file)work.forEach(o=>{o.m.color.set(C.red)});
   else ready.slice(0,2).forEach(o=>{o.m.color.set(C.green)});
   return r.result;
  }
 ],1250);

}
const reason=(s,c)=>run(c.mode).result;
export const miss={fix:reason,break:reason};
