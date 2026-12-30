import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick,badge} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const moved=a?2:6,ready=!!b,room=!!d,ok=!!a&&ready&&room;
 return {ok,summary:ok?'Only the newcomer’s share moves':'Migration disrupts requests',steps:[{name:'Key mapping',text:moved+' keys move',bad:!a},{name:'New owner',text:ready?'data present':'empty reads',bad:!ready},{name:'Copy load',text:room?'fits capacity':'overloaded',bad:!room}]};
}
export const spec={
 "controls": [
  {
   "name": "Mapping",
   "values": [
    "remainder",
    "partitions"
   ]
  },
  {
   "name": "New owner",
   "values": [
    "no copy",
    "copy first"
   ]
  },
  {
   "name": "Capacity",
   "values": [
    "nearly full",
    "headroom"
   ]
  }
 ],
 "context": [
  "Add server D",
  "Grow from 3 to 4 servers"
 ],
 "fixQ": [
  "Add a machine so that only its own share of keys moves, without serving missing data. Leave copying headroom.",
  "Grow from three machines to four, moving only the newcomer’s share of keys and never serving missing data. Leave copying headroom."
 ],
 "breakQ": [
  "Make reads fail even though key partitions stay fixed and copying has headroom.",
  "Make reads fail after a new machine joins, even with stable partitions and copying headroom."
 ],
 "fixWhy": "Keep key-to-partition mapping stable, copy the reassigned partitions before routing to their new owner, and leave capacity for copying.",
 "breakWhy": "Stable partition IDs do not copy data. Routing to the new owner before the copy finishes sends reads to an empty machine.",
 "real": "Use stable partitions, copy before routing, and keep capacity for migration work."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===1&&c.v1===0&&c.v2===1;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Keys are cubes in the colour of the machine that first had them, so that a glance shows how many moved.
const X=[-4,-1.35,1.35,4],RZ=-2.9,TZ=-.5,COL=[C.purple,C.cyan,C.brown],OLD=k=>k%3,NEW=[k=>k%4,k=>k===2||k===8?3:k%3];
const seat=(m,n)=>[X[m]+(n%2-.5)*.75,.5,TZ+(Math.floor(n/2)-.5)*.75];
function draw(k,c){
 const racks=X.map((x,m)=>k.rack(x,RZ,m<3?COL[m]:C.blue,{w:1.6,n:1}));
 X.forEach(x=>k.slab(x,TZ,1.9,1.8));
 const fill=[0,0,0,0],keys=[...Array(9).keys()].map(i=>{const m=OLD(i);return brick(k,...seat(m,fill[m]++),.56,.56,.56,COL[m])});
 // how busy each old machine is already
 X.slice(0,3).forEach(x=>{const h=c.v2?.5:1.7;k.box(k.group(x+1.05,0,RZ),.2,1.9,.2,.03,k.mat(C.white),0,.95,0);k.box(k.group(x+1.05,0,RZ+.03),.24,h,.24,.03,k.mat(c.v2?C.mute:C.gold),0,h/2,0)});
 const reader=k.person(0,3.2,C.mute);
 k.label('new',X[3],2.1,RZ,'');k.label('reads',-.9,.6,3.2,'');
 return {racks,keys,reader};
}
async function act(k,c,{racks,keys,reader}){
 const now=NEW[c.v0],stay=keys.map((_,i)=>now(i)===OLD(i)),fill=[0,0,0,0];
 // who stays closes up first, then the movers leave
 const order=[...keys.keys()].sort((a,b)=>stay[b]-stay[a]),lost=[];
 await Promise.all(order.filter(i=>stay[i]).map(i=>k.move(keys[i],seat(now(i),fill[now(i)]++),250)));
 const movers=order.filter(i=>!stay[i]);
 if(c.v1&&!c.v2){racks.slice(0,3).forEach(r=>{k.tint(r.face,C.red);k.shake(r)});badge(k,'gauge',X[1],2.2,RZ,'bad');await k.wait(400)}
 await Promise.all(movers.map(async(i,n)=>{await k.wait(n*110);const m=now(i),to=seat(m,fill[m]++);
  if(c.v1)await k.move(keys[i],to,520,1.6);
  else{await k.tween(260,q=>keys[i].scale.setScalar(1-.97*q));lost.push(i);keys[i].position.set(to[0],.24,to[2]);const hole=brick(k,to[0],.26,to[2],.56,.06,.56,C.white);hole.i=i}}));
 await k.wait(200);
 // three reads, of moved keys where there are any
 let bad=false;
 for(const i of movers.slice(-3)){
  const p=keys[i].position,b=k.ball(0,1.4,2.9,C.white,.22);await k.move(b,[p.x,.9,p.z],330,1);
  const ok=c.v1;b.m.color.set(ok?C.green:C.red);bad=bad||!ok;await k.move(b,[0,1.4,2.9],300,1);k.remove(b);
 }
 await k.tint(reader.m,bad?C.red:C.green);if(bad){k.label('nothing there',X[3]-.6,.3,TZ+1.5,'pill bad');await k.shake(reader)}
 await k.wait(350);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const reshuffled=c=>!c.v1?'6 of the 9 keys changed machine, and requests arrived before the data did. Reads came back empty instead of finding their keys.'
 :!c.v2?'The data was copied first, but 6 of the 9 keys had to move, onto machines that were already nearly full. The copying overloaded them.'
 :'No read came back empty, but 6 of the 9 keys had to be copied. Only the share of the new machine should move.';
export const miss={
 fix:(s,c)=>!c.v0?reshuffled(c)
  :c.v1?'Only 2 keys moved and were copied first, but the machines were already nearly full. The extra work of copying overloaded them.'
  :c.v2?'Only 2 keys moved and there was room, but requests went to the new owner before the data arrived. Reads there came back empty.'
  :'Requests went to the new owner before its data arrived, so reads came back empty. The machines also had no room for the copying.',
 break:(s,c)=>!c.v0?(c.v1?'Every read found its data, because it was copied first. And 6 of the 9 keys moved, while the question keeps the partitions fixed.'
   :'Reads did fail, but 6 of the 9 keys were reshuffled. The question asks for a failure even though keys stay in fixed partitions.')
  :c.v1?(c.v2?'The data was copied before requests went to the new owner, so every read found it. No read failed.'
   :'The data was copied first, so every read found it. The machines were overloaded, but the question asks for copying with room to spare.')
  :'Reads did fail, but the machines were also nearly full. The question asks for a failure even when copying has spare room.',
};
