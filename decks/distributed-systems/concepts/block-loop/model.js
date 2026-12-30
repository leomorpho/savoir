import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const responsive=b>0,appropriate=a?b===2:b===1,ok=appropriate&&a===variant;
 const summary=ok?'Work placed appropriately':!responsive?(d?'Event loop frozen despite async':'Event loop frozen'):a&&b===1?'Threads cannot compute in parallel':!a&&b===2?'Works, but process is unneeded':'Right place, but different work';
 return {ok,summary,steps:[{name:'Work step',text:a?'CPU busy':'I/O waits',bad:false},{name:'Event loop',text:responsive?'takes turns':'cannot yield',bad:!responsive},{name:'Timer',text:responsive?'fires on time':'fires late',bad:!responsive}]};
}
export const spec={
 "controls": [
  {
   "name": "Work",
   "values": [
    "blocking I/O",
    "CPU work"
   ]
  },
  {
   "name": "Placement",
   "values": [
    "event loop",
    "thread",
    "process"
   ]
  },
  {
   "name": "Declaration",
   "values": [
    "plain",
    "async"
   ]
  }
 ],
 "context": [
  "Timer must fire while work runs",
  "Heartbeat must run while work runs"
 ],
 "fixQ": [
  "Keep the timer responsive for blocking I/O. Use a suitable placement without an extra process.",
  "Keep the heartbeat responsive during CPU-heavy work with parallel CPU progress."
 ],
 "breakQ": [
  "Freeze the timer even though the function says async.",
  "Show why an async declaration cannot make CPU work cooperative."
 ],
 "fixWhy": "Move blocking I/O to a thread; move CPU-heavy work to a process. An async declaration alone creates no yielding point.",
 "breakWhy": "Async is a declaration, not a yield. A blocking call or uninterrupted computation on the event loop prevents timers and heartbeats from running.",
 "real": "Use a thread for blocking I/O and a process for CPU-heavy work; async alone does not yield."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v1===0&&c.v2===1&&(c.variant===0||c.v0===1);
const model=traceModel(spec);
export const {tasks,figures,button,result,settings,controls}=model;
// One runner circles the event loop. A job that stays on the track stops it, and the timer behind rings late.
const CX=-1.3,CZ=-.6,R=2.7,SIDE=3.5,GREY=C.mute;
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
const on=(a,y=0)=>[CX+R*Math.sin(a),y,CZ+R*Math.cos(a)];
function job(k,cpu,x,z){
 const o=k.group(x,.3,z);
 if(cpu){const d=k.disc(0,0,0,.5,.45,C.white);o.add(d);o.m=d.m;k.box(o,1.3,.14,.18,.04,d.m,0,.3,0);k.box(o,.18,.14,1.3,.04,d.m,0,.3,0)}
 else{o.m=k.mat(C.white);k.box(o,.9,.2,.9,.05,o.m,0,0,0);k.box(o,.3,.7,.3,.1,o.m,0,.45,0)}
 return o;
}
function draw(k,c){
 for(let i=0;i<24;i++){const a=i/24*Math.PI*2,[x,,z]=on(a);const t=k.slab(x,z,.66,.5,C.pale,.12);t.rotation.y=a}
 const runner=k.person(...[on(-1.9)[0],on(-1.9)[2]],GREY);
 const bell=k.group(...on(1.75,.12));const face=k.disc(0,0,0,.5,.35,C.white);bell.add(face);bell.m=face.m;k.box(bell,.08,.06,.4,.01,k.mat(C.dark),0,.38,-.15);k.box(bell,.3,.06,.08,.01,k.mat(C.dark),.12,.38,0);
 if(c.v1)k.slab(SIDE,CZ-.6,2,1.9,c.v1===1?C.mist:C.pale,.14);
 if(c.v1===2){const r=k.rack(SIDE+.2,CZ-2.5,GREY,{w:1.4,n:1});r.lamp('ok')}
 const work=job(k,c.v0,CX,CZ-.1);
 k.label('event loop',CX,0,CZ-R-.75,'');const timer=k.label('timer',on(1.75)[0],1.5,on(1.75)[2],'');
 if(c.v1)k.label(c.v1===1?'thread':'own process',SIDE,0,CZ+1,'');
 k.label((c.v2?'async ':'')+(c.v0?'computing':'blocking call'),CX,0,CZ+1.25,'pill');
 return {runner,bell,work,timer};
}
async function act(k,c,{runner,bell,work,timer}){
 const {v0:a,v1:b}=c;
 const run=(from,to,ms)=>k.tween(ms,q=>{const [x,,z]=on(from+(to-from)*q);runner.position.set(x,Math.abs(Math.sin(q*(to-from)*6))*.12,z)});
 const spin=ms=>a?k.tween(ms,q=>work.rotation.y=q*ms/120):k.wait(ms);
 const front=on(-.15,.3);
 await Promise.all([run(-1.9,-.9,400),k.move(work,front,400,1)]);
 if(!b){                                        // the job sits on the track
  await Promise.all([k.tint(work.m,C.gold),run(-.9,-.6,250)]);
  await Promise.all([spin(900),k.shake(runner),k.wait(900).then(()=>k.tint(bell.m,C.gold))]);
  await k.tint(runner.children[0].material,C.red);
  await k.move(work,[CX,.3,CZ-.1],350,1);await run(-.6,.8,500);timer.set('timer late','bad');
  await Promise.all([k.tint(bell.m,C.red),k.shake(bell)]);
 }else{
  await k.move(work,[SIDE,.45,CZ-.6],450,1.4);
  const slow=a&&b===1;
  if(slow){                                     // one processor: they take turns
   for(let i=0;i<3;i++){await run(-.9+i*.8,-.9+(i+1)*.8,260);await spin(300)}
   await run(1.5,1.6,80);await Promise.all([k.tint(work.m,C.gold),k.tint(bell.m,C.green)]);
  }else{
   await Promise.all([spin(1100),run(-.9,1.6,800)]);
   await Promise.all([k.tint(bell.m,C.green),k.hop(bell)]);
   await k.tint(work.m,!a&&b===2?C.gold:C.green);
  }
  timer.set('timer on time','');await run(1.6,4,600);
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.v0!==c.variant)return c.variant?'You chose waiting work, but this job is heavy computing. It needs a place where it can compute alongside the loop.'
   :'You chose heavy computing, but this job only waits for input or output, such as a slow database call.';
  if(!c.v1)return c.v2?'Marking the function async did not move the work. It still holds the event loop, so the '+(c.variant?'heartbeat':'timer')+' is late.'
   :'The work runs on the event loop and never gives up its turn, so the '+(c.variant?'heartbeat':'timer')+' is late.';
  return c.v0?'The heartbeat can run, but in this model threads cannot compute in parallel. The heavy work does not get its own processor.'
   :'The timer stays on time, but a whole process is more than a job that only waits needs. The question asks to avoid it.';
 },
 break:(s,c)=>{
  const beat=c.variant?'heartbeat':'timer';
  if(c.v1)return 'The work left the event loop for a '+(c.v1===1?'thread':'separate process')+', so the loop kept turning and the '+beat+' was not frozen.';
  if(c.variant&&!c.v0)return 'The loop froze, but on waiting work. The question asks about heavy computing that an async label cannot help.';
  return 'The loop did freeze, but the function was plain. The question asks to show that even an async function freezes it.';
 },
};
