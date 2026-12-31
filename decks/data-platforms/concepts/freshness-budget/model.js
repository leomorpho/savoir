// How often a result is computed, against when somebody acts on it.
// need: the decision. 'dawn': tomorrow's staff, 'hour': refill a shelf each hour, 'now': warn a driver before a turn.
// run: how often the job runs. Six events arrive in the picture, two in each of three hours. A coin is a run.
import {C} from '../../../../cards/stage.js';
const RUNS={night:1,hour:3,live:6},ENOUGH={dawn:'night',hour:'hour',now:'live'},LEVEL={night:0,hour:1,live:2};
export function day(c){
 const enough=ENOUGH[c.need],late=LEVEL[c.run]<LEVEL[enough],waste=LEVEL[c.run]>LEVEL[enough];
 return {late,waste,runs:RUNS[c.run],fine:!late&&!waste};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const ask={
 dawn:'A manager picks the staff at dawn, from all of yesterday’s orders.',
 hour:'A shop refills its shelf at the end of every hour, from that hour’s sales.',
 now:'A road is blocked. A driver reaches the last turn off in a few minutes.'};
export const tasks={
 fix:{
  make(r){const need=pick(r,['dawn','hour','now']);return {task:'fix',need,run:need==='now'?'night':'live',show:['run']}},
  q:s=>ask[s.need]+' Choose how often the job runs, so that:',
  goals:[
   {t:'the result is there when somebody acts on it',ok:c=>!day(c).late},
   {t:'no run is paid for that nobody needs',ok:c=>!day(c).waste}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({run:ENOUGH[s.need]}),
  why:s=>({dawn:'Nobody acts before dawn, so one <kbd>Nightly</kbd> run is enough. More runs cost more and change no decision.',
   hour:'The shelf is filled once an hour. <kbd>Nightly</kbd> is too late, and <kbd>Live</kbd> computes results that wait unread.',
   now:'The driver must hear within minutes. Only <kbd>Live</kbd> handles the event as it arrives.'})[s.need],
  real:'Start from the deadline of the decision, then pick the simplest schedule that meets it.'},
 break:{
  make(r){return {task:'break',run:'night',show:['run'],...pick(r,[{aim:'late',need:'now'},{aim:'waste',need:'hour'},{aim:'waste',need:'dawn'}])}},
  q:s=>ask[s.need]+(s.aim==='late'?' Choose a schedule that runs more than once a day and is still too late.'
   :' Pay for as many runs as you can although the result is no better for it.'),
  solved:(s,c)=>s.aim==='late'?c.run!=='night'&&day(c).late:c.run==='live',
  answer:s=>({run:s.aim==='late'?'hour':'live'}),
  why:s=>s.aim==='late'?'With <kbd>Runs</kbd> at <kbd>Hourly</kbd>, the warning waits for the hour to end, and the driver does not.'
   :'With <kbd>Runs</kbd> at <kbd>Live</kbd>, every event is computed at once, but nobody acts on it any sooner.',
  real:'A stream has to keep partial results and recover after stops. That is worth it only when somebody acts early.'},
};
export const figures={
 staff:{need:'dawn',run:'live',show:['run']},
 driver:{need:'now',run:'night',show:['run']},
};
export const button='Start the day';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross,clock} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('run','Runs',{night:'Nightly',hour:'Hourly',live:'Live'})
],s);

