import {C} from '../../../../cards/stage.js';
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
export const {tasks,figures,button,settings:states}=traceModel(spec);
import {steps,options,place} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
export const settings=()=>[
 options('v0','Database',['Fast','Slow']),options('v1','Pool',['4 slots','8 slots']),options('v2','Limit',['None','3 at once'])
];
// One request arrives per step. A slot stays taken until the database has answered.
export function timeline(g,c){
 const r=simulate(c),cap=c.v1?8:4,life=c.v0?99:3,Z=-2,taken=Array(cap).fill(null),spot=i=>[-1.7+(i%4)*1.25,Z+Math.floor(i/4)*1.4];
 for(let i=0;i<cap;i++){const [x,z]=spot(i);g.slab(x,z,1.12,1.15,C.mist)}
 database(g,4.4,Z,c.v0?C.gold:C.sky);g.label('Database',4.4,0,Z+1.6);
 const used=g.label('',.17,0,Z+(c.v1?2.6:1.2));
 let away=0,wait=0,done=0;
 const left=g.label('0 done',4.4,0,1.2),aside=g.label('',-4.2,0,2.9),busy=()=>taken.filter(Boolean).length;
 used.set('0 of '+cap+' in use');
 const events=Array.from({length:12},(_,t)=>a=>{
  taken.forEach((b,i)=>{if(b&&t-b.since>=life){taken[i]=null;done++;b.m.color.set(C.green);if(a)g.move(b,[4.4,1.4,Z],350,.5).then(()=>g.remove(b),()=>{});else g.remove(b)}});
  const b=g.ball(-5,.55,Z,C.blue,.34),free=taken.indexOf(null);let say;
  if(c.v2&&busy()>=3){b.m.color.set(C.mute);place(g,b,-1.95+away++*.68,.35,2.9,a);aside.set('Turned away');say='Three are at work, so request '+(t+1)+' is turned away at once.'}
  else if(free<0){b.m.color.set(C.red);place(g,b,-1.95+wait++*.68,.35,2.9,a);aside.set('Waiting');say='Request '+(t+1)+' finds no free slot and has to wait.'}
  else{const [x,z]=spot(free);b.since=t;taken[free]=b;place(g,b,x,.55,z,a);say='Request '+(t+1)+' takes a slot'+(c.v0?' and keeps it.':'. Older ones leave soon.')}
  used.set(busy()+' of '+cap+' in use');left.set(done+' done');return say;
 });
 events.push(()=>!r.fine?'The pool is full. No more requests came than before, but each one kept its slot longer.':
  c.v0?'Only three slow requests are at work. The others got a quick no.':'Fast answers free the slots in time, so the pool never fills.');
 return steps(r,r.fine,'Requests arrive at a steady pace. Will the pool fill up?',events,520);
}
