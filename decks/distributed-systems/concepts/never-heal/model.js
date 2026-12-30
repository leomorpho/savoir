// The errors-that-never-heal model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const causes={
 busy:{t:'Server busy',heals:true},reset:{t:'Link dropped',heals:true},down:{t:'Restarting',heals:true},
 address:{t:'Bad address',heals:false},permission:{t:'No permission',heals:false},credit:{t:'No credit left',heals:false}};
export const GOOD=3,STUCK=5;   // good orders waiting behind; tries shown before we give up watching
// kinds = the cause of each failing request, front of the line first. r = 1: retry until it works, 0: set it aside.
export function work({kinds,r}){
 const ev=[];let lost=0,calls=0,stuck=false;
 for(let i=0;i<kinds.length&&!stuck;i++){
  const {heals}=causes[kinds[i]],n=!r[i]?1:heals?2:STUCK,ok=!!r[i]&&heals;
  for(let k=0;k<n;k++){calls++;ev.push({i,ok:ok&&k===n-1})}
  if(!r[i]){ev.push({i,end:'aside'});if(heals)lost++}else if(ok)ev.push({i,end:'done'});else stuck=true;
 }
 if(!stuck)ev.push({end:'good'});
 return {ev,calls,lost,stuck};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const heal=['busy','reset','down'],never=['address','permission','credit'];
// three different causes in a random order; mix says which places heal
const kindsFor=(r,mix)=>{const h=[...heal],n=[...never];return [...mix].map(m=>{const a=m==='h'?h:n;return a.splice(Math.floor(r()*a.length),1)[0]})};
const right=k=>k.map(x=>+causes[x].heals);
export const tasks={
 sort:{
  make(r){const kinds=kindsFor(r,pick(r,['hnn','nhn','nnh','hhn','hnh','nhh'])),a=right(kinds).join();
   let s=[1,1,1];if(r()<.5){s=[0,0,0]}if(s.join()===a)s=[0,0,0];return {kinds,r:s}},
  q:()=>'Three requests fail in a line that is handled in order. Retry or set aside each one so that:',
  goals:[
   {t:'no request that could still succeed is given up',ok:c=>c.kinds.every((k,i)=>!causes[k].heals||c.r[i])},
   {t:'the good orders behind get through',ok:c=>!work(c).stuck}],
  solved:(s,c)=>tasks.sort.goals.every(g=>g.ok(c)),
  answer:s=>({r:right(s.kinds)}),
  why(s){const list=h=>s.kinds.filter(k=>causes[k].heals===h).map(k=>causes[k].t.toLowerCase()).join(' and ');
   return 'Retry what can pass by itself: '+list(true)+'. Set aside what stays until somebody changes something: '+list(false)+'. Retrying that only repeats the failure.'},
  real:'Workers that read a queue in order need a rule for each kind of error. Failed messages go to a separate queue, and somebody has to look at it.'},
 break:{
  make(r){const aim=pick(r,['both','soon']),kinds=kindsFor(r,pick(r,aim==='both'?['hnn','hhn','hnh','nhn']:['hnn','nhn','nnh','hhn','hnh','nhh']));
   return {aim,kinds,r:right(kinds)}},
  q:s=>s.aim==='both'?'Do both kinds of harm in one run: give up on a request that would have worked, and leave the good orders stuck.'
   :'Give up on a request that would have worked, while the good orders still get through.',
  solved(s,c){const o=work(c);return o.lost>0&&o.stuck===(s.aim==='both')},
  answer(s){const i=s.kinds.findIndex(k=>causes[k].heals),j=s.kinds.findIndex((k,n)=>n>i&&!causes[k].heals),r=right(s.kinds);r[i]=0;if(s.aim==='both')r[j]=1;return {r}},
  why:s=>s.aim==='both'?'The request that was set aside would have worked a moment later. The one that was retried can never work, and everything behind it waits. It has to stand behind the other in the line, or that one is never reached.'
   :'A request that could heal was set aside on its first failure. The line moves, but a person now has to do by hand what a short wait would have done.',
  real:'One retry rule for every error does both harms at once: too few tries for a passing fault, endless tries for a broken request.'},
};
export const figures={
 all:{kinds:['busy','address','permission'],r:[1,1,1]},
 none:{kinds:['address','busy','permission'],r:[0,0,0]},
};
export const button='Work through the line';
import {steps,place} from '../../../../cards/steps.js';
export const settings=s=>s.kinds.map((k,i)=>['r',causes[k].t,[[1,'Retry'],[0,'Set aside']],{at:i}]);
export function timeline(g,c){
 const r=work(c),QX=-3.8,QZ=i=>-.6+i*1.65,DONE=[3.6,-2.6],ASIDE=[3.6,1.6],WORK=[-1.2,-3.2];
 const worker=g.rack(QX,-3.3,C.blue);g.slab(QX,2.1,1.9,6.6,C.mist,.12);g.slab(...WORK,1.7,1.3,C.mist,.12);
 g.slab(...DONE,3,1.8,C.mist);g.slab(...ASIDE,3,1.8,C.mist);
 g.label('Done',DONE[0],0,-1.2);g.label('For a person',ASIDE[0],0,3);
 const tries=g.label('',WORK[0],0,-1.9);
 const reqs=c.kinds.map((k,i)=>{const o=g.slab(QX,QZ(i),1.4,1,C.white,.5);o.name=g.label(causes[k].t,-.9,0,QZ(i));return o});
 const good=[0,1,2].map(i=>g.slab(QX-.55+i*.55,QZ(3),.42,.8,C.white,.5));g.label('Good orders',-.9,0,QZ(3));
 let at=-1,n=0,done=0,aside=0;
 const events=r.ev.map(e=>a=>{
  if(e.end==='good'){good.forEach((o,i)=>{place(g,o,DONE[0]+.2+i*.5,.22,DONE[1],a);o.m.color.set(C.green)});return 'The line is clear, so the good orders get through.'}
  const b=reqs[e.i],name=causes[c.kinds[e.i]].t;
  if(e.end==='done'){place(g,b,DONE[0]-.7,.22+done++*.5,DONE[1],a);tries.set('');return name+': it healed by itself, and the retry worked.'}
  if(e.end==='aside'){b.scale.setScalar(.75);b.m.color.set(C.mute);place(g,b,ASIDE[0]-.9+aside++*.9,.22,ASIDE[1],a);b.name.set(name,'dim');tries.set('');return name+': set aside for a person.'}
  if(at!==e.i){at=e.i;n=0;place(g,b,WORK[0],.14,WORK[1],a)}
  n++;b.m.color.set(e.ok?C.green:C.red);tries.set('Try '+n);if(a&&!e.ok)g.shake(b);
  return name+': try '+n+(e.ok?' works.':n>2?' fails in just the same way.':' fails.');
 });
 events.push(()=>{if(r.stuck){worker.lamp('bad');good.forEach(o=>o.m.color.set(C.red))}
  return r.stuck?'This request can never work, and everything behind it waits.'+(r.lost?' One that would have worked was given up.':''):r.lost?'The line moved, but a request that would have worked was given up.':'What could heal was retried. What could not was set aside.'});
 return steps(r,!r.stuck&&!r.lost,'One worker takes the requests in order. Which ones are worth another try?',events,850);
}
