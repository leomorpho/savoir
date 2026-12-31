// Tasks on a machine with two CPU cores. wait: what they wait for, 'cpu', 'disk' or a reply over the 'network'. add: 'none', 'cores' or a faster 'disk'.
// Load counts the tasks that run or wait for the CPU, and on many systems also those in an uninterruptible disk wait.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,brick} from '../../../../cards/parts.js';
export function sim({wait,add='none',n=6}){
 const cores=add==='cores'?4:2,busy=wait==='cpu'?Math.min(cores,n):0,load=wait==='network'?0:n;
 const rounds=of=>Math.ceil(n/(wait==='cpu'?(of==='cores'?4:2):of==='disk'?2:1));
 return {cores,busy,load,rounds:rounds(add),before:rounds('none'),faster:rounds(add)<rounds('none')};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const wait=pick(r,['cpu','disk']),n=pick(r,[6,8]);return {task:'fix',wait,n,add:wait==='cpu'?'disk':'cores',show:['add']}},
  q:s=>'A machine with 2 CPU cores shows a load of '+s.n+'. The tasks are waiting for '+(s.wait==='cpu'?'a free core.':'the disk.')+' Choose what to Add so that the work finishes sooner.',
  solved:(s,c)=>sim(c).faster,
  answer:s=>({add:s.wait==='cpu'?'cores':'disk'}),
  why:s=>s.wait==='cpu'?'The tasks are queued for a core, so <kbd>More cores</kbd> run more of them at once.'
   :'The cores are idle and the tasks queue at the disk. Only a <kbd>Faster disk</kbd> moves the queue.',
  real:'Before buying hardware, find out where the counted tasks are waiting.'},
 break:{
  make(r){return {task:'break',wait:'cpu',add:'none',n:pick(r,[6,8]),show:['wait']}},
  q:s=>s.n+' tasks run on a machine with 2 CPU cores. Choose what they Wait for so that the load reads '+s.n+' while both cores sit idle.',
  solved:(s,c)=>{const r=sim(c);return r.load===c.n&&r.busy===0},
  answer:()=>({wait:'disk'}),
  why:()=>'A task stuck in a <kbd>Disk</kbd> wait is counted in load although it uses no CPU. A task sleeping until a network reply comes is not counted.',
  real:'A high load with an idle CPU points at blocked tasks. Look at storage before adding cores.'},
};
export const figures={load:{wait:'cpu',add:'none',n:6,show:['wait']}};
export const button='Start the tasks';
export const settings=s=>shown([
 choices('wait','Wait for',{cpu:'CPU',network:'Network',disk:'Disk'}),
 choices('add','Add',{cores:'More cores',disk:'Faster disk'})
],s);
export function timeline(g,c){
 const r=sim(c),n=c.n??6,CPU=-2.9,DISK=2.9;
 g.label('CPU',CPU,0,-6);g.label('Network',0,0,-6);g.label('Disk',DISK,0,-6);
 const core=(i,z)=>g.slab(CPU+(i?.75:-.75),z,1.3,1.3,C.sky,.3);
 core(0,-2.6);core(1,-2.6);
 brick(g,0,.3,-3.6,1.6,.6,.9,C.steel);for(const x of [-.5,.5])brick(g,x,1,-3.6,.14,.9,.14,C.dark);
 const db=database(g,DISK,-3.2,C.purple,{r:1.1,step:.26});
 const people=Array.from({length:n},(_,i)=>g.person(-4+i%(n/2)*(8/(n/2-1)),i<n/2?3.6:5.6,C.white));
 const at={cpu:CPU,network:0,disk:DISK}[c.wait];
 const queue=(p,k,a)=>place(g,p,at+(k%2?.6:-.6),0,1.3+Math.floor(k/2)*1.55,a);
 const onCore=c.wait==='cpu'?2:0;
 let load;
 const count=v=>{load??=g.label('',0,0,6.9);load.set('Load '+v)};
 const ok=c.task?tasks[c.task].solved(c,c):true;
 return steps(r,ok,n+' tasks run on a machine with 2 cores. Watch where they wait and what the load reads.',[
  a=>{
   people.forEach((p,i)=>{
    if(i<onCore){p.m.color.set(C.blue);place(g,p,CPU+(i?.75:-.75),.3,-2.6,a)}else queue(p,i-onCore,a);
   });
   return c.wait==='cpu'?'Two tasks run on the cores. The others queue for a free core.':c.wait==='disk'?'Every task waits for the disk. Both cores are idle.':'Every task sleeps until a reply comes over the network. Both cores are idle.';
  },
  a=>{
   count(r.load);
   if(c.task==='fix'){
    if(c.add==='cores'){const extra=[core(0,-.9),core(1,-.9)];if(a)extra.forEach(o=>g.hop(o));
     if(c.wait==='cpu'){[2,3].forEach((i,k)=>{people[i].m.color.set(C.blue);place(g,people[i],CPU+(k?.75:-.75),.3,-.9,a)});people.slice(4).forEach((p,k)=>queue(p,k,a))}
     return 'You add two more cores.';
    }
    db.m.color.set(C.green);if(a)g.hop(db);
    return 'You add a disk that is twice as fast.';
   }
   return r.load?'Load reads '+r.load+': it counts these tasks, running or not.':'Load reads 0: tasks sleeping on the network are not counted.';
  },
  a=>{
   if(c.task==='fix'){
    people.forEach(p=>{if(r.faster)p.m.color.set(C.green)});if(a&&r.faster)people.forEach(p=>g.hop(p));
    if(r.faster)return 'The work is done in '+r.rounds+' turns instead of '+r.before+'.';
    return 'Still '+r.rounds+' turns. The new part is not what the tasks were waiting for.';
   }
   if(c.wait==='cpu')return 'The load is high and the cores are busy. Here the CPU really is short.';
   if(c.wait==='disk')return 'The same load as a busy CPU, but the cores are idle. The disk is the limit.';
   return 'Nothing is counted and the cores are idle, though every task is waiting.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>sim(c).faster?'':c.wait==='disk'?'The cores were already idle, so two more changed nothing. Every task was still queued at the disk.'
  :'The tasks were waiting for a free core. A faster disk did nothing for that queue.',
 break:(s,c)=>sim(c).busy?'The tasks were waiting for a core, so the cores were busy. The load was high, but nothing was idle.'
  :c.wait==='network'?'The cores were idle, but tasks sleeping until a network reply are not counted, so the load stayed at 0.':'',
};
