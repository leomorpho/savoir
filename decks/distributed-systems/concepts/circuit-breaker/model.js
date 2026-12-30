import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const protectedCaller=!!a,surge=!b,healthy=!!d,ok=!!a&&!!b&&healthy===(variant===0);
 const summary=!a?'Workers stuck on hung calls':!b?(d?'Returning crowd overloaded the service':'Everyone rushed a dead service'):d?'Probe passed; traffic restored':'Probe failed; breaker stayed open';
 return {ok,summary,steps:[{name:'Outage',text:a?'calls refused':'workers stuck',bad:!a},{name:'After pause',text:b?'one probe':'all callers',bad:surge},{name:'Recovery',text:!healthy?'still unavailable':surge?'overloaded again':'traffic restored',bad:!healthy||surge}]};
}
export const spec={
 "controls": [
  {
   "name": "While down",
   "values": [
    "retry cap only",
    "open breaker"
   ]
  },
  {
   "name": "Recovery",
   "values": [
    "all callers",
    "one probe"
   ]
  },
  {
   "name": "Probe result",
   "values": [
    "still down",
    "healthy"
   ]
  }
 ],
 "context": [
  "Database hangs; six workers",
  "API hangs; six workers"
 ],
 "fixQ": [
  "Protect workers during an outage, then restore traffic only after a healthy probe.",
  "Protect workers and probe once while the service is still down. Keep full traffic blocked."
 ],
 "breakQ": [
  "Protect workers while down, but overload the service once it is back by admitting everyone.",
  "Allow a probe while the service is still down and verify the breaker stays open."
 ],
 "fixWhy": "Open the breaker after repeated failures. Allow a small probe and restore full traffic only after it succeeds.",
 "breakWhy": "Opening protects the caller but repairs nothing. An all-at-once return can overwhelm recovery; a failed half-open probe must reopen the breaker.",
 "real": "Open the breaker, permit a few probes, and restore full traffic only after successful probes."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===1&&(c.variant===0?c.v1===0&&c.v2===1:c.v1===1&&c.v2===0);
const model=traceModel(spec);
export const {tasks,figures,button,result,settings,controls}=model;
// Six workers, a hung service across a gap, and (with a breaker) a drawbridge over that gap.
const GREY=C.mute,HX=.1,HZ=-.3,HOME=[0,1,2,3,4,5].map(i=>[-4.2+(i%3)*1.15+(i>2?.4:0),i>2?.9:-1.7]),AT=HOME.map(([x,z],i)=>[2+(i%3)*1.15,i>2?1.7:.5]);
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
function draw(k,c){
 k.slab(-2.7,HZ,4.4,4.6,C.mist,.2);k.slab(3.2,HZ,3.4,4.6,C.mist,.2);
 const rack=k.rack(3.2,-2.5);rack.lamp('off');rack.face.color.set(C.off);
 let bridge=null;
 if(c.v0){bridge=k.group(-.5,.16,HZ);const m=k.mat(C.dark);k.box(bridge,2,.12,1.7,.05,m,1,0,0);for(const z of [-.7,.7])k.box(bridge,2,.08,.08,.02,k.mat(C.white),1,.1,z);bridge.rotation.z=1.15}
 else k.link([-.5,HZ],[1.5,HZ],GREY,1.7);
 const people=HOME.map(([x,z])=>k.person(x,z,GREY));
 k.label('6 workers',-3.1,0,2.5,'');k.label(c.variant?'API':'database',3.2,2.55,-2.5,'');
 const breaker=c.v0?k.label('breaker open',.1,2.8,HZ,'pill'):null;
 const tag=k.label('',.5,0,2.5,'');
 return {rack,bridge,people,tag,breaker};
}
async function act(k,c,{rack,bridge,people,tag,breaker}){
 const {v0:a,v1:b,v2:d}=c,at=(i,[x,z],ms=450)=>k.move(people[i],[x,0,z],ms,.35);
 const paint=(i,col)=>k.tint(people[i].m,col),lift=up=>{breaker.set(up?'breaker open':'breaker closed');return k.tween(350,q=>bridge.rotation.z=1.15*(up?q:1-q))};
 const health=()=>{rack.lamp(d?'ok':'off');return k.tint(rack.face,d?C.blue:C.off)};
 if(!a){                                        // every call is sent, and hangs
  await Promise.all(people.map(async(p,i)=>{await k.wait(i*200);await at(i,AT[i],550);await paint(i,C.gold)}));
  await k.wait(200);await health();
  await Promise.all(people.map((p,i)=>paint(i,C.red)));
  await Promise.all(people.slice(0,b?1:6).map(p=>k.hop(p)));
 }else{                                         // refused at once: they stay free
  await Promise.all(people.map(async(p,i)=>{await k.wait(i*70);await at(i,[-1-(i%3)*.25,HOME[i][1]*.5+HZ*.5],300);await k.shake(p);await at(i,HOME[i],300)}));
  tag.set('after the pause','');await health();await lift(false);
  if(b){
   await at(5,AT[1],600);
   if(d){await paint(5,C.green);await at(5,HOME[5],400);await Promise.all([0,1,2,3,4].map(async i=>{await k.wait(i*80);await at(i,AT[i],400);await paint(i,C.green)}));await at(5,AT[5],400)}
   else{await paint(5,C.red);await k.shake(people[5]);await lift(true);await Promise.all([0,1,2,3,4].map(i=>paint(i,C.green)))}
  }else{
   await Promise.all(people.map((p,i)=>at(i,AT[i],500)));
   rack.lamp('bad');await Promise.all([k.tint(rack.face,C.red),k.shake(rack),...people.map((p,i)=>paint(i,C.red))]);
  }
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>!c.v0?'Capping retries did not stop the calls. Each one still hung on the dead service until all six workers were stuck.'
  :!c.v1?(c.v2?(s.variant?'Every caller came back at once. This round asks for a single probe while the service is still down, with full traffic blocked.'
     :'The breaker saved the workers, but then every caller came back at once and overloaded the service that had just recovered.')
    :'The breaker saved the workers, but after the pause all callers rushed a service that was still down, instead of one test call.')
  :s.variant?'The probe succeeded, so full traffic came back. This round asks what happens while the service is still down: stay blocked.'
  :'The one probe failed, so the breaker stayed open and traffic never came back. This round must restore it after a healthy probe.',
 break:(s,c)=>!c.v0?(s.variant?'Without a breaker the workers got stuck on hanging calls, so there was never an open breaker for a probe to test.'
    :'Without a breaker the workers got stuck on hanging calls. The question keeps them protected and overloads the service later.')
  :s.variant===0?(c.v1?(c.v2?'Only one probe reached the recovered service and it passed, so nothing was overloaded.'
      :'One probe hit a service that was still down, so the breaker stayed open. Nothing was overloaded.')
    :'Every caller did come back at once, but the service was still down. The question is about overloading a service that is back.')
  :c.v1?'The probe found a healthy service, so the breaker closed. The question asks for a probe while the service is still down.'
  :c.v2?'Every caller hit a service that had recovered. The question asks for one probe while it is still down.'
  :'The service was still down, but every caller rushed it instead of one probe. The question asks to check a single probe.',
};
