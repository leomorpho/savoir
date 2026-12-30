import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const known=c.b>0,consistent=c.a===0,done=known&&consistent;return {known,consistent,done,note:consistent?(known?(c.b===1?'Both committed as recorded':'Both aborted as recorded'):'Both wait, rows stay locked'):known&&(c.a===1)===(c.b===1)?'Guessed right without asking':'The two ended differently'}}
const spec={controls:[["Prepared participant", ["wait to be told", "commit alone", "cancel alone"]], ["Coordinator record", ["unreachable", "commit recovered", "abort recovered"]]],sim:simulate,rounds:[{q:s=>`After voting yes, a participant loses the coordinator for ${s.v?'several minutes':'one minute'}. Preserve atomicity while the decision is unavailable.`,ok:(c,r)=>!r.known&&r.consistent,why:"After preparing, silence grants no right to choose. Waiting preserves the possibility that another participant already received a commit decision."},{q:s=>`The coordinator recovers its durable ${s.v?'abort':'commit'} decision. Finish consistently by following that recovered decision.`,ok:(c,r)=>r.done&&c.b===(c.v?2:1),why:"Recovery reads the durable global decision. Prepared participants follow it; they do not independently guess from elapsed time."}],real:"Atomic commitment can require blocking when a prepared participant cannot learn the decision."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Two participants voted yes and keep their row caged until they learn the decision. The left one is the one the setting drives.
const X=[-2.8,2.8],Z=-.5,TOP=-3.8,NEUTRAL=C.mute;
function draw(k,c){
 const down=c.b===0;
 X.forEach(x=>k.link([0,TOP],down?[x*.45,TOP+(Z-TOP)*.45]:[x,Z],down?C.grey:NEUTRAL,.18));
 const boss=k.rack(0,TOP,C.blue);if(down){boss.down()}
 k.label(down?'unreachable':'coordinator',0,2.45,TOP,down?'pill off':'');
 const parts=X.map((x,i)=>{
  const pad=k.slab(x,Z,2.5,1.8,i?NEUTRAL:C.sky),row=k.group(x,.5,Z),cage=k.group(x,0,Z),dark=k.mat(C.dark);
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
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const did=c=>c.a===1?'committed':'cancelled',word=b=>b===1?'commit':'abort';
export const miss={
 repair:(s,c)=>c.b===0?(c.a===1?'It committed on its own without knowing the decision. The other one may be told to abort, so they can end differently.'
    :'It cancelled on its own without knowing the decision. The other one may already have committed, so only part of the work happens.')
  :c.a===0?'Waiting was safe, but here the record came back and decided. The question is about the time when the decision cannot be learned.'
  :(c.a===1)===(c.b===1)?'It decided alone and only matched the record by luck. The question is about the time when that record cannot be reached.'
  :'It '+did(c)+' alone, but the record said '+word(c.b)+'. One participant committed and the other did not.',
 adapt:(s,c)=>{const real=s.v?2:1;
  return c.a===0?(c.b===0?'Both kept waiting with their rows locked. That is safe, but the decision was never recovered, so the work never finished.'
     :'Both followed a decision to '+word(c.b)+', but this time the coordinator had recorded '+word(real)+'.')
   :c.b===0?'One participant '+did(c)+' alone while the coordinator could not be reached. The other can end the opposite way.'
   :(c.a===1)!==(c.b===1)?'It '+did(c)+' alone, but the record said '+word(c.b)+'. The two participants ended differently.'
   :c.b===real?'Its guess matched the recovered decision by luck. After voting yes, it must learn the decision before it acts.'
   :'It acted alone, and the coordinator had recorded '+word(real)+' this time, not '+word(c.b)+'.'},
};
