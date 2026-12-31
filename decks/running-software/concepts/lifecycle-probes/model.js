// A new copy of a service replaces an old one. rule: when a copy gets customers.
// 'running': as long as its process runs. 'ready': only while it says it is ready and is not stopping.
// 'restart': like 'ready', but a copy that is not ready yet is restarted, so it starts loading again and again.
import {C} from '../../../../cards/stage.js';
export function swap(c){
 const early=c.rule==='running',stuck=c.rule==='restart',failed=early?2:0;
 return {early,stuck,failed,fine:!early&&!stuck};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const LOADS=['price list','street map','search index'];
const told=s=>'A new copy must load its '+(s.loads||LOADS[0])+' before it can serve. It will replace the old copy.';
export const tasks={
 fix:{
  make(r){return {task:'fix',loads:pick(r,LOADS),rule:pick(r,['running','restart']),show:['rule']}},
  q:s=>told(s)+' Choose the rule, so that no customer fails and the new copy takes over.',
  solved:(s,c)=>swap(c).fine,
  answer:()=>({rule:'ready'}),
  why:()=>'With <kbd>Rule</kbd> at <kbd>Ready</kbd>, the new copy gets customers only once loaded, and the old one gets no new ones while it finishes.',
  real:'A readiness check decides who gets traffic. A liveness check decides what gets restarted. A copy that is loading is not broken.'},
 break:{
  make(r){const aim=pick(r,['fail','stuck']);return {task:'break',aim,loads:pick(r,LOADS),rule:'ready',show:['rule']}},
  q:s=>told(s)+(s.aim==='fail'?' Make a customer fail.':' Make the new copy never finish loading.'),
  solved:(s,c)=>s.aim==='fail'?swap(c).failed>0:swap(c).stuck,
  answer:s=>({rule:s.aim==='fail'?'running':'restart'}),
  why:s=>s.aim==='fail'?'With <kbd>Rule</kbd> at <kbd>Running</kbd>, a running process gets customers while it is still loading, and again while it is stopping.'
   :'With <kbd>Rule</kbd> at <kbd>Restart</kbd>, every restart throws the loading away, so the copy starts over and is never ready.',
  real:'Running is not the same as able to serve, and restarting a slow starter only makes it slower.'},
};
export const figures={swap:{rule:'running',show:['rule']}};
export const button='Replace the old copy';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('rule','Rule',{running:'Running',ready:'Ready',restart:'Restart'})],s);

// Two counters side by side. The new copy stacks its boxes while customers walk up from the front.
export function timeline(g,c){
 const r=swap(c),N=-2.3,O=2.3,BACK=-4,COUNTER=-1.6;
 const workers=[N,O].map(x=>{g.slab(x,COUNTER,2.6,1.2,C.wood,.6);return g.person(x,BACK+.6,C.blue)});
 g.label('New copy',N,3,BACK);g.label('Old copy',O,3,BACK);
 let boxes=[];
 const load=(n,a)=>{for(let i=0;i<n;i++){const o=brick(g,N-1.6,.35+boxes.length*.72,BACK+.6,.7,.7,.7,C.gold);if(a)g.hop(o);boxes.push(o)}};
 load(1,false);
 const customer=(x,z,col)=>g.person(x,z,col);
 const b=customer(O,.2,C.cyan);                       // already being served by the old copy
 const a1=customer(0,6,C.purple),a2=customer(0,7.6,C.pink);
 const go=(p,x,a,z=.2)=>place(g,p,x,0,z,a);
 const served=(p,a)=>{p.m.color.set(C.green);go(p,p.position.x<0?-3.9:3.9,a,3.2)};
 const lost=(p,a)=>{p.m.color.set(C.red);cross(g,p===a1?N:O,2.4,.2,1.1);if(a)g.shake(p)};
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.fine,'The new copy is still loading. Watch where the customers go.',[
  a=>{
   if(r.early){go(a1,N,a);lost(a1,a);return 'It runs, so it gets a customer, who fails.'}
   served(b,a);go(a1,O,a);
   if(r.stuck){boxes.forEach(o=>g.remove(o));boxes=[];load(1,a);return 'It is not ready, so it is restarted and loads from zero.'}
   load(2,a);return 'It is not ready, so the old copy serves.';
  },
  a=>{
   if(r.stuck){served(a1,a);go(a2,O,a);boxes.forEach(o=>g.remove(o));boxes=[];load(1,a);return 'Restarted again: it never gets to the end.'}
   load(3-boxes.length,a);workers[0].m.color.set(C.green);
   if(r.early){served(b,a);go(a2,O,a);return 'The old copy is told to stop, but still gets a new customer.'}
   served(a1,a);go(a2,N,a);
   return 'Ready: new customers go there, and the old copy finishes its own.';
  },
  a=>{
   if(r.stuck){served(a2,a);workers[0].m.color.set(C.red);if(a)g.shake(workers[0]);return 'No customer failed, but the old copy can never be replaced.'}
   place(g,workers[1],O+1.8,0,BACK-.6,a);workers[1].m.color.set(C.off);
   if(r.early){lost(a2,a);return 'The old copy exits mid-request. Two customers failed.'}
   served(a2,a);
   return 'The old copy exits with nothing unfinished. Nobody failed.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>({running:'A running process got customers while loading and while stopping, so requests failed at both ends of the swap.',
  restart:'Each failed readiness check restarted the copy, which threw its loading away, so it never became ready.'})[c.rule]||'',
 break:(s,c)=>s.aim==='fail'
  ?'Customers went only to copies that could finish their request, so nobody failed.'
  :c.rule==='running'?'The copy was left to finish loading, although it got customers too early.':'The new copy was left in peace, so it finished loading and took over.',
};
