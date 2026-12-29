import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const noticed=c.a===0&&c.b>0,clean=noticed&&c.b===1,killed=c.a===1,owns=c.mode===1||!!c.v,resources=owns&&!clean?2:0;
 const note=killed?(owns?'Killed, lock left behind':'Killed with nothing to clean'):!noticed?(owns?'Kept running, lock still held':'Kept running')
  :!owns?(c.b===1?'Cleanup was not needed':'Stopped with nothing to clean'):!clean?'Stopped, but lock left behind':c.mode===1?'Cleaned up: no failure reproduced':'Stopped and cleaned up';
 return {noticed,clean,killed,resources,note}}
const spec={controls:[["Stop method", ["request cancel", "hard kill", "ignore cancel"]], ["Work boundary", ["no check", "check + cleanup", "check only"]]],sim:simulate,rounds:[{q:s=>`An outside call was already sent. Stop future steps cooperatively. ${s.v?'The worker owns temporary resources; release them':'The worker owns no resources; use a checkpoint without a cleanup phase'}.`,ok:(c,r)=>r.noticed&&(c.v?r.clean:c.b===2),why:"Cancellation must be observed at a checkpoint. Owned resources also require cleanup; a worker with none needs no cleanup phase. Already sent outside calls continue."},{q:s=>`A worker owns temporary resources when ${s.v?'its process is killed':'its host crashes'}. Reproduce a forced stop that prevents cleanup while the already sent outside call finishes.`,ok:(c,r)=>r.killed&&c.b===1&&!r.clean,why:"Cleanup code only helps if it gets execution time. A forced stop prevents even a configured cleanup handler from running and cannot recall the outside call."}],real:"Stopping local execution and undoing an external effect are separate operations."};
export const {tasks,figures,button,result}=network(spec);
// A worker walks through its steps holding a lock. The stop request only matters if something on the lane lets it in.
const X=[-2.5,-.9,.7,2.3],LZ=.9,POST=-.2,SX=-3.4,SZ=-2.4,OX=3.4,GREY='#8a94a6';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
const done=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
function draw(k,c){
 const owns=(c.mode||0)===1||!!c.v;
 const tiles=X.map(x=>k.slab(x,LZ,1.3,1,'#aebfe8'));
 const you=k.person(-3.9,LZ,GREY);
 let lock=null;
 if(owns){
  k.slab(SX,SZ,1.4,1.3,GREY,.45);k.label('lock',SX-1.15,.4,SZ,'');
  lock=k.group(-3.4,.85,LZ+.35);lock.m=k.mat(C.gold);k.box(lock,.75,.55,.45,.1,lock.m,0,0,0);
  for(const d of [-.2,.2])k.box(lock,.1,.3,.1,.03,lock.m,d,.38,0);k.box(lock,.5,.1,.1,.03,lock.m,0,.54,0);
 }
 if(c.b){
  const post=k.mat(C.dark);for(const z of [-.75,.75]){const p=k.group(POST-.15,0,LZ+z);k.box(p,.16,1.9,.16,.05,post,0,.95,0)}
  const bar=k.group(POST-.15,1.9,LZ);k.box(bar,.16,.16,1.66,.05,post,0,0,0);
  if(c.b===1&&owns)k.link([POST-.3,LZ-.7],[SX+.5,SZ+.4],C.white,.22);   // the check also hands the lock back
  k.label(c.b===1?'check + cleanup':'check',POST,2.55,LZ,'pill');
 }
 k.rack(OX,SZ-.3);k.label('outside call',OX,0,SZ+1.15,'');
 const call=k.ball(1.25,.5,SZ-.3,C.white,.3);k.link([.2,SZ-.3],[2.4,SZ-.3],'#b9c2d0',.45);
 const stop=k.group(1.6,.5,2.7);stop.m=k.mat(C.dark);k.box(stop,.85,.4,.3,.08,stop.m,0,0,0);
 const tag=k.label('stop',1.6,1.15,2.7,'pill');
 return {owns,tiles,you,lock,call,stop,tag};
}
async function act(k,c,{owns,tiles,you,lock,call,stop,tag}){
 const r=simulate(c);
 k.move(call,[OX-1,.5,SZ-.3],1500).then(()=>k.tint(call.m,C.green)).catch(()=>{});   // a reset cancels it
 const drop=()=>k.tween(200,q=>tag.set(q<1?'stop':'',q<1?'pill':'none'));
 const go=(x,ms=420)=>Promise.all([k.move(you,[x,0,LZ],ms,.2),...(lock?[k.move(lock,[x+.5,.85,LZ+.35],ms,.2)]:[])]);
 const lockOn=(col)=>k.tint(lock.m,col);
 await go(X[0]);await k.tint(tiles[0].m,C.green,120);
 // the request arrives while the worker is between its first and second step
 await k.move(stop,[X[0]+.7,2.2,LZ],450);await drop();
 if(r.killed){
  await k.tween(350,q=>{you.rotation.z=q*1.5;you.scale.setScalar(1-q*.35)});you.m.color.set(C.red);stop.visible=false;
  if(lock){await k.move(lock,[X[0],.55,LZ+.3],300);await lockOn(C.red);await k.shake(lock)}
  await k.tint(tiles[1].m,GREY);
 }else{
  if(c.a===2){await k.move(stop,[3.8,2.8,LZ+1.6],350,.6)}else await k.move(stop,[POST-.15,1.9,LZ],400,.3);
  if(r.noticed){
   await go(POST-1);stop.m.color.set(C.green);await Promise.all(tiles.slice(1).map(t=>k.tint(t.m,GREY)));
   await k.tint(you.m,r.resources?C.red:!owns&&c.b===1?C.gold:C.green);   // amber: a cleanup phase with nothing to clean
   if(lock){
    if(r.clean){await k.move(lock,[SX,.75,SZ],600,1.2);await lockOn(C.green)}
    else{await go(-4.2);await k.move(lock,[POST-1,.55,LZ],250);await lockOn(C.red);await k.shake(lock)}
   }
  }else{
   for(let i=1;i<4;i++){await go(X[i],330);await k.tint(tiles[i].m,C.red,100)}
   await k.tint(you.m,C.red);if(lock){await lockOn(C.red);await k.shake(lock)}
  }
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
