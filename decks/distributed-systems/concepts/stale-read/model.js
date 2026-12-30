import {C} from '../../../../cards/stage.js';
import {network} from "../../network.js";
export function simulate(c){const down=c.mode===0&&!!c.v&&c.a===2,has=c.a!==0&&!down,gate=c.b===1,available=c.b!==2&&!down,monotonic=has||gate;return {has,gate,available,monotonic,note:down&&c.b!==2?'No answer: that follower is down':c.b===2?'Read still waiting for every copy':!monotonic?'Read returned the old value':c.a===0?'Gate held until the copy landed':'Read returned the new value'}}
const spec={controls:[["Read route", ["lagging follower", "leader", "caught-up follower"]], ["Freshness gate", ["none", "minimum version", "wait for every copy"]]],sim:simulate,rounds:[{q:s=>`Read your new value with a minimum-version gate. ${s.v?'The caught-up follower is down for repair':'A follower is caught up; offload the read there'}. Avoid waiting for every copy.`,ok:(c,r)=>r.gate&&r.available&&c.a===(c.v?1:2),why:"Route to a caught-up follower and require at least the saved version. A version gate makes the freshness requirement explicit."},{q:s=>`A ${s.v?'checkout':'profile'} write was confirmed. Reproduce a read returning the older value while all servers are healthy.`,ok:(c,r)=>c.a===0&&c.b===0&&!r.monotonic&&r.available,why:"A healthy follower can still lag. Reading it without a freshness gate returns old data after the leader confirmed the write."}],real:"Freshness is a routing requirement, not an automatic consequence of acknowledgement."};
export const {tasks,figures,button}=network(spec);
import {steps,options,place} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
export const settings=()=>[options('a','Read from',['Lagging','Leader','Caught up']),options('b','Check',['None','Minimum version','Every copy'])];
export function timeline(g,c){
 const r=simulate(c),now=c.v?9:5,old=now-1,down=c.mode===0&&!!c.v,X=[-3.8,0,3.8],Z=-2.6,HOME=[0,3],at=[X[c.a]*.72,-.1+.3],events=[];
 X.forEach((x,i)=>{if(i!==1)g.link([0,Z],[x,Z],C.steel,.24);g.link([x,Z],HOME,i===c.a?C.blue:C.steel,i===c.a?.24:.1)});
 const dbs=X.map((x,i)=>database(g,x,Z,i===2&&down?C.off:i===1?C.blue:C.sky));
 ['Lagging','Leader',down?'Down':'Caught up'].forEach((t,i)=>g.label(t,X[i],0,-5.4));
 const versions=X.map((x,i)=>g.label(i===2&&down?'':'v'+old,x+(i===2?1.45:-1.45),0,Z+.95,'id'));
 const reader=g.person(...HOME,C.purple),said=g.label('You',1.9,0,3);
 events.push(a=>{versions[1].set('v'+now);if(!down)versions[2].set('v'+now);if(a)g.hop(dbs[1]);return 'You save v'+now+', and the leader confirms it. One follower does not have it yet.'});
 events.push(a=>{place(g,reader,at[0],0,at[1],a);return 'You read from '+['the lagging follower','the leader','the follower that caught up'][c.a]+'.'});
 const dead=down&&c.a===2;
 if(!dead&&c.b===1)events.push(a=>{const had=c.a>0;versions[0].set('v'+(had?old:now));if(a)g.hop(dbs[c.a]);return had?'It has at least v'+now+', so it may answer.':'It only has v'+old+'. The read waits until v'+now+' arrives.'});
 if(!dead&&c.b===2)events.push(()=>'The read waits until every copy has v'+now+'. One is far behind.');
 const good=r.available&&r.monotonic;
 events.push(a=>{
  if(!r.available){reader.m.color.set(C.red);said.set('No answer','bad');return dead?'That follower is down for repair. No answer comes.':'The slow copy holds up everybody. You are still waiting.'}
  place(g,reader,...[HOME[0],0,HOME[1]],a);reader.m.color.set(good?C.green:C.red);said.set('Reads v'+(good?now:old),good?'':'bad');
  return good?'You get v'+now+', the version you saved.':'You get v'+old+'. Your own change seems to be gone.'});
 return steps(r,good,'You save a change and read it back at once. Which copy will answer?',events,1300);
}
