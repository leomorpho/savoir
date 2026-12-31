// Six customers arrive at once. A worker serves two in each turn, and a customer gives up after two turns.
// plan: 'scale' one worker, and another is started when the line grows (it needs two turns to be ready).
// 'spare' a second worker is always there, also on quiet days. 'limit' only four are let in.
import {C} from '../../../../cards/stage.js';
export function rush(c){
 const served={scale:4,spare:6,limit:4}[c.plan];
 return {served,lost:c.plan==='scale'?2:0,refused:c.plan==='limit'?2:0,idle:c.plan==='spare'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const PLACES=['ticket office','bakery','post office'];
const told=s=>'Six customers rush into a '+(s.place||PLACES[0])+'. A new worker needs time to get ready.';
export const tasks={
 fix:{
  make(r){const need=pick(r,['all','cheap']);return {task:'fix',need,place:pick(r,PLACES),plan:'scale',show:['plan']}},
  q:s=>told(s)+(s.need==='all'?' Every customer must be served, and the owner accepts paying for quiet days.'
   :' The owner will not pay a worker to sit idle. Nobody who is let in may give up.')+' Choose the plan.',
  solved:(s,c)=>{const r=rush(c);return s.need==='all'?r.served===6:!r.idle&&!r.lost},
  answer:s=>({plan:s.need==='all'?'spare':'limit'}),
  why:s=>s.need==='all'?'Only a worker who is already there can serve the whole rush. <kbd>Plan</kbd> at <kbd>Spare</kbd> pays for that on quiet days.'
   :'With <kbd>Plan</kbd> at <kbd>Limit</kbd>, two are told at once to come back later, and the four inside are all served. No idle worker is paid.',
  real:'Autoscaling is for load that stays. A sudden burst is met by spare capacity or by refusing work.'},
 break:{
  make(r){const aim=pick(r,['late','idle']);return {task:'break',aim,place:pick(r,PLACES),plan:'limit',show:['plan']}},
  q:s=>told(s)+(s.aim==='late'?' Make a customer give up although a second worker is called.':' Serve all six, and see what that costs on a quiet day.'),
  solved:(s,c)=>s.aim==='late'?rush(c).lost>0:rush(c).served===6,
  answer:s=>({plan:s.aim==='late'?'scale':'spare'}),
  why:s=>s.aim==='late'?'With <kbd>Plan</kbd> at <kbd>Scale</kbd>, the second worker is called when the line appears and is ready only after people have left.'
   :'With <kbd>Plan</kbd> at <kbd>Spare</kbd>, the second worker is there at once, and is also paid when nobody comes.',
  real:'Noticing the burst, starting an instance and getting it ready all take time. Capacity counts only once it is ready.'},
};
export const figures={rush:{plan:'scale',show:['plan']}};
export const button='Start the rush';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export const settings=s=>shown([choices('plan','Plan',{scale:'Scale',spare:'Spare',limit:'Limit'})],s);

// Back: the counter. Front: the line, in two columns. The second worker comes from the far corner.
export function timeline(g,c){
 const r=rush(c),X=[-1.4,1.4],COUNTER=-2.6,WORK=-4.3;
 g.slab(0,COUNTER,5.2,1.1,C.wood,.6);
 g.person(X[0],WORK,C.blue);
 g.label('Workers',0,3,WORK);
 const second=c.plan==='spare'?g.person(X[1],WORK,C.blue):null;
 const coins=()=>g.disc(3.2,0,WORK,.45,.25,C.gold);
 if(second)coins();
 const line=[0,1,2,3,4,5].map(i=>g.person(X[i%2],-.2+Math.floor(i/2)*2.3,C.purple));
 let late=null;
 const serve=(i,a)=>{line[i].m.color.set(C.green);place(g,line[i],i%2?3.6:-3.6,0,i<2?-.2:i<4?2.6:5.2,a)};
 const task=tasks[c.task];
 const ok=task?task.solved(c,c):!r.lost;
 return steps(r,ok,'Six customers rush in. Each worker serves two per turn.',[
  a=>{
   serve(0,a);serve(1,a);
   if(c.plan==='scale'){late=g.person(3.9,-6.4,C.gold);if(a)g.hop(late);return 'The line grows, so a second worker is called.'}
   if(c.plan==='spare'){serve(2,a);serve(3,a);return 'Two workers are there already and serve four.'}
   for(const i of [4,5]){line[i].m.color.set(C.gold);place(g,line[i],i%2?2.6:-2.6,0,7,a)}
   return 'The door lets in four. Two are asked to come back later.';
  },
  a=>{
   if(c.plan==='spare'){serve(4,a);serve(5,a);return 'They serve the last two.'}
   serve(2,a);serve(3,a);
   if(c.plan==='limit')return 'The one worker serves the other two inside.';
   for(const i of [4,5]){line[i].m.color.set(C.red);place(g,line[i],i%2?2.6:-2.6,0,7,a);if(a)g.shake(line[i])}
   return 'The new worker is still getting ready. Two customers give up.';
  },
  a=>{
   if(c.plan==='scale'){place(g,late,X[1],0,WORK,a);late.m.color.set(C.blue);coins();return 'The second worker is ready after the rush has gone. Two customers were lost.'}
   if(c.plan==='spare')return 'All six served. The second worker is paid on quiet days too.';
   return 'Four served and nobody waited in vain, but two were turned away.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>({scale:'The second worker was called only when the line had formed, and was ready after two customers had given up.',
  spare:'The rush was served, but a second worker now sits idle on quiet days, which the owner will not pay for.',
  limit:'Two customers were turned away at the door. The owner asked for every customer to be served.'})[c.plan]||'',
 break:(s,c)=>s.aim==='late'
  ?(c.plan==='spare'?'The second worker was already there, so nobody had to wait long enough to give up.':'No second worker was called. Two were turned away at the door and nobody gave up.')
  :'Not all six were served. Think about what must already be there when a rush starts.',
};
