import {C} from '../../../../cards/stage.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const path=!!a,grace=!!b,stalled=!!d,reply=path&&!stalled,kept=reply||grace,ok=variant?stalled&&grace:path&&!stalled&&!grace;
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
  "A peer can answer. Keep the target without adding a suspicion wait.",
  "Every probe stalls briefly. Keep the target when it refutes suspicion before expiry."
 ],
 "breakQ": [
  "Show why indirect probes alone do not protect a temporarily stalled target.",
  "Show why a suspicion period alone does not repair the broken probe path."
 ],
 "fixWhy": "Use independent probe paths and a suspicion period. A peer reply disproves death; a recovering target can refute suspicion.",
 "breakWhy": "Independent paths help with a bad link, not a stalled target. A suspicion period gives the target a chance to refute the report, but it is not evidence that a path works.",
 "real": "Probe through independent peers, mark suspected first, and allow refutation before declaring death."
};
spec.run=simulate;
spec.breaks=(r,c)=>(c.variant===0?c.v0===1&&c.v1===0&&c.v2===1:c.v0===0&&c.v1===1&&c.v2===0);
export const {tasks,figures,button,settings:states}=traceModel(spec);
import {steps,options,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
export const settings=()=>[
 options('v2','Fault',['Link cut','Target frozen']),options('v0','Second probe',['Same path','Via helper']),options('v1','No reply',['Remove now','Suspect first'])
];
export function timeline(g,c){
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
  a=>{probe([ME,cut?stop:near],C.red,a);return cut?'Your probe is lost on the broken link.':'Your probe arrives, but the target is frozen and stays silent.'},
  a=>{
   if(!c.v0){probe([ME,cut?[stop[0]-.5,stop[1]+.6]:[near[0]-.5,near[1]+.6]],C.red,a);return 'The second probe takes the same path. It fails in the same way.'}
   if(cut){probe([ME,HELP,IT,HELP,[ME[0]+.9,ME[1]]],C.green,a);return 'The helper’s path works. The target answers through it.'}
   probe([ME,HELP,[.75,-1.65]],C.red,a);return 'The helper reaches the target too, but a frozen target cannot answer.';
  }];
 if(!reply)events.push(()=>{state.set(c.v1?'Suspected':'Removed',c.v1?'':'bad');it.m.color.set(c.v1?C.gold:C.red);return c.v1?'It is only suspected. The others are told, and it gets time to object.':'Two probes failed, so it is declared dead at once.'});
 if(!reply&&c.v1)events.push(a=>{probe([IT,HELP,[ME[0]+.9,ME[1]]],C.green,a);if(a)g.hop(it);return cut?'The target hears of it through the helper and objects.':'The target wakes, hears that it is suspected and objects.'});
 events.push(()=>{it.m.color.set(kept?C.green:C.red);state.set(kept?'Kept':'Removed',kept?'':'bad');
  return reply?'A second path showed that only the link was broken.':kept?cut?'It was kept. The broken link is still there.':'The wait gave a frozen machine time to wake up.':cut?'A healthy machine was removed because of one bad link.':'A living machine was removed. It was only frozen.'});
 return steps(r,!!kept,'The target is alive. Will you find out in time?',events,1500);
}
