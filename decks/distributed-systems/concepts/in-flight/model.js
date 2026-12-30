import {C} from '../../../../cards/stage.js';
import {steps,options,shown,place} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';

const ARRIVALS=12,LIMITS=[Infinity,3,7];
export function simulate({v0,v1,v2,slots=v1?8:4,target}){
 const slow=target==='fix'||!!v0,life=slow?ARRIVALS:3,limit=LIMITS[v2];
 const active=Math.min(life,slots,limit),full=active===slots;
 return {slots,slow,life,limit,active,full,waiting:limit>slots&&life>slots};
}
export const tasks={
 fix:{
  make:r=>({target:'fix',slots:r()<.5?4:8,v0:1,v2:0,show:['v2']}),
  q:s=>'The database is slow and the pool has '+s.slots+' slots. Keep one slot free while letting as many requests start as you can.',
  solved:(s,c)=>simulate({...s,v2:c.v2}).active===s.slots-1,
  answer:s=>({v2:s.slots===4?1:2}),
  why:s=>'Set <kbd>Limit</kbd> to <kbd>'+(s.slots-1)+'</kbd>. That leaves one slot free and turns extra requests away before they take a slot.',
  real:'When a database slows down, a limit on work at once can leave room for other requests. A larger pool can leave more requests waiting on the same slow database.'},
 break:{
  make:r=>({target:'break',slots:r()<.5?4:8,v0:0,v2:0,show:['v0','v2']}),
  q:s=>'One request arrives at each step and the pool has '+s.slots+' slots. Make the pool fill up and leave a request waiting for a slot.',
  solved:(s,c)=>simulate({...s,v0:c.v0,v2:c.v2}).waiting,
  answer:()=>({v0:1,v2:0}),
  why:s=>'With <kbd>Database speed</kbd> set to <kbd>Slow</kbd>, each request keeps its slot. With <kbd>Limit</kbd> set to <kbd>None</kbd>, all '+s.slots+' slots fill and later requests wait.',
  real:'Check both how many requests arrive and how long each takes. A full pool can come from slower answers at the same traffic.'},
};
export const figures={
 trace:{slots:4,v0:0,v2:0,show:['v0']},
 limit:{slots:4,v0:1,v2:0,show:['v2']},
};
export const button='Run';
export const settings=s=>shown([
 options('v0','Database speed',['Fast','Slow']),
 options('v1','Pool',['4 slots','8 slots']),
 options('v2','Limit',s.target?['None','3','7']:['None','3'])
],s);
// One request arrives per step. A slot stays taken until the database has answered.
export function timeline(g,c){
 const r=simulate(c),{slots:cap,life,slow,limit}=r,Z=-2,taken=Array(cap).fill(null),spot=i=>[-1.7+(i%4)*1.25,Z+Math.floor(i/4)*1.4];
 for(let i=0;i<cap;i++){const [x,z]=spot(i);g.slab(x,z,1.12,1.15,C.mist)}
 database(g,4.4,Z,slow?C.gold:C.sky);g.label('Database',4.4,0,Z+1.6);
 const used=g.label('',.17,0,Z+(cap===8?2.6:1.2));
 let away=0,wait=0,done=0;
 const left=g.label('0 done',4.4,0,1.2),aside=g.label('',-4.2,0,2.9),busy=()=>taken.filter(Boolean).length;
 used.set('0 of '+cap+' in use');
 const events=Array.from({length:ARRIVALS},(_,t)=>a=>{
  taken.forEach((b,i)=>{if(b&&t-b.since>=life){taken[i]=null;done++;b.m.color.set(C.green);if(a)g.move(b,[4.4,1.4,Z],350,.5).then(()=>g.remove(b),()=>{});else g.remove(b)}});
  const b=g.ball(-5,.55,Z,C.blue,.34),free=taken.indexOf(null);let say;
  if(busy()>=limit){b.m.color.set(C.mute);place(g,b,-1.95+away++*.68,.35,2.9,a);aside.set('Turned away');say='The limit is reached, so request '+(t+1)+' is turned away at once.'}
  else if(free<0){b.m.color.set(C.red);place(g,b,-1.95+wait++*.68,.35,2.9,a);aside.set('Waiting');say='Request '+(t+1)+' finds no free slot and has to wait.'}
  else{const [x,z]=spot(free);b.since=t;taken[free]=b;place(g,b,x,.55,z,a);say='Request '+(t+1)+' takes a slot'+(slow?' and keeps it.':'. Older ones leave soon.')}
  used.set(busy()+' of '+cap+' in use');left.set(done+' done');return say;
 });
 events.push(()=>{
  if(c.target==='fix'){
   if(r.full)return 'All '+cap+' slots filled. Leave one free.';
   if(r.active<cap-1)return r.active+' slots are in use. You can start more work and still leave one free.';
   return 'One slot stayed free. Extra requests got a quick no.';
  }
  if(r.waiting)return 'The pool filled and later requests had to wait. Arrivals stayed the same.';
  if(!slow)return 'Fast answers freed slots in time. The pool never filled.';
  return 'The limit kept '+r.active+' slow requests at work. Extra requests got a quick no.';
 });
 const first='One request arrives per step and there are '+cap+' slots. '+(c.target==='fix'||!c.target&&c.show.includes('v2')?
  'The database stays slow.':c.target?'Can you make a request wait?':'There is no extra limit on how many may start.');
 const task=tasks[c.target];
 return steps(r,task?task.solved(c,c):!r.full,first,events,520);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>!simulate(c).full?''
  :c.v2?'A limit of 7 is more than the '+s.slots+' slots, so it never acts. Slow requests take every slot and none stays free.'
  :'With no limit, slow requests take all '+s.slots+' slots, so none stays free for other work.',
 break:(s,c)=>c.v0&&!simulate(c).waiting?'The limit turned extra requests away before all '+s.slots+' slots were taken. The pool never filled, so nothing waited for a slot.':'',
};
