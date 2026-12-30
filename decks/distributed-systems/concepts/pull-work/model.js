import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const room=c.a===1,bounded=c.b===1,buffer=c.b!==2;return {room,bounded,buffer,note:c.a===2?'Jobs stuck behind the busy worker':c.a===0?'Half the jobs hit a busy worker':bounded?'Free worker takes the next job':buffer?'The line grows without limit':'No line: jobs were refused'}}
const spec={controls:[["Dispatch", ["push", "pull one", "prefetch many"]], ["Queue", ["unbounded", "bounded", "none"]]],sim:simulate,rounds:[{q:s=>`A ${s.v?'slow image':'long report'} occupies one worker. Keep new jobs available to free workers and bound the waiting line.`,ok:(c,r)=>r.room&&r.bounded,why:"Pull one job only when free. A bounded shared queue absorbs a short burst and refuses excess work."},{q:s=>`A worker is blocked on ${s.v?'storage':'a remote call'}. Reproduce jobs hidden behind it while another worker is idle, even though the shared queue is bounded.`,ok:(c,r)=>c.a===2&&r.bounded,why:"Large prefetch removes jobs from the shared queue before a worker can run them. A free worker cannot steal these privately held jobs."}],real:"A queue stores delay; it does not create processing capacity."};
export const {tasks,figures,button,result}=network(spec);
// Two workers and the line between them and the sender. The first job is slow, so the left worker never gets free.
const X=[-3.1,3.1],WZ=-3.6,QZ=.9;
const controls=[{key:'a',name:'Dispatch',values:spec.controls[0][1]},{key:'b',name:'Queue',values:spec.controls[1][1]}];
function draw(k,c){
 const racks=X.map(x=>k.rack(x,WZ));
 X.forEach(x=>k.slab(x,WZ+2,3.4,1));
 if(c.b!==2)k.slab(0,QZ,c.b===1?3.2:9.6,1,C.pale);
 const job=(x,z,col=C.white)=>{const o=k.group(x,.55,z);o.m=k.mat(col);k.box(o,.6,.6,.6,.1,o.m,0,0,0);return o};
 const slow=job(X[0],WZ+1,C.gold);
 const words=[k.label('stuck on a slow job',X[0],2.8,WZ,''),k.label('free',X[1],2.8,WZ,'')];
 return {racks,job,slow,words};
}
async function act(k,c,{racks,job,words}){
 const held=[0,0],room=c.b===0?99:c.b===1?3:0;let waiting=[],refused=0;
 const settle=()=>Promise.all(waiting.map((o,i)=>k.move(o,[(c.b===1?-1:-4.2)+i*1,.55,QZ],160)));
 const give=async(o,w)=>{                       // to a worker: run it when free, otherwise it is stuck in front of that worker
  if(w===1){await k.move(o,[X[1],.55,WZ+1],260,.6);o.m.color.set(C.green);await k.wait(120);k.move(o,[X[1]-1.2+held[1]++*.62,.55,WZ+2],160)}
  else{await k.move(o,[X[0]-1.2+held[0]++*.8,.55,WZ+2],260,.6);k.tint(o.m,C.red)}
 };
 for(let n=0;n<7;n++){
  const o=job(0,3.1);await k.wait(90);
  if(c.a===0){await give(o,n%2);continue}       // push: in turn, whoever is busy
  if(c.a===2&&n<4){await give(o,0);continue}    // prefetch: the busy worker has already taken its handful
  if(waiting.length<room){waiting.push(o);await settle()}
  else if(!waiting.length&&n%2){await give(o,1)}
  else{refused++;k.tint(o.m,C.mute);await k.move(o,[4.7,.55,3.1],200);k.remove(o)}
  if(c.a===1&&waiting.length&&n%2){await give(waiting.shift(),1);await settle()}
 }
 if(held[0]){k.shake(racks[0]);words[0].set(held[0]+' stuck behind it','bad')}
 words[1].set(held[1]?held[1]+' done':'idle',held[1]?'':'bad');
 await k.wait(300);
 return result0(c);
}
const result0=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const stuck=c=>c.a===2?'The busy worker had already taken a handful of jobs. They waited behind its slow job, where the free worker could not reach them.'
 :'Jobs were handed out in turn, busy or not. Half of them got stuck behind the slow job while the other worker had time.';
export const miss={
 repair:(s,c)=>c.a!==1?stuck(c)
  :c.b===0?'The free worker did take the next job, but nothing limits the line. If jobs keep coming faster than they are done, it grows until memory runs out.'
  :'There was nowhere to wait, so a job that arrived while both workers were busy was refused, even in a short burst.',
 adapt:(s,c)=>c.a===1?'No job got hidden here: a worker only took one when it was free. The jobs must leave the shared line before a worker can run them.'
  :c.a===0?'Jobs did get stuck, but because they were handed out in turn. The question is about a worker that takes several from a shared line in advance.'
  :c.b===0?'Jobs were hidden behind the busy worker, but the shared line had no limit. The question asks for a limited one.'
  :'Without a shared line there is nothing to limit. The question asks for a limited line that still hides jobs.',
};
