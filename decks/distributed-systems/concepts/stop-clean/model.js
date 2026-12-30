import {C} from '../../../../cards/stage.js';
import {network} from "../../network.js";
export function simulate(c){const noticed=c.a===0&&c.b>0,clean=noticed&&c.b===1,killed=c.a===1,owns=c.mode===1||!!c.v,resources=owns&&!clean?2:0;
 const note=killed?(owns?'Killed, lock left behind':'Killed with nothing to clean'):!noticed?(owns?'Kept running, lock still held':'Kept running')
  :!owns?(c.b===1?'Cleanup was not needed':'Stopped with nothing to clean'):!clean?'Stopped, but lock left behind':c.mode===1?'Cleaned up: no failure reproduced':'Stopped and cleaned up';
 return {noticed,clean,killed,resources,note}}
const spec={controls:[["Stop method", ["request cancel", "hard kill", "ignore cancel"]], ["Work boundary", ["no check", "check + cleanup", "check only"]]],sim:simulate,rounds:[{q:s=>`An outside call was already sent. Stop future steps cooperatively. ${s.v?'The worker owns temporary resources; release them':'The worker owns no resources; use a checkpoint without a cleanup phase'}.`,ok:(c,r)=>r.noticed&&(c.v?r.clean:c.b===2),why:"Cancellation must be observed at a checkpoint. Owned resources also require cleanup; a worker with none needs no cleanup phase. Already sent outside calls continue."},{q:s=>`A worker owns temporary resources when ${s.v?'its process is killed':'its host crashes'}. Reproduce a forced stop that prevents cleanup while the already sent outside call finishes.`,ok:(c,r)=>r.killed&&c.b===1&&!r.clean,why:"Cleanup code only helps if it gets execution time. A forced stop prevents even a configured cleanup handler from running and cannot recall the outside call."}],real:"Stopping local execution and undoing an external effect are separate operations."};
export const {tasks,figures,button}=network(spec);
import {steps,options,place} from '../../../../cards/steps.js';
import {padlock,flag} from '../../../../cards/parts.js';
export const settings=()=>[options('a','How you stop it',['Ask to stop','Kill it','Stop is ignored']),options('b','Between steps',['No check','Check, clean up','Only check'])];
export function timeline(g,c){
 const r=simulate(c),owns=(c.mode||0)===1||!!c.v,X=[-3.2,-.8,1.6,4],LZ=.4,OZ=-3.2;
 const tiles=X.map((x,i)=>{g.label('Step '+(i+1),x,0,LZ+1.6);return g.slab(x,LZ,2.1,1.5,C.mist)}),you=g.person(X[0]-.35,LZ,C.blue);
 g.link([-1.8,OZ],[3,OZ],C.steel,.24);g.rack(3.8,OZ,C.purple,{n:1});g.label('Outside service',3.4,0,-1.7);
 const call=g.ball(-1.8,.6,OZ,C.sky,.34);let lock=null;const held=g.label(owns?'Lock is held':'',-3.4,0,-1.7);if(owns)lock=padlock(g,-3.4,.1,OZ,C.gold);
 if(c.b)for(let i=1;i<4;i++)g.slab((X[i-1]+X[i])/2,LZ,.12,1.9,C.blue,.5);
 const events=[
  a=>{tiles[0].m.color.set(C.green);place(g,call,.6,.6,OZ,a);return 'The worker does step 1 and sends a call to an outside service.'},
  ()=>{flag(g,X[0]+.55,LZ,C.red,.2);return c.a===1?'The process is killed.':'A request to stop arrives.'}];
 if(r.killed)events.push(()=>{you.rotation.z=1.4;you.position.y=.5;you.m.color.set(C.mute);return 'It ends at once. No more of its code runs'+(c.b===1?', not even the clean-up.':'.')});
 else if(r.noticed)events.push(()=>{tiles.slice(1).forEach(t=>t.m.color.set(C.off));return 'Before step 2 it checks, sees the request and stops.'});
 else events.push(a=>{place(g,you,X[3]-.35,.1,LZ,a);tiles.slice(1).forEach(t=>t.m.color.set(C.red));return c.a===2?'It pays no attention and does every step.':'It never checks, so it does every step.'});
 if(r.clean&&owns)events.push(()=>{lock.m.color.set(C.green);held.set('Lock is free');return 'Then it cleans up and gives the lock back.'});
 events.push(a=>{place(g,call,2,.6,OZ,a);call.m.color.set(C.green);return 'The outside call finishes all the same. Stopping cannot take it back.'});
 const stopped=r.noticed||r.killed,good=stopped&&!r.resources;
 events.push(()=>{if(r.resources)lock.m.color.set(C.red);return !stopped?'Asking was not enough: nothing in the worker acted on it.':r.resources?'It stopped, but the lock is still held and blocks others.':owns?'It stopped and left nothing behind.':'It stopped, and there was nothing to clean up.'});
 return steps(r,good,owns?'The worker holds a lock and has four steps. You want it to stop after the first.':'The worker holds nothing and has four steps. You want it to stop after the first.',events,1250);
}
