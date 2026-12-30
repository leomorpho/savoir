import {C} from '../../../../cards/stage.js';
import {steps,options,shown} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const path=!!a,grace=!!b,stalled=!!d,reply=path&&!stalled,kept=reply||grace,ok=variant?stalled&&grace:path&&!stalled;
 return {ok,summary:kept&&!ok&&stalled!==!!variant&&!(variant&&!path)?(variant?'Kept, but nothing was frozen':'Kept, but the link held'):reply?(grace?'Peer reached it; wait was needless':'A peer reached it'):kept?(stalled?'It woke and objected in time':'Path still broken after the wait'):stalled?'Frozen but alive, removed as dead':'Healthy machine removed as dead',steps:[{name:'Direct probe',text:'no reply',bad:true},{name:'Peer probe',text:reply?'target replies':stalled?'also waiting':'same bad path',bad:!reply},{name:'Membership',text:kept?'not dead':'false removal',bad:!kept}]};
}
export const spec={
 "controls": [
  {
   "name": "Second probe",
   "values": [
    "same path",
    "via peers"
   ]
  },
  {
   "name": "Declare dead",
   "values": [
    "immediately",
    "suspect first"
   ]
  },
  {
   "name": "Target",
   "values": [
    "local link cut",
    "target stalled"
   ]
  }
 ],
 "context": [
  "Observer A missed a reply",
  "Observer B missed a reply"
 ],
 "fixQ": [
  "Your link to the target is cut. Keep the target without needing a wait.",
  "The target is frozen for a moment. Keep it long enough to answer when it wakes."
 ],
 "breakQ": [
  "The target is frozen for a moment. Try through the helper and show how the target can still be removed.",
  "Your link to the target is cut. Keep the target even though both probes fail."
 ],
 "fixWhy": "A helper can reach the target around a broken link. If the target is frozen, waiting gives it time to wake and say it is alive.",
 "breakWhy": "Even a helper gets no reply until a frozen target wakes. With a cut link, the helper can tell the target it is suspected and carry its reply back.",
 "real": "Ask a helper to check. If neither probe gets a reply, mark the target as suspected and give it time to say it is alive."
};
spec.run=simulate;
spec.breaks=(r,c)=>(c.variant===0?c.v0===1&&c.v1===0&&c.v2===1:c.v0===0&&c.v1===1&&c.v2===0);
const trace=traceModel(spec);
export const {button}=trace;
const faults={fix:[0,1],break:[1,0]};
function round(task,target){
 // Saved attempts from the three-control model may still carry their old fault.
 const solved=(s,c)=>task.solved(s,{...c,v2:s.v2});
 return {...task,solved,
  make(r){
   const variant=r()<.5?0:1,s={variant,target,v2:faults[target][variant],show:['v0','v1']};
   const starts=setups(s).filter(c=>!solved(s,{...s,...c}));
   return {...s,...starts[Math.floor(r()*starts.length)]};
  },
  answer:s=>setups(s).find(c=>solved(s,{...s,...c}))
 };
}
export const tasks={fix:round(trace.tasks.fix,'fix'),break:round(trace.tasks.break,'break')};
export const figures={
 link:{variant:0,v0:0,v1:0,v2:0,show:['v0']},
 frozen:{variant:1,v0:1,v1:0,v2:1,show:['v1']}
};
export const settings=s=>shown([
 options('v2','Fault',['Link cut','Target frozen']),
 options('v0','Second probe',['Same path','Via helper']),
 options('v1','No reply',['Remove now','Suspect first'])
],s);
export function setups(s){
 return settings(s).reduce((all,[key,,values])=>all.flatMap(c=>values.map(([v])=>({...c,[key]:v}))),[{}]);
}
export function timeline(g,c){
 c={...c,v2:faults[c.target]?.[c.variant]??c.v2};
 const r=simulate(c),cut=!c.v2,reply=c.v0&&cut,kept=reply||!!c.v1,ME=[-3.7,1.8],HELP=[3.7,1.8],IT=[0,-2.6],mid=[(ME[0]+IT[0])/2,(ME[1]+IT[1])/2];
 g.link(ME,IT,C.steel,.24);g.link(ME,HELP,C.steel,.24);g.link(HELP,IT,C.steel,.24);
 if(cut)cross(g,mid[0],.25,mid[1],1);
 g.person(...ME,C.blue);g.person(...HELP,C.purple);const it=g.person(...IT,cut?C.mute:C.gold);
 g.label('You',ME[0],0,3.2);g.label('Helper',HELP[0],0,3.2);g.label('Target',2.4,0,-2.6);
 const state=g.label(cut?'Healthy':'Frozen',-1.9,0,-2.6);
 const probe=(path,col,a)=>{const b=g.ball(path[0][0],1,path[0][1],col,.3);if(!a){b.position.set(path.at(-1)[0],1,path.at(-1)[1]);return}
  path.slice(1).reduce((p,q)=>p.then(()=>g.move(b,[q[0],1,q[1]],380,.4)),Promise.resolve()).catch(()=>{})};
 const near=[IT[0]-.75,IT[1]+.95],stop=[mid[0]-.6,mid[1]+.72];
 const events=[
  a=>{probe([ME,cut?stop:near],C.red,a);return cut?'Your probe stops at the cut link.':'Your probe reaches the frozen target. It cannot answer yet.'},
  a=>{
   if(!c.v0){probe([ME,cut?[stop[0]-.5,stop[1]+.6]:[near[0]-.5,near[1]+.6]],C.red,a);return 'The second probe takes the same path and gets no reply.'}
   if(cut){probe([ME,HELP,IT,HELP,[ME[0]+.9,ME[1]]],C.green,a);return 'The target answers through the helper.'}
   probe([ME,HELP,[.75,-1.65]],C.red,a);return 'The helper reaches the frozen target. It still gets no reply.';
  }];
 if(!reply)events.push(()=>{state.set(c.v1?'Suspected':'Removed',c.v1?'':'bad');it.m.color.set(c.v1?C.gold:C.red);return c.v1?'You mark the target as suspected. News spreads while you wait.':'Neither probe got a reply, so you remove the target at once.'});
 if(!reply&&c.v1)events.push(a=>{probe([IT,HELP,[ME[0]+.9,ME[1]]],C.green,a);if(a)g.hop(it);return cut?'The helper brings news of the suspicion. The target says it is alive.':'The target wakes up and hears the news. It says it is alive.'});
 events.push(()=>{it.m.color.set(kept?C.green:C.red);state.set(kept?'Kept':'Removed',kept?'':'bad');
  if(reply)return c.target==='fix'&&c.v1?'The target replied through the helper, so no wait was needed.':'A reply through the helper kept the target in the group.';
  if(kept)return cut?'The target stayed in the group. The link is still cut.':'The wait gave the target time to wake up and stay in the group.';
  return cut?'A healthy target was removed because of one cut link.':'The target was removed during a short freeze.';
 });
 const initial=c.target
  ?(cut?'Your link to the target is cut.':'The target is frozen for a moment.')+' Watch what happens after the first probe fails.'
  :cut?'Your link to the target is cut, and there is no wait after two misses. Can the second probe get a reply?'
   :'The target is frozen, and the second probe goes through the helper. Can waiting give it time to wake up?';
 const ok=c.target?tasks[c.target].solved(c,c):kept;
 return steps(r,!!ok,initial,events,1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>s.variant||c.v0||!c.v1?'':'The target stayed only because you waited. Both probes used the cut link, and the question asks to keep the target without needing a wait.',
 break:(s,c)=>s.variant?c.v0?'The helper reached the target and got a reply, so it stayed. The task was to keep it even though both probes fail.':''
  :c.v0?c.v1?'The helper got no reply, but you only marked the target as suspected. It woke up in time and stayed in the group.':''
  :c.v1?'You waited, so the target woke up and stayed. The task was to try through the helper and still see the target removed.'
   :'The target was removed, but you never asked the helper. The task was to show that a probe through the helper does not save it either.',
};
