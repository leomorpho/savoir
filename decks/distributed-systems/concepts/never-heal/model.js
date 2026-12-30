// The errors-that-never-heal model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const causes={
 busy:{t:'Server busy',heals:true},reset:{t:'Link dropped',heals:true},down:{t:'Restarting',heals:true},
 address:{t:'Bad address',heals:false},permission:{t:'No permission',heals:false},credit:{t:'No credit left',heals:false}};
export const GOOD=3,STUCK=5;   // good orders waiting behind; tries shown before we give up watching
// One choice per failing request, front of the line first: 1 retries until it works, 0 sets it aside.
const retry=(c,i)=>c['r'+i]??c.r?.[i];
export function work(c){
 const kinds=c.requests??c.kinds;
 const ev=[];let lost=0,calls=0,stuck=false;
 for(let i=0;i<kinds.length&&!stuck;i++){
  const {heals}=causes[kinds[i]],again=retry(c,i),n=!again?1:heals?2:STUCK,ok=!!again&&heals;
  for(let k=0;k<n;k++){calls++;ev.push({i,ok:ok&&k===n-1})}
  if(!again){ev.push({i,end:'aside'});if(heals)lost++}else if(ok)ev.push({i,end:'done'});else stuck=true;
 }
 if(!stuck)ev.push({end:'good'});
 return {ev,calls,lost,stuck};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const heal=['busy','reset','down'],never=['address','permission','credit'];
const pair=(r,passingFirst)=>{const kinds=[pick(r,heal),pick(r,never)];return passingFirst?kinds:kinds.reverse()};
const right=s=>Object.fromEntries(s.requests.map((k,i)=>['r'+i,+causes[k].heals]));
const showPair=['r0','r1'];
export const tasks={
 sort:{
  make(r){const requests=pair(r,r()<.5),start=+(r()<.5);return {task:'sort',requests,r0:start,r1:start,show:showPair}},
  q:()=>'A worker takes two failed requests in order, then the good orders. Choose Retry or Set aside for each failure so that:',
  goals:[
   {t:'each request that can still succeed gets another try',ok:c=>c.requests.every((k,i)=>!causes[k].heals||retry(c,i))},
   {t:'the good orders behind get through',ok:c=>!work(c).stuck}],
  solved:(s,c)=>tasks.sort.goals.every(g=>g.ok(c)),
  answer:right,
  why(s){const name=h=>causes[s.requests.find(k=>causes[k].heals===h)].t;
   return name(true)+' can pass on its own. Use Retry. '+name(false)+' needs someone to fix it. Use Set aside.'},
  real:'A worker can move failed messages to a separate line for someone to check. The rest of the work can go on.'},
 break:{
  make(r){const aim=pick(r,['both','soon']),requests=pair(r,aim==='both'||r()<.5);
   const s={task:'break',aim,requests,show:showPair};return {...s,...right(s)}},
  q:s=>s.aim==='both'?'Two requests fail. Give up on one that would have worked and leave the good orders stuck.'
   :'Two requests fail. Give up on one that would have worked, but let the good orders through.',
  solved(s,c){const o=work(c);return o.lost>0&&o.stuck===(s.aim==='both')},
  answer:s=>({r0:0,r1:+(s.aim==='both')}),
  why:s=>s.aim==='both'?'Set aside the first request. A retry would have worked. Choose <kbd>Retry</kbd> for the second, and it blocks everything behind it.'
   :'Choose <kbd>Set aside</kbd> for both. The good orders go through, but a person has to handle the request that would have worked on a retry.',
  real:'Retry a fault that can pass. If it needs someone to act, send it to that person so later requests can go through.'},
};
export const figures={
 all:{requests:['busy','address','permission'],r0:1,r1:1,r2:0,show:['r1']},
 none:{requests:['address','busy','permission'],r0:0,r1:0,r2:0,show:['r1']},
};
export const button='Work through the line';
import {steps,place,shown} from '../../../../cards/steps.js';
export const settings=s=>shown(s.requests.map((k,i)=>['r'+i,causes[k].t,[[1,'Retry'],[0,'Set aside']]]),s);
export function timeline(g,c){
 const r=work(c),kinds=c.requests,QX=-3.8,QZ=i=>-.6+i*1.65,DONE=[3.6,-2.6],ASIDE=[3.6,1.6],WORK=[-1.2,-3.2];
 const worker=g.rack(QX,-3.3,C.blue);g.slab(QX,2.1,1.9,6.6,C.mist,.12);g.slab(...WORK,1.7,1.3,C.mist,.12);
 g.slab(...DONE,3,1.8,C.mist);g.slab(...ASIDE,3,1.8,C.mist);
 g.label('Done',DONE[0],0,-1.2);g.label('For a person',ASIDE[0],0,3);
 const tries=g.label('',WORK[0],0,-1.9);
 const reqs=kinds.map((k,i)=>{const o=g.slab(QX,QZ(i),1.4,1,C.white,.5);o.name=g.label(causes[k].t,-.9,0,QZ(i));return o});
 const good=[0,1,2].map(i=>g.slab(QX-.55+i*.55,QZ(kinds.length),.42,.8,C.white,.5));g.label('Good orders',-.9,0,QZ(kinds.length));
 let at=-1,n=0,done=0,aside=0;
 const events=r.ev.map(e=>a=>{
  if(e.end==='good'){good.forEach((o,i)=>{place(g,o,DONE[0]+.2+i*.5,.22,DONE[1],a);o.m.color.set(C.green)});return 'The line is clear, so the good orders get through.'}
  const b=reqs[e.i],name=causes[kinds[e.i]].t;
  if(e.end==='done'){place(g,b,DONE[0]-.7,.22+done++*.5,DONE[1],a);tries.set('');return 'The retry worked. The request goes to Done.'}
  if(e.end==='aside'){b.scale.setScalar(.75);b.m.color.set(C.mute);place(g,b,ASIDE[0]-.9+aside++*.9,.22,ASIDE[1],a);b.name.set(name,'dim');tries.set('');return 'The worker sets this request aside for a person.'}
  if(at!==e.i){at=e.i;n=0;place(g,b,WORK[0],.14,WORK[1],a)}
  n++;b.m.color.set(e.ok?C.green:C.red);tries.set('Try '+n);if(a&&!e.ok)g.shake(b);
  return 'Try '+n+(e.ok?' works.':n>2?' fails the same way.':' fails.');
 });
 events.push(()=>{if(r.stuck){worker.lamp('bad');good.forEach(o=>o.m.color.set(C.red))}
  return r.stuck?'This request can never work, and everything behind it waits.'+(r.lost?' One that would have worked was given up.':''):r.lost?'The line moved, but a request that would have worked was given up.':'What could heal was retried. What could not was set aside.'});
 const fixed=kinds.flatMap((k,i)=>c.show.includes('r'+i)?[]:[causes[k].t+(retry(c,i)?' gets a retry':' goes to a person')]);
 const first=c.task?'The worker tries each request in order. The good orders are last.':fixed.join('. ')+'.';
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.stuck&&!r.lost,first,events,850);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 break:(s,c)=>{
  const o=work(c),all=c.r0&&c.r1,none=!c.r0&&!c.r1;
  if(s.aim==='both'&&none)return 'You gave up a request that would have worked, but setting both aside let the good orders through. They had to stay stuck.';
  if(all)return o.stuck?'Nothing that could work was given up. The request that can never work was retried forever, so the line is just stuck.':'';
  return o.stuck?(o.lost?'':'The worker is stuck on the first request, so it never reached the second one. Nothing that could work was given up.'):o.lost?'':'You retried what could pass and set aside what could not. That is the healthy setup: no work was lost and nobody was blocked.';
 },
};
