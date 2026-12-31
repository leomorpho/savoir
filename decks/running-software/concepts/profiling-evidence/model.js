// One request takes five time slots: it runs on the CPU or it waits for a lock. A profile keeps only the slots it can see.
// heavy: 'wait' | 'work', what takes most of the time. view: 'cpu' records running slots, 'off' records waiting slots.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,clock} from '../../../../cards/parts.js';
export const slots={wait:['work','wait','wait','wait','work'],work:['work','work','wait','work','work']};
export function profile(c){
 const {heavy,view}={...c,...c.preset};
 const seen=slots[heavy].map(v=>(v==='work')===(view==='cpu')),n=seen.filter(Boolean).length;
 return {seen,n,most:n>2};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const wrong=h=>h==='wait'?'cpu':'off',right=h=>h==='wait'?'off':'cpu';
const story=s=>s.heavy==='wait'?'This request mostly waits for a lock.':'This request mostly runs on the CPU.';
export const tasks={
 fix:{
  make(r){const heavy=pick(r,['wait','work']);return {task:'fix',heavy,view:wrong(heavy),preset:{heavy},show:['view']}},
  q:s=>story(s)+' Choose what to record so that the profile covers most of its time.',
  solved:(s,c)=>profile({...c,...s.preset}).most,
  answer:s=>({view:right(s.heavy)}),
  why:s=>s.heavy==='wait'?'A waiting request is not running, so CPU samples miss the wait. Record <kbd>Waits</kbd> to see it.':'Here the time is spent running, so <kbd>CPU samples</kbd> show it. Wait records only cover the short wait.',
  real:'Check whether a slow request is running or waiting before you pick the tool. Often you need both views.'},
 break:{
  make(r){const heavy=pick(r,['wait','work']);return {task:'break',heavy,view:right(heavy),preset:{heavy},show:['view']}},
  q:s=>story(s)+' Choose a profile that misses most of its time.',
  solved:(s,c)=>!profile({...c,...s.preset}).most,
  answer:s=>({view:wrong(s.heavy)}),
  why:s=>s.heavy==='wait'?'<kbd>CPU samples</kbd> are taken only while the request runs, so the long wait leaves no trace.':'<kbd>Waits</kbd> records only the time the request is blocked, so all the running is missing.',
  real:'A quiet CPU graph does not mean a fast request.'},
};
export const figures={wait:{heavy:'wait',view:'cpu',show:['view']}};
export const button='Run the request';
export const settings=s=>shown([choices('view','Record',{cpu:'CPU samples',off:'Waits'})],s);
const X=i=>(i-2)*1.7;
export function timeline(g,c){
 c={...c,...c.preset};
 const r=profile(c),kinds=slots[c.heavy],cpu=c.view==='cpu';
 kinds.forEach((k,i)=>{
  g.slab(X(i),-.9,1.55,3.2,k==='work'?C.sky:C.gold,.2);
  g.slab(X(i),3.5,1.55,2,C.mist,.14);
 });
 const first_=k=>kinds.indexOf(k);
 g.label('CPU runs',X(first_('work')),0,-4.3);
 g.label('Waits',X(2),0,-4.3);
 g.label('Profile',0,0,5.5);
 const watch=clock(g,3.4,-4.8,{r:.8});
 const who=g.person(X(0),.4,C.purple);who.position.y=.2;
 const take=(from,to,a)=>{
  place(g,who,X(to),.2,.4,a);if(a)watch.turn(700,to-from+1);
  for(let i=from;i<=to;i++)if(r.seen[i]){
   const p=page(g,X(i),.75,a?-.4:3.5,kinds[i]==='work'?C.blue:C.gold,{w:1.05,h:1.2,ink:C.white});
   place(g,p,X(i),.75,3.5,a);
  }
 };
 const first=cpu?'This profile records only while the CPU runs the request. Watch which time it keeps.'
  :'This profile records only while the request waits. Watch which time it keeps.';
 const task=tasks[c.task],long=c.heavy==='wait';
 return steps(r,task?task.solved(c,c):r.most,first,[
  a=>{take(0,0,a);return cpu?'The request runs. The profiler records a sample.':'The request runs. Nothing is recorded.'},
  a=>{take(1,3,a);
   return long?(cpu?'It waits a long time for a lock. A CPU profiler takes no sample.':'It waits a long time for a lock. The wait is recorded.')
    :(cpu?'It runs, waits briefly, runs. Only the running is sampled.':'It runs, waits briefly, runs. Only the short wait is recorded.')},
  a=>{take(4,4,a);return 'The profile covers '+r.n+' of 5 time slots. '+(r.most?'Most of the time is visible.':'Most of the time is missing.')},
 ],1300);
}
export const miss={
 fix:(s,c)=>{const k={...c,...s.preset};return profile(k).most?'':k.heavy==='wait'?'CPU samples are taken only while code runs. The long wait for the lock never appears in them.':'Wait records skip running code, and this request spends almost all its time running.'},
 break:(s,c)=>{const k={...c,...s.preset};return !profile(k).most?'':k.heavy==='wait'?'Recording waits catches the long lock wait, so the profile covers most of the time.':'CPU samples catch all the running, so the profile covers most of the time.'},
};
