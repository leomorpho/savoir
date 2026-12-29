import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const current=c.a===c.v,votes=c.a===2?0:c.b===0?3:c.b===1?(current?3:2):1;const elected=votes>=3;return {states:[c.a===2?'unreachable':current?'has write':'missing write',votes+' votes',elected?(current?'preserved':'lost'):'no leader'],elected,safe:!elected||current,checked:c.b===1,note:c.a===2?'No leader: candidate is offline':elected?(current?'New leader keeps the write':'Stale leader erased the write'):c.b===2?'No leader: only one vote':'No leader: longer logs refused'}}
const spec={controls:[["Candidate", ["candidate A", "candidate B", "offline"]], ["Voting", ["first reply", "compare logs", "one voter"]]],sim:simulate,rounds:[{q:s=>`The confirmed write is on candidate ${s.v?'B':'A'} and its voters. Elect safely after the leader crashes; require log comparison.`,ok:(c,r)=>r.elected&&r.safe&&r.checked,why:"Choose the reachable candidate that has the confirmed write, and compare logs. Asking first cannot make a missing write safe."},{q:s=>`Only candidate ${s.v?'B':'A'} has the confirmed write. Demonstrate how first-reply voting elects a stale reachable candidate.`,ok:(c,r)=>r.elected&&!r.safe,why:"First-reply voting lets a stale candidate win. The majority alone is insufficient when voters do not reject missing history."}],real:"Election rules must preserve confirmed history, as well as choose one winner."};
export const {tasks,figures,button,result}=network(spec);
// Five servers, each with its log in front. Three of them hold the confirmed write (gold); winning takes three votes.
const X=[-3.9,-1.95,0,1.95,3.9],Z=-2.7,NEUTRAL='#8a94a6';
function draw(k,c){
 const cand=[0,4,2][c.a],holders=c.v?[4,3,2]:[0,1,2],off=c.a===2;
 const block=(x,z,col)=>{const o=k.group(x,.18,z);o.m=k.mat(col);k.box(o,.95,.3,.55,.07,o.m,0,0,0);return o};
 k.slab(X[cand],Z,1.75,1.9,C.blue,.1);
 const racks=X.map(x=>k.rack(x,Z,NEUTRAL,{w:1.3,n:1}));
 if(off){racks[cand].down();k.label('offline',X[cand],2.2,Z,'pill off')}
 const logs=X.map((x,i)=>{block(x,-1.2,NEUTRAL);block(x,-.5,NEUTRAL);return holders.includes(i)?block(x,.2,C.gold):null});
 k.label('A',X[0],2,Z,'num');k.label('B',X[4],2,Z,'num');
 k.label('confirmed write',X[holders[1]],0,1.05,'pill');
 const say=k.label('needs 3 of 5 votes',0,4.2,Z,'pill');
 return {cand,holders,off,racks,logs,block,say};
}
async function act(k,c,{cand,holders,off,racks,logs,block,say}){
 const r=simulate(c),others=[0,1,2,3,4].filter(i=>i!==cand).sort((a,b)=>Math.abs(X[a]-X[cand])-Math.abs(X[b]-X[cand]));
 if(off){k.shake(racks[cand]);await k.wait(700);say.set('no leader','pill off');await k.wait(400);return verdict(c)}
 // who is asked: the first two to answer, everybody, or nobody else
 const asked=c.b===0?others.slice(0,2):c.b===1?others:[],has=holders.includes(cand);
 let yes=0;const vote=async(i,ok)=>{
  const b=k.ball(X[i],1.6,Z,C.white,.24),n=ok?yes++:0;
  if(ok&&n>2){k.remove(b);return}
  await k.move(b,ok?[X[cand]-.55+n*.55,3,Z]:[X[cand]+(i-cand)*.15,2.3,Z],550,i===cand?0:1);
  b.m.color.set(ok?C.green:C.red);
  if(!ok)await k.move(b,[X[i],1.65,Z],500,.7);
 };
 await vote(cand,true);
 const refuses=i=>c.b===1&&!has&&holders.includes(i);
 await Promise.all([...asked].sort((a,b)=>refuses(a)-refuses(b)).map(i=>vote(i,!refuses(i))));
 const votes=r.states[1].replace(/^1 votes/,'1 vote');
 if(!r.elected){say.set(votes+': no leader','pill off');await k.wait(600);return verdict(c)}
 say.set(votes+': new leader','pill '+(has?'green':'bad'));await k.wait(400);
 // the leader's log becomes everybody's log
 if(has){
  const sent=[0,1,2,3,4].filter(i=>!holders.includes(i)).map(async i=>{const o=block(X[cand],.2,C.green);await k.move(o,[X[i],.18,.2],600,1)});
  holders.forEach(i=>k.tint(logs[i].m,C.green));await Promise.all(sent);
 }else{
  await Promise.all(holders.map(i=>k.tint(logs[i].m,C.red,300)));
  await Promise.all(holders.map(i=>k.move(logs[i],[X[i],.18,2],600,.9)));
 }
 await k.wait(400);
 return verdict(c);
}
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const verdict=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
