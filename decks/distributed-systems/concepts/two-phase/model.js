import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const known=c.b>0,consistent=c.a===0,done=known&&consistent;return {known,consistent,done,note:consistent?(known?(c.b===1?'Both committed as recorded':'Both aborted as recorded'):'Both wait, rows stay locked'):known&&(c.a===1)===(c.b===1)?'Guessed right without asking':'The two ended differently'}}
const spec={controls:[["Prepared participant", ["wait", "commit alone", "cancel alone"]], ["Coordinator record", ["unreachable", "commit recovered", "abort recovered"]]],sim:simulate,rounds:[{q:s=>`After voting yes, a participant loses the coordinator for ${s.v?'several minutes':'one minute'}. Preserve atomicity while the decision is unavailable.`,ok:(c,r)=>!r.known&&r.consistent,why:"After preparing, silence grants no right to choose. Waiting preserves the possibility that another participant already received a commit decision."},{q:s=>`The coordinator recovers its durable ${s.v?'abort':'commit'} decision. Finish consistently by following that recovered decision.`,ok:(c,r)=>r.done&&c.b===(c.v?2:1),why:"Recovery reads the durable global decision. Prepared participants follow it; they do not independently guess from elapsed time."}],real:"Atomic commitment can require blocking when a prepared participant cannot learn the decision."};
export const {tasks,figures,button,result}=network(spec);
// Two participants voted yes and keep their row caged until they learn the decision. The left one is the one the setting drives.
const X=[-2.8,2.8],Z=-.5,TOP=-3.8,NEUTRAL='#8a94a6';
function draw(k,c){
 const down=c.b===0;
 X.forEach(x=>k.link([0,TOP],down?[x*.45,TOP+(Z-TOP)*.45]:[x,Z],down?'#d3d8e0':NEUTRAL,.18));
 const boss=k.rack(0,TOP,C.blue);if(down){boss.down()}
 k.label(down?'unreachable':'coordinator',0,2.45,TOP,down?'pill off':'');
 const parts=X.map((x,i)=>{
  const pad=k.slab(x,Z,2.5,1.8,i?NEUTRAL:'#6f86d6'),row=k.group(x,.5,Z),cage=k.group(x,0,Z),dark=k.mat(C.dark);
  row.m=k.mat(C.white);k.box(row,1.5,.45,.8,.08,row.m,0,0,0);
  for(const a of [-1,1]){for(const b of [-1,1])k.box(cage,.1,1,.1,.03,dark,a*.95,.72,b*.6);k.box(cage,2,.1,.1,.03,dark,0,1.22,a*.6);k.box(cage,.1,.1,1.3,.03,dark,a*.95,1.22,0)}
  return {x,pad,row,cage}});
 // a participant that will not wait already holds its own key
 let key;
 if(c.a){key=k.group(X[0],.35,2.4);key.m=k.mat(c.a===1?C.green:NEUTRAL);k.box(key,.5,.22,.5,.1,key.m,-.45,0,0);k.box(key,.8,.14,.14,.05,key.m,.15,0,0);k.box(key,.14,.14,.3,.04,key.m,.45,0,.18)}
 const tags=parts.map(p=>k.label('voted yes',p.x,.1,Z+1.6,'pill'));
 return {boss,parts,key,tags};
}
async function act(k,c,{boss,parts,key,tags}){
 const open=async(i,commit)=>{await k.move(parts[i].cage,[X[i],2.4,Z],350);k.remove(parts[i].cage);await k.tint(parts[i].row.m,commit?C.green:NEUTRAL,250);
  tags[i].set(commit?'committed':'aborted','pill '+(commit?'green':'off'))};
 const known=c.b>0,decision=c.b===1,own=c.a===1;
 if(c.a){await k.move(key,[X[0],1.9,Z],450,.5);k.remove(key);await open(0,own);await k.wait(300)}
 if(known){
  await Promise.all((c.a?[1]:[0,1]).map(async i=>{const b=k.ball(0,1.9,TOP,decision?C.green:NEUTRAL,.28);await k.move(b,[X[i],1.6,Z],700,1);k.remove(b);await open(i,decision)}));
 }else if(c.a){await k.wait(300);await open(1,!own)}        // the other one may already have been told the opposite
 else{await Promise.all(parts.map(p=>k.shake(p.cage)));tags.forEach(t=>t.set('still locked','pill'))}
 await k.wait(200);
 const other=known?decision:!own,split=c.a&&own!==other;
 const say=(t,cls)=>k.label(t,0,.6,Z,'pill '+cls);
 if(split){parts.forEach(p=>k.tint(p.pad.m,C.red));say('they disagree','bad');await Promise.all(parts.map(p=>k.shake(p.row)))}
 else if(c.a){k.tint(parts[0].pad.m,C.gold);say('lucky guess','gold')}
 else say(known?'same ending':'nobody guesses',known?'green':'');
 await k.wait(500);
 return verdict(c);
}
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const verdict=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
