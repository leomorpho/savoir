import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const worker=c.a===1,service=c.b===0,durable=c.b!==2;
 const note=worker&&service?(c.mode===1?'A worker is running steps':'Run advances'):c.b===2?'History lost: run cannot resume':c.b===1?'Service unreachable: run waits'
  :c.a===2?'Crashed worker: steps wait':c.mode===1?'Steps wait safely, no worker':'No worker: steps wait';
 return {worker,service,durable,progress:worker&&service,note}}
const spec={controls:[["Workers", ["none", "one running", "crashed"]], ["Service", ["healthy", "unavailable", "history lost"]]],sim:simulate,rounds:[{q:s=>`A healthy durable service has queued ${s.v?'bookings':'reports'}, but none advance. Resume user-code execution without losing history.`,ok:(c,r)=>r.progress&&r.durable,why:"A healthy service stores records and queues work. A running worker is still required to execute the program."},{q:s=>`Show ${s.v?'bookings':'reports'} waiting safely in a healthy durable service while no process executes user code. Preserve the record.`,ok:(c,r)=>!r.progress&&r.durable&&c.a===0&&c.b===0,why:"The durable service can keep queued jobs and history without any active executor. Service health alone cannot advance user code."}],real:"The workflow service and user-owned workers have different responsibilities."};
export const {tasks,figures,button,result}=network(spec);
// The service keeps three steps waiting on a tray. Only a worker that you run can take one, do it and bring it back.
const SX=-3.4,BZ=-2.8,TX=[-.9,.7,2.3],WZ=1.2,GREY='#8a94a6';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
const done=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
function draw(k,c){
 const rack=k.rack(SX,BZ);if(c.b)rack.lamp(c.b===1?'off':'bad');
 if(c.b===1)rack.face.color.set('#59606c');
 k.slab(.7,BZ,5,1.7,'#aebfe8');
 const jobs=TX.map(x=>{const o=k.group(x,.34,BZ);o.m=k.mat(C.white);k.box(o,1.1,.18,1.1,.05,o.m,0,0,0);k.box(o,.6,.04,.1,.01,k.mat(GREY),0,.1,-.15);return o});
 k.slab(0,WZ,2.6,1.8,'#d8dde6');
 const you=c.a?k.person(0,WZ,c.a===2?C.red:GREY):null;
 if(c.a===2){you.rotation.z=1.45;you.position.set(.8,.3,WZ)}
 k.label(['service','service unreachable','history lost'][c.b],SX,2.75,BZ,c.b?'pill bad':'');
 k.label('saved steps',.7,1.5,BZ,'');
 k.label(['no worker','your worker','crashed worker'][c.a],0,0,WZ+1.5,'');
 return {rack,jobs,you};
}
async function act(k,c,{rack,jobs,you}){
 if(c.b===2){                                   // the record itself is gone
  k.shake(rack);await Promise.all(jobs.map(async(o,i)=>{await k.wait(i*150);await k.tint(o.m,C.red);await k.move(o,[TX[i],-.8,BZ+.3],450,.8);o.visible=false}));
 }
 if(c.a===1){
  if(c.b===0){
   for(const [i,o] of jobs.entries()){
    await k.move(o,[0,2.3,WZ],320,.8);await k.hop(you);await k.tint(o.m,C.green,100);await k.move(o,[TX[i],.34,BZ],320,.8);
   }
   await k.tint(you.m,C.green);
  }else{                                        // it asks, and nothing comes back
   const ask=k.ball(0,2,WZ,C.white,.25);await k.move(ask,[SX+1,1.2,BZ+1],550,.8);await k.tint(ask.m,C.red);await k.move(ask,[-1.6,.25,WZ],500,.8);await k.shake(you);
  }
 }else if(c.a===2&&c.b===0){                    // it had taken a step when it died
  const o=jobs[0];await k.move(o,[0,1.3,WZ],450,.8);await k.shake(o);await k.move(o,[TX[0],.34,BZ],600,1.2);
 }else await Promise.all(jobs.map(o=>o.visible&&k.hop(o)));
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
