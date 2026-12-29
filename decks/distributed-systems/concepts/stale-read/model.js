import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const down=c.mode===0&&!!c.v&&c.a===2,has=c.a!==0&&!down,gate=c.b===1,available=c.b!==2&&!down,monotonic=has||gate;return {has,gate,available,monotonic,note:down&&c.b!==2?'No answer: that follower is down':c.b===2?'Read still waiting for every copy':!monotonic?'Read returned the old value':c.a===0?'Gate held until the copy landed':'Read returned the new value'}}
const spec={controls:[["Read route", ["lagging follower", "leader", "caught-up follower"]], ["Freshness gate", ["none", "minimum version", "wait for every copy"]]],sim:simulate,rounds:[{q:s=>`Read your new value with a minimum-version gate. ${s.v?'The caught-up follower is down for repair':'A follower is caught up; offload the read there'}. Avoid waiting for every copy.`,ok:(c,r)=>r.gate&&r.available&&c.a===(c.v?1:2),why:"Route to a caught-up follower and require at least the saved version. A version gate makes the freshness requirement explicit."},{q:s=>`A ${s.v?'checkout':'profile'} write was confirmed. Reproduce a read returning the older value while all servers are healthy.`,ok:(c,r)=>c.a===0&&c.b===0&&!r.monotonic&&r.available,why:"A healthy follower can still lag. Reading it without a freshness gate returns old data after the leader confirmed the write."}],real:"Freshness is a routing requirement, not an automatic consequence of acknowledgement."};
export const {tasks,figures,button,result}=network(spec);
// The leader and two followers hold a version as a pile of changes; the copy to one follower is still on the road.
const AT=[[-3.4,-1.5],[0,-3.9],[3.4,-1.5]],HOME=[0,2.5],NEUTRAL='#8a94a6';
const controls=[{key:'a',name:spec.controls[0][0],values:spec.controls[0][1],at:[-2.6,0,4.9]},{key:'b',name:spec.controls[1][0],values:spec.controls[1][1],at:[2.6,0,4.9]}];
const plate=(k,o,i,c)=>k.box(o,.95,.17,.7,.05,k.mat(c),0,.1+i*.21,0);
// a point on the reader's road, so many units in front of the server
const road=(at,d)=>{const [x,z]=AT[at],dx=HOME[0]-x,dz=HOME[1]-z,l=Math.hypot(dx,dz);return [x+dx/l*d,0,z+dz/l*d]};
function draw(k,c){
 const v=c.v?9:5,spot=c.a,down=c.mode===0&&!!c.v;   // the three routes are the three racks, left to right
 AT.forEach(a=>k.link(AT[1],a,'#aab3c2',.14));
 AT.forEach((a,i)=>k.link(a,HOME,i===spot?C.blue:'#d3d8e0',i===spot?.3:.14));
 const racks=[],stacks=AT.map(([x,z],i)=>{const r=racks[i]=k.rack(x,z,NEUTRAL),o=k.group(x,r.top,z);plate(k,o,0,NEUTRAL);plate(k,o,1,NEUTRAL);if(i)plate(k,o,2,C.dark);return o});
 const tags=['lagging','leader','caught up'].map((name,i)=>down&&i===2?k.label('down',AT[i][0],2.6,AT[i][1],'pill off'):k.label('v'+(i?v:v-1)+'<i>'+name+'</i>',AT[i][0],3.55,AT[i][1],'num'));
 if(down){racks[2].down();k.tint(stacks[2].children[2].material,'#59606c')}
 const copy=k.group(-1.7,.1,-2.7);plate(k,copy,0,C.dark);
 const reader=k.person(HOME[0],HOME[1],NEUTRAL),said=k.label('saved v'+v,HOME[0]+1.45,1,HOME[1],'pill');
 let gate;
 if(c.b){
  const p=road(spot,2.15),o=k.group(...p);o.rotation.y=Math.atan2(HOME[0]-AT[spot][0],HOME[1]-AT[spot][1]);
  for(const d of [-.75,.75])k.box(o,.18,.9,.18,.05,k.mat(C.dark),d,.45,0);
  const arm=k.group(0,.75,0,o),m=k.mat(NEUTRAL);k.box(arm,1.75,.22,.14,.06,m,0,0,0);
  gate={arm,m,tag:k.label(c.b===1?'needs v'+v:'needs every copy',p[0]+[-1.25,1.75,1.3][spot],[.1,.8,1.9][spot],p[2]+[.7,0,0][spot],'pill')};
 }
 return {v,spot,down,stacks,tags,copy,reader,said,gate};
}
async function act(k,c,{v,spot,down,stacks,tags,copy,reader,said,gate}){
 const walk=(p,ms)=>k.move(reader,p,ms),open=()=>{k.tint(gate.m,C.green);return k.move(gate.arm,[0,1.9,0],350)};
 said.set('','none');
 await walk(road(spot,gate?2.8:1.25),700);
 if(down&&spot===2&&c.b!==2){said.at(reader.position.x+1.6,1,reader.position.z);k.tint(reader.m,C.red);said.set('no answer','pill bad');await k.shake(reader);await k.wait(500);return verdict(c)}
 if(c.b===2){                                  // waits for every copy: the slow one does not arrive in time
  k.tint(gate.m,C.gold);k.tint(reader.m,C.gold,600);
  await k.move(copy,[-2.15,.1,-2.45],1600);await k.shake(reader);
  gate.tag.set('still waiting','pill gold');await k.wait(500);
  return verdict(c);
 }
 if(gate){
  if(spot===0){                                // the gate holds the read until the copy is there
   k.tint(reader.m,C.white);await k.wait(500);
   await k.move(copy,[AT[0][0],2.9,AT[0][1]],800,1);k.remove(copy);plate(k,stacks[0],2,C.dark);tags[0].set('v'+v+'<i>lagging</i>');await k.hop(stacks[0]);
   k.tint(reader.m,NEUTRAL);
  }
  await open();await walk(road(spot,1.25),350);
 }
 const fresh=spot>0||c.b===1,got=k.group(...road(spot,0));got.position.y=2.4;
 plate(k,got,0,NEUTRAL);plate(k,got,1,NEUTRAL);if(fresh)plate(k,got,2,C.dark);
 const at=road(spot,1.25);await k.move(got,[at[0],1.95,at[2]],400,.5);
 await Promise.all([walk([HOME[0],0,HOME[1]],700),k.move(got,[HOME[0],1.95,HOME[1]],700)]);
 const col=fresh?C.green:C.red;k.tint(reader.m,col);got.children.forEach(o=>k.tint(o.material,col));
 said.set('reads v'+(fresh?v:v-1),'pill '+(fresh?'green':'bad'));
 if(!fresh){k.shake(got);await k.shake(reader)}
 await k.wait(500);
 return verdict(c);
}
const verdict=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
