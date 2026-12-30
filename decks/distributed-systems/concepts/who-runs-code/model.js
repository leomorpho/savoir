import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const worker=c.a===1,service=c.b===0,durable=c.b!==2;
 const note=worker&&service?(c.mode===1?'A worker is running steps':'Run advances'):c.b===2?'History lost: run cannot resume':c.b===1?'Service unreachable: run waits'
  :c.a===2?'Crashed worker: steps wait':c.mode===1?'Steps wait safely, no worker':'No worker: steps wait';
 return {worker,service,durable,progress:worker&&service,note}}
const spec={controls:[["Workers", ["none", "one running", "crashed"]], ["Service", ["healthy", "unavailable", "history lost"]]],sim:simulate,rounds:[{q:s=>`A healthy durable service has queued ${s.v?'bookings':'reports'}, but none advance. Resume user-code execution without losing history.`,ok:(c,r)=>r.progress&&r.durable,why:"A healthy service stores records and queues work. A running worker is still required to execute the program."},{q:s=>`Show ${s.v?'bookings':'reports'} waiting safely in a healthy durable service while no process executes user code. Preserve the record.`,ok:(c,r)=>!r.progress&&r.durable&&c.b===0,why:"The durable service can keep queued jobs and history without any active executor. Service health alone cannot advance user code."}],real:"The workflow service and user-owned workers have different responsibilities."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// The service keeps three steps waiting on a tray. Only a worker that you run can take one, do it and bring it back.
const SX=-3.4,BZ=-2.8,TX=[-.9,.7,2.3],WZ=1.2,GREY=C.mute;
function draw(k,c){
 const rack=k.rack(SX,BZ);if(c.b)rack.lamp(c.b===1?'off':'bad');
 if(c.b===1)rack.face.color.set(C.off);
 k.slab(.7,BZ,5,1.7,C.pale);
 const jobs=TX.map(x=>{const o=k.group(x,.34,BZ);o.m=k.mat(C.white);k.box(o,1.1,.18,1.1,.05,o.m,0,0,0);k.box(o,.6,.04,.1,.01,k.mat(GREY),0,.1,-.15);return o});
 k.slab(0,WZ,2.6,1.8,C.mist);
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
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>c.b===0?(c.a===2?'The worker had crashed, so the job it took and the others just waited. Nothing runs until a working worker is up.'
    :'The service was healthy and kept the jobs, but no process was running to carry them out, so nothing moved.')
  :c.b===1?(c.a===1?'The worker was running, but it could not reach the service, so it got no jobs and nothing advanced.'
    :'There is no working worker, and the service cannot be reached either. Nothing could move.')
  :c.a===1?'The worker was running, but the service had lost its history, so the started work could not be resumed.'
  :'The history is gone and no worker is running. The jobs cannot be resumed, and the question asks to lose nothing.',
 adapt:(s,c)=>c.b===0?'A worker was running, so the jobs were carried out. The question asks to show them waiting while nothing runs the code.'
  :c.b===1?(c.a===1?'The jobs waited only because the worker could not reach the service. The question asks for a healthy service and no worker.'
    :'The jobs waited, but the service was down too. The question asks to show that they wait even when the service is healthy.')
  :c.a===1?'The history was lost, so even a running worker had nothing to resume. The jobs were meant to wait safely, with no worker.'
  :'The history was lost, so the jobs were not waiting safely. The question asks for a healthy service that keeps them.',
};
