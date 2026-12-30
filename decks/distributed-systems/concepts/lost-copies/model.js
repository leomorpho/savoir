import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const canAck=a<2||!!b,copied=a>0&&canAck,survives=copied&&(!!d||a===2),ok=a===1&&!b&&!!d;
 return {ok,summary:!canAck?'Write waits for the slow follower':!survives?'Confirmed write is gone':ok?'Confirmed write survived takeover':'Survived, but no follower was slow',states:['',canAck?'acked':'waiting',survives?'kept':'gone'],steps:[{name:'Acknowledge',text:canAck?['1 copy','2 copies','3 copies'][a]:'waiting',bad:!canAck},{name:'Leader loss',text:'leader gone',bad:true},{name:'Takeover',text:!canAck?'no ack to lose':survives?'write present':'write missing',bad:canAck&&!survives}]};
}
export const spec={
 "controls": [
  {
   "name": "Confirm after",
   "values": [
    "leader only",
    "majority",
    "all copies"
   ]
  },
  {
   "name": "Follower",
   "values": [
    "slow",
    "available"
   ]
  },
  {
   "name": "Promote",
   "values": [
    "other follower",
    "most current"
   ]
  }
 ],
 "context": [
  "Leader dies after confirmation",
  "Leader lost after acknowledging"
 ],
 "fixQ": [
  "Confirm despite one slow follower, then promote a copy that preserves the acknowledged write.",
  "Confirm despite one slow follower, then promote a copy that preserves the acknowledged write."
 ],
 "breakQ": [
  "Lose a write by confirming before either follower has a copy.",
  "Wait for a majority, then promote the other follower before its copy arrives."
 ],
 "fixWhy": "Wait for enough durable copies before acknowledging, and promote a copy that contains the write. Waiting for all copies blocks on a slow follower.",
 "breakWhy": "The number of eventual copies is not the number present at acknowledgement. Even a replicated write can be lost if recovery deliberately promotes a copy that lacks it.",
 "real": "Acknowledge after a durable majority and promote a copy holding the write; all-copy acknowledgement sacrifices availability."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0:c.v0===1&&c.v2===0;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// One leader and two followers. The writer's flag goes up when the leader says "saved"; then the leader is lost.
const AT=[[-3,-1.1],[0,-3.7],[3,-1.1]],NEUTRAL=C.mute,WRITER=C.purple;
const slot=i=>[AT[i][0],.3,AT[i][1]+1.45];
function draw(k,c){
 const racks=AT.map(([x,z])=>k.rack(x,z,NEUTRAL));
 AT.forEach((a,i)=>i!==1&&k.link(AT[1],a,C.steel,.16));
 AT.forEach((a,i)=>k.slab(a[0],a[1]+1.45,1.2,.8,C.dark,.1));
 const leader=k.label('leader',0,2.45,AT[1][1],'');
 if(!c.v1)k.label('slow',AT[2][0],2.45,AT[2][1],'pill gold');
 // whom the settings will promote
 const up=c.v2?0:2;k.slab(AT[up][0],AT[up][1],2.3,2,C.sky,.07);
 const next=k.label('next leader',AT[up][0]+(up?.6:-.6),.1,AT[up][1]+2.5,'');
 const writer=k.person(-1.1,2.4,WRITER);writer.scale.setScalar(.8);
 const pole=k.group(-.35,0,2.4);k.box(pole,.08,1.7,.08,.03,k.mat(C.dark),0,.85,0);
 const flag=k.group(-.35,.35,2.4);flag.m=k.mat(C.white);k.box(flag,.8,.45,.06,.02,flag.m,.45,0,0);
 return {racks,leader,next,up,writer,flag};
}
async function act(k,c,{racks,leader,next,up,writer,flag}){
 const r=simulate(c),a=c.v0,slowF=!c.v1;
 const block=(x,y,z,col=C.white)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,.75,.4,.55,.08,o.m,0,0,0);return o};
 const copies=[];
 const w=block(-1.1,1.8,2.4);await k.move(w,slot(1),500,1);copies[1]=w;
 // the leader sends a copy to each follower; how many must land before the flag goes up is the setting
 const mid=i=>[AT[i][0]*.5,.3,(AT[1][1]+AT[i][1])/2+.7];
 const send=async i=>{const b=block(...slot(1));
  const late=i===2?(a<2||slowF):a<1;
  if(late){if(i===2&&slowF)b.m.color.set(C.gold);await k.move(b,mid(i),i===2&&slowF?900:450);return b}
  await k.move(b,slot(i),500,.8);copies[i]=b;return b};
 const sent=await Promise.all([send(0),send(2)]);
 const acked=!(a===2&&slowF);
 if(acked){await k.move(flag,[-.35,1.45,2.4],350);await k.tint(flag.m,C.green)}
 else{await k.shake(flag);k.label('not confirmed',1,.3,3,'pill')}
 await k.wait(450);
 // the leader is lost, and whatever had not arrived goes with it
 racks[1].down();k.shake(racks[1]);leader.set('lost','pill off');k.tint(w.m,C.off);
 sent.forEach((b,n)=>{if(!copies[n?2:0])k.remove(b)});
 await k.wait(400);
 next.set('new leader','');await k.hop(racks[up]);
 if(acked&&r.states[2]==='kept'){await k.tint(copies[up].m,C.green);await k.hop(copies[up]);k.label('write kept',1,.3,3,'pill green')}
 else if(acked){
  k.slab(slot(up)[0],slot(up)[2],1.2,.8,C.red,.16);
  await k.tint(flag.m,C.red);await k.shake(writer);k.label('write gone',1,.3,3,'pill bad');
 }
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.v0===0)return 'The leader said saved while it held the only copy. When it was lost, the write was gone, whoever took over.';
  if(c.v0===2)return c.v1?'The write survived, but no follower was slow here. Waiting for all copies would hang as soon as one is slow.'
   :'The leader waits for all copies, so the slow follower holds up the confirmation. The writer is left waiting.';
  if(c.v2)return 'The write survived, but no follower was slow. The question asks what happens when one follower cannot reply in time.';
  return 'The write was confirmed by two copies, but the follower without it took over. The confirmed write is gone.';
 },
 break:(s,c)=>{
  if(c.v0===2&&!c.v1)return 'The leader is still waiting for the slow follower, so it never said saved. No confirmed write could be lost.';
  if(c.variant===0){
   if(c.v0===2)return 'Both followers had a copy before the leader said saved, so the write survived. Confirm before they have it.';
   return c.v2?'The leader waited for one follower to save it, and that copy took over. The write survived.'
    :'The write was lost, but one follower did have a copy at confirmation. The question asks to confirm before either follower has one.';
  }
  if(c.v0===0)return 'The write was lost, but the leader did not wait for a majority. It said saved while it held the only copy.';
  if(c.v0===2)return 'The leader waited for every copy, so whichever follower took over had the write. Nothing was lost.';
  return 'The follower that already had the write took over, so it survived. The failure needs the one still without a copy.';
 },
};