// Back: the job and its events. Middle: the coins it has cost and the desk where its result waits.
// Front: the person who acts, who walks to the desk when their time has come.
export function timeline(g,c){
 const r=day(c),JOB=-5.4,COINS=-2.8,DESK=0,HOME=4.4;
 g.slab(0,JOB,3.6,1.3,C.pale,.5);
 g.person(-2.7,JOB,C.blue);
 g.label('Job',2.8,0,JOB);
 let paid=0,waiting=[],result=null;
 const sheet=(x,y,z,col)=>page(g,x,y,z,col,{w:.9,h:1.15,ink:C.dark});
 const coin=a=>{const o=g.disc(-1.7+paid*.75,0,COINS,.34,.3,C.gold);if(a)g.hop(o);paid++};
 g.label('Cost',-3,0,COINS);
 g.slab(0,DESK,2.4,1.3,C.wood,.5);
 const who=g.person(-1,HOME,C.steel);
 g.label({dawn:'Manager',hour:'Shop',now:'Driver'}[c.need],-1,0,HOME+1.8);
 const face=clock(g,2,HOME,{r:.9});
 const time=g.label({dawn:'evening',hour:'9:00',now:'turn ahead'}[c.need],2,0,HOME+1.8);
 const tick=(text,a)=>{time.set(text);if(a)face.turn(700,1)};
 const events=(n,a)=>{for(let i=0;i<n;i++){const s=sheet(-.6+waiting.length*1.2,1.05,JOB,C.white);if(a)g.hop(s);waiting.push(s)}};
 // one run: the events become the result on the desk
 const run=(n,a)=>{
  waiting.forEach(o=>g.remove(o));waiting=[];
  for(let i=0;i<n;i++)coin(a);
  if(!result){result=sheet(0,1.05,JOB,C.green);place(g,result,0,1.05,DESK,a)}else if(a)g.hop(result);
 };
 // the moment to act: use the result on the desk, or find the desk empty
 const act=a=>{
  place(g,who,-1,0,DESK+1.4,a);
  if(result){who.m.color.set(C.green);place(g,result,.2,1.05,DESK+1.4,a);result=null}
  else{who.m.color.set(C.red);cross(g,.3,1.1,DESK,1.2);if(a)g.shake(who)}
 };
 const late=a=>{if(result)result.m.color.set(C.gold);if(a&&result)g.shake(result)};
 const first={dawn:'A manager picks the staff at dawn. Each run of the job costs a coin.',
  hour:'A shop refills every hour. Each run of the job costs a coin.',
  now:'A driver must be warned within minutes. Each run costs a coin.'}[c.need];
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.fine,first,[
  a=>{
   tick({dawn:'10 pm',hour:'10:00',now:'at the turn'}[c.need],a);
   events(2,a);
   if(c.run==='live')run(2,a);
   if(c.run==='hour'&&c.need!=='now')run(1,a);
   if(c.need!=='dawn')act(a);
   if(c.run==='hour'&&c.need==='now'){run(1,a);late(a)}
   if(c.run==='live')return c.need==='dawn'?'Each sale is computed at once. Nobody is looking yet.':'Each event is computed at once, so the result is there.';
   if(c.run==='hour')return c.need==='now'?'The hour ends after the driver has passed. Too late.':c.need==='hour'?'The hour ends, the job runs, and the shop has its count.':'The hour ends and the job runs. Nobody is looking yet.';
   return c.need==='dawn'?'The sales wait for the nightly run.':'The job waits for night, so the desk is empty.';
  },
  a=>{
   tick({dawn:'2 am',hour:'night',now:'past the turn'}[c.need],a);
   if(c.run==='night'){run(1,a);if(c.need!=='dawn')late(a);return c.need==='dawn'?'The night run makes one result, ready before dawn.':'The night run finishes, too late.'}
   run(c.run==='live'?2:1,a);
   return 'Night goes by. The result is made again, at a price.';
  },
  a=>{
   tick({dawn:'dawn',hour:'dawn',now:'past the turn'}[c.need],a);
   if(c.run!=='night')run(c.run==='live'?2:1,a);
   if(c.need==='dawn')act(a);
   if(r.late)return c.need==='now'?'Too late: the driver was already past the turn.':'The total came at night, too late for the refills.';
   if(r.waste)return 'On time, but most runs changed nothing and cost money.';
   return 'On time, with no run that nobody needed.';
  },
 ],1600);
}
export const miss={
 fix:(s,c)=>{
  const r=day(c);
  if(r.late)return c.need==='now'?'The job ran too seldom: the warning was still waiting while the driver passed the last turn off.':'One run at night comes after all the hourly refills, so the shelf had no count and stayed empty.';
  return r.waste?(c.need==='dawn'?'Every extra run cost money, yet the manager looks only at dawn. One run at night gives the same choice.':'A live job computes all the time, yet the shelf is filled once an hour. An hourly run is enough.'):'';
 },
 break:(s,c)=>{
  const r=day(c);
  if(s.aim==='late')return r.late?'The result was late, but the job ran only once a day. The question asks for a job that runs more often.':'This job got the warning to the driver in time. Look for a schedule that cannot.';
  return r.late?'This result came too late. The question asks for one on time, computed more often than needed.':'This schedule pays for fewer runs. Look for the one that pays for the most.';
 },
};
