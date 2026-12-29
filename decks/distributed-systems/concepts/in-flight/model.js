import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {database,clock,badge} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const need=a?12:3,capacity=b?8:4,active=d?Math.min(need,3):Math.min(need,capacity),full=!d&&need>=capacity,ok=!!a&&!b&&!!d;
 return {ok,fine:!full,summary:full?'Pool full at unchanged traffic':d?(a?'Slow, but only three at work':'Fast calls never reach the limit'):'Fast calls leave room',steps:[{name:'Arrivals',text:'same rate',bad:false},{name:'In progress',text:active+' / '+capacity+' slots',bad:full},{name:'New requests',text:d?'limited':full?'waiting':'can enter',bad:full}]};
}
export const spec={
 "controls": [
  {
   "name": "Dependency",
   "values": [
    "fast",
    "slow"
   ]
  },
  {
   "name": "Pool",
   "values": [
    "normal",
    "larger"
   ]
  },
  {
   "name": "Admission",
   "values": [
    "unbounded",
    "limit active"
   ]
  }
 ],
 "context": [
  "Same incoming traffic",
  "Same request arrival rate"
 ],
 "fixQ": [
  "Demonstrate slowdown at constant traffic, but bound active work without merely enlarging the pool.",
  "Demonstrate slowdown at constant traffic, but bound active work without merely enlarging the pool."
 ],
 "breakQ": [
  "Make the larger pool fill at unchanged traffic when the dependency slows.",
  "Keep the normal pool size, but make it fill solely by slowing the dependency."
 ],
 "fixWhy": "At unchanged arrival rate, slower completion keeps work in progress longer. Bound active work or fix the slow dependency; a larger pool only delays filling.",
 "breakWhy": "Arrivals need not increase. Each slow request holds a slot longer, so a larger pool also fills if enough slow work is admitted.",
 "real": "Slower requests keep slots longer. Limit active admissions or restore dependency speed; enlarging the pool only delays saturation."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===1&&c.v2===0&&c.v1===(c.variant===0?1:0);
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// A steady beat of requests, a pool of places, and the database that frees a place when it answers. Nothing else changes: only how long a place stays taken.
const Z=-.6,BEATS=12,DB=[4.1,-3.2];
const seats=c=>c.v1?8:4;
const seat=(c,i)=>[-1+(i%4)*1.05-(0),.5,Z+(c.v1?(Math.floor(i/4)-.5)*1.15:0)];
function draw(k,c){
 const pool=k.slab(.58,Z,4.6,c.v1?2.7:1.6,C.pale);
 for(let i=0;i<seats(c);i++){const [x,,z]=seat(c,i);k.slab(x,z,.85,.9,C.white,.28)}
 const db=database(k,...DB,c.v0?C.gold:C.blue),hand=clock(k,DB[0],DB[1]+1.9,{r:.55});
 k.link([-5,Z],[-1.9,Z],C.floor,.7);k.link([2.9,Z],[5.2,Z],C.floor,.7);
 let gate;if(c.v2){gate=k.group(-2.2,0,Z);for(const d of [-.7,.7])k.box(gate,.2,1.2,.2,.05,k.mat(C.dark),0,.6,d);gate.m=k.mat(C.blue);k.box(gate,.24,.24,1.6,.05,gate.m,0,1.25,0);k.label('3 at most',-2.2,2.1,Z,'')}
 k.label(c.v0?'slow':'fast',DB[0],1.7,DB[1],c.v0?'pill gold':'');
 return {pool,db,hand};
}
async function act(k,c,{pool,db,hand}){
 const n=seats(c),taken=Array(n).fill(null),life=c.v0?99:3;let queue=0,away=0,out=0;
 hand.turn(BEATS*230,c.v0?.5:4);
 for(let t=0;t<BEATS;t++){
  taken.forEach((b,i)=>{if(b&&t-b.since>=life){taken[i]=null;b.m.color.set(C.green);const to=out++;k.move(b,[3.3+to%4*.5,.5,Z+Math.floor(to/4)*.5],260,.3)}});
  const b=k.ball(-5,.5,Z,C.white,.27),active=taken.filter(Boolean).length,free=taken.indexOf(null);
  if(c.v2&&active>=3){const x=away++;k.move(b,[-2.7,.5,Z],160).then(()=>{b.m.color.set(C.mute);return k.move(b,[-4.6+x%5*.6,.27,Z+1.6+Math.floor(x/5)*.6],220,.4)}).catch(()=>{})}
  else if(free>=0){b.since=t;taken[free]=b;k.move(b,seat(c,free),200,.4)}
  else{const x=queue++;k.move(b,[-2.3-x%5*.55,.4+Math.floor(x/5)*.5,Z],200);b.m.color.set(C.red)}
  await k.wait(230);
 }
 const full=!taken.includes(null);
 if(full){k.tint(pool.m,C.red);taken.forEach(b=>k.shake(b));k.label('pool full',.58,0,Z+(c.v1?1.9:1.4),'pill bad')}
 else{k.tint(pool.m,C.green);if(away)k.label(away+' turned away',-3.4,0,Z+2.9,'pill off')}
 await k.wait(400);
 return judge(c);
}
export const room=0.04;   // the run ends lower than the scene before it
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
