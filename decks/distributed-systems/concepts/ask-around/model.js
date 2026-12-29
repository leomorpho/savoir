import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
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
export const {tasks,figures,button,result,settings}=traceModel(spec);
// You, a helper and the machine that did not answer. Your own road to it is broken, or it is just frozen for a while.
const ME=[-3,.9],HELP=[3,-.4],IT=[-.6,-3.4],NEUTRAL='#8a94a6',INK=['#7b61d1','#0fa3b1','#8a94a6'];
const lift=(p,y=1)=>[p[0],y,p[1]],mid=[(ME[0]+IT[0])/2,(ME[1]+IT[1])/2];
function draw(k,c){
 const cut=!c.v2;
 if(cut){k.link(ME,[mid[0]-.35,mid[1]+.62],NEUTRAL,.25);k.link([mid[0]+.35,mid[1]-.62],IT,NEUTRAL,.25);
  const x=k.group(mid[0],0,mid[1]),m=k.mat(C.red);for(const a of [.75,-.75]){const b=k.box(x,.85,.14,.14,.04,m,0,.15,0);b.rotation.y=a}
  k.label('link cut',mid[0]+1.3,.5,mid[1],'')}
 else k.link(ME,IT,NEUTRAL,.25);
 const way=c.v0?C.blue:'#d3d8e0';k.link(ME,HELP,way,c.v0?.25:.12);k.link(HELP,IT,way,c.v0?.25:.12);
 const [me,helper,it]=[ME,HELP,IT].map((p,i)=>k.person(...p,i===1&&!c.v0?'#c9ced8':INK[i]));
 k.label('you',ME[0]-.75,1.3,ME[1],'');k.label('helper',HELP[0],2.25,HELP[1],'');
 let frozen;if(!cut){it.scale.y=.65;k.tint(it.m,C.gold);frozen=k.label('frozen',IT[0]+1.3,.8,IT[1],'pill gold')}
 // with a waiting time there is an hourglass beside the target
 let glass;if(c.v1){glass=k.group(IT[0]-1.3,0,IT[1]);const m=k.mat(C.white),sand=k.mat(NEUTRAL);k.box(glass,.6,.1,.5,.03,sand,0,.06,0);k.box(glass,.6,.1,.5,.03,sand,0,1.06,0);k.box(glass,.42,.4,.3,.12,m,0,.33,0);k.box(glass,.42,.4,.3,.12,m,0,.8,0);k.box(glass,.14,.2,.14,.05,m,0,.57,0)}
 return {me,helper,it,frozen,glass};
}
async function act(k,c,{it,frozen,glass}){
 const cut=!c.v2,probe=()=>k.ball(...lift(ME),C.white,.26);
 const direct=async()=>{const b=probe();
  if(cut){await k.move(b,lift(mid,.8),400,.5);b.m.color.set(C.red);await k.move(b,[mid[0]-.4,.3,mid[1]+.7],200)}
  else{await k.move(b,[IT[0],1,IT[1]+.7],500,.6);await k.wait(150);b.m.color.set(C.red)}
  await k.wait(150);k.remove(b)};
 await direct();
 let reply=false;
 if(!c.v0)await direct();
 else{
  const b=probe();await k.move(b,lift(HELP),400,.6);await k.move(b,lift(IT),400,.6);
  if(cut){reply=true;b.m.color.set(C.green);await k.move(b,lift(HELP),350,.6);await k.move(b,lift(ME),350,.6)}
  else{await k.wait(200);b.m.color.set(C.red)}
  k.remove(b);
 }
 const flag=(t,cls)=>k.label(t,IT[0],2.35,IT[1],'pill '+cls);
 if(reply){await k.hop(it);k.tint(it.m,C.green);flag('alive','green')}
 else if(!c.v1){await k.tint(it.m,C.red);flag('declared dead','bad');await k.shake(it)}
 else{
  const s=flag('suspect','off');await k.wait(350);
  // the news reaches it through others, and a frozen one wakes and objects
  const news=k.ball(...lift(HELP),NEUTRAL,.2);await k.move(news,lift(IT),500,.8);k.remove(news);
  if(!cut){await k.tween(300,q=>it.scale.y=.65+.35*q);frozen.set('','none')}
  const no=k.ball(...lift(IT),C.green,.26);await k.hop(it);await k.move(no,lift(HELP),350,.6);await k.move(no,lift(ME),350,.6);k.remove(no);
  if(glass)await k.shake(glass);
  k.tint(it.m,C.green);s.set('it objected','pill green');
 }
 await k.wait(500);
 return verdict(c);
}
const controls=spec.controls.map(({name,values},i)=>({key:'v'+i,name,values,at:[(i-1)*3.45,0,4.9],size:[3.2,2]}));
const verdict=c=>{const r=simulate(c);return {...r,achieved:c.target==='break'?spec.breaks(r,c):r.ok}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
