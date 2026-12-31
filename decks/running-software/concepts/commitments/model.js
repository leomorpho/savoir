// A commitment is paid every hour, used or not. Work beyond it is rented at twice the price.
// commit: machines committed, 0, 1 or 5. day: the work at night, noon and evening.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';
export const DAYS={spiky:[1,5,1],steady:[5,5,5],gone:[0,0,0]};
export function sim({commit,day}){
 const hours=DAYS[day].map(work=>({work,unused:Math.max(0,commit-work),extra:Math.max(0,work-commit),cost:commit+2*Math.max(0,work-commit)}));
 const bill=hours.reduce((a,h)=>a+h.cost,0),none=2*DAYS[day].reduce((a,b)=>a+b,0),unused=hours.reduce((a,h)=>a+h.unused,0);
 return {hours,bill,none,unused};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>({...c,...s.preset});
const LEVELS=[0,1,5],best=day=>LEVELS.reduce((a,commit)=>sim({day,commit}).bill<sim({day,commit:a}).bill?commit:a,0);
export const tasks={
 fix:{
  make(r){const day=pick(r,['spiky','steady','gone']),preset={day};
   return {...preset,preset,task:'fix',commit:day==='spiky'?5:1,show:['commit']}},
  q:s=>({spiky:'Work is low at night and in the evening, with a peak of 5 machines at noon.',steady:'5 machines are busy at night, at noon and in the evening.',gone:'This service moves elsewhere next month and will need no machines.'})[s.day]+' A committed machine costs 1 coin an hour, a rented one 2. Get the lowest bill.',
  solved:(s,c)=>c.commit===best(s.preset.day),
  answer:s=>({commit:best(s.preset.day)}),
  why:s=>s.day==='spiky'?'Commit only to the 1 machine that is busy all day and rent the rest. Committing to the peak pays for idle machines.'
   :s.day==='steady'?'All 5 machines are used every hour, so the discount applies to all of them with nothing wasted.'
   :'There will be nothing to run. A commitment would be paid for with no use.',
  real:'Remove waste first, then commit only to what you expect to keep using.'},
 break:{
  make(r){const want=pick(r,['level','day']),preset=want==='level'?{want,day:'spiky'}:{want,commit:5};
   return {want,preset,task:'break',day:'steady',commit:1,...preset,...(want==='level'?{commit:1}:{day:'steady'}),show:want==='level'?['commit']:['day']}},
  q:s=>s.want==='level'?'Work peaks at 5 machines at noon and needs 1 the rest of the day. Take a discount and still pay more than with none.'
   :'You committed to 5 machines at half price. Choose the day that makes you pay more than without a commitment.',
  solved:(s,c)=>{const r=sim(at(s,c));return r.bill>r.none},
  answer:s=>s.want==='level'?{commit:5}:{day:'spiky'},
  why:()=>'The committed machines are paid for at night and in the evening too, while they stand empty. That outweighs the lower price.',
  real:'A lower rate does not cancel the promise to pay for what you do not use.'},
};
export const figures={base:{commit:5,day:'spiky',show:['commit']}};
export const button='Run the day';
export const settings=s=>shown([
 numbers('commit','Committed',[0,1,5]),
 choices('day','The day',{steady:'Always busy',spiky:'Noon peak'}),
],s);

// One row of five places for each time of day, the night at the back. The coins paid pile up in front.
export function timeline(g,c){
 c={...c,...c.preset};
 const r=sim(c),X=i=>-1.5+i*1.3,Z=[-5.6,-2,1.6],NAMES=['Night','Noon','Evening'];
 const pads=Z.map((z,j)=>{
  g.label(NAMES[j],-3.6,0,z);
  return Array.from({length:5},(_,i)=>g.slab(X(i),z,1.15,1.5,i<c.commit?C.blue:C.mist,.14));
 });
 const bill=g.label('Bill',-3.6,0,5);
 let paid=0;
 const pay=(count,a)=>{for(let i=0;i<count;i++,paid++){
  const x=-1.5+Math.floor(paid/6)*1.1,y=paid%6*.2,o=g.disc(x,y,5,.48,.15,C.gold);
  if(a){o.position.y=y+1.5;g.move(o,[x,y,5],280+i*40)}
 }};
 const events=r.hours.map((h,j)=>a=>{
  for(let i=0;i<h.work;i++){const p=g.person(X(i),Z[j],C.purple);p.position.y=.14;p.scale.setScalar(.85);if(a)g.hop(p)}
  for(let i=h.work;i<c.commit;i++){pads[j][i].m.color.set(C.gold);if(a)g.shake(pads[j][i])}
  pay(h.cost,a);bill.set('Bill '+paid);
  if(h.unused)return NAMES[j]+': '+h.unused+' committed machines stand empty, and you still pay.';
  if(h.extra)return NAMES[j]+': '+h.extra+' more machine'+(h.extra>1?'s are':' is')+' rented at 2 coins each.';
  return h.work?NAMES[j]+': every committed machine is busy.':NAMES[j]+': nothing to run, nothing to pay.';
 });
 events.push(()=>{
  bill.set('Bill '+r.bill,r.bill>r.none?'bad':r.bill<r.none?'green':'');
  return r.bill>r.none?'You pay '+r.bill+' coins. Without any commitment it was '+r.none+'.':r.bill<r.none?'You pay '+r.bill+' coins instead of '+r.none+' without commitment.':'You pay '+r.bill+' coins, the price without commitment.';
 });
 const ok=c.task?tasks[c.task].solved(c,c):r.bill<=r.none;
 return steps(r,ok,(c.commit?'Blue places are committed: paid every hour.':'Nothing is committed: every machine is rented.'),events,1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const k=at(s,c);
  if(k.day==='gone')return 'Nothing runs, so every committed coin is wasted. With no use ahead, commit to nothing.';
  if(k.day==='steady')return 'All five machines run all day. Committing to fewer leaves some of them rented at twice the price.';
  return k.commit===5?'Four of the five committed machines stand empty at night and in the evening, and they are still paid.':'One machine is busy all day. Renting it too pays twice the price for steady work.';
 },
 break:(s,c)=>s.want==='level'?'This commitment saves money: what you committed to is busy all day.':'With all five machines busy all day, the commitment is fully used and halves the bill.',
};
