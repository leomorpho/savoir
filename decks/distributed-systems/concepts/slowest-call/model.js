import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const slow=c.b!==2,optional=c.b===1,fallback=c.a===1,fast=!slow||optional&&fallback;return {fast,optional,fallback,slow,note:fast?(slow?'Page left early with one gap':c.a===2?'All answered, one after another':'Page returned quickly'):c.a===2?'Serial calls stacked up the wait':optional?'Page waited for the optional call':'Page waited for the critical call'}}
const spec={controls:[["Page dependency", ["wait for all", "optional fallback", "serial all"]], ["Slow call", ["critical", "optional", "none"]]],sim:simulate,rounds:[{q:s=>`One stalled call is ${s.v?'optional; keep the page fast with a fallback':'critical; preserve correctness by waiting for it in parallel with the others'}. Configure the dependency and page policy.`,ok:(c,r)=>c.v?r.fast&&r.optional&&r.fallback:!r.fast&&!r.optional&&c.a!==2,why:"A deadline plus fallback can remove an optional branch from the page's critical path. Waiting for all makes that branch decisive."},{q:s=>`Demonstrate that parallel fan-out still produces a slow page when one critical branch stalls on ${s.v?'checkout':'login'}.`,ok:(c,r)=>r.slow&&!r.optional&&!r.fast&&c.a!==2,why:"Parallel execution removes serial sums, but a page that needs every result still waits for the slowest required call."}],real:"Optional fallbacks change dependencies; parallelism alone does not remove tail latency."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// A page needs three answers. The right-hand call is the one the page could do without.
const X=[-3.1,0,3.1],Z=-3.4,PZ=.7,SX=i=>(i-1)*1.3,NEUTRAL=C.mute;
function draw(k,c){
 const slow=[1,2,-1][c.b];
 X.forEach((x,i)=>k.link([x,Z],[SX(i),PZ],i===2?C.grey:NEUTRAL,i===2?.12:.22));
 const racks=X.map((x,i)=>k.rack(x,Z,i===slow?C.gold:C.blue,{w:1.4,n:1}));
 X.forEach((x,i)=>{const t=[i===slow?'stalled':'',i===2?'optional':''].filter(Boolean).join(', ');if(t)k.label(t,x,2,Z,i===slow?'pill gold':'')});
 const page=k.group(0,0,PZ);page.m=k.mat(C.pale);k.box(page,4.1,.2,1.4,.08,page.m,0,.1,0);
 [0,1,2].forEach(i=>k.box(page,.95,.06,.95,.02,k.mat(NEUTRAL),SX(i),.22,0));
 const name=k.label('page',0,.1,PZ+1.35,'');
 // the requests about to leave: together, or in single file; a fallback keeps a spare answer ready
 const balls=[0,1,2].map(i=>k.ball(...(c.a===2?[-2.5-i*.55,.3,PZ]:[SX(i),.7,PZ]),C.white,.24));
 const spare=c.a===1?k.group(2.75,.3,PZ):null;
 if(spare)k.box(spare,.65,.4,.65,.1,k.mat(NEUTRAL),0,0,0);
 return {slow,page,name,balls,spare};
}
async function act(k,c,{slow,page,name,balls,spare}){
 const r=simulate(c),answer=(i,col)=>{const o=k.group(SX(i),.45,0,page);o.m=k.mat(col);k.box(o,.65,.4,.65,.1,o.m,0,0,0);return o};
 let done=false;
 const call=async i=>{
  const b=balls[i];await k.move(b,[X[i],.7,Z+1],450,.6);
  if(i===slow){b.m.color.set(C.gold);await k.move(b,[(X[i]+SX(i))/2,.7,(Z+PZ)/2],1600);if(done)return;await k.move(b,[SX(i),.7,PZ],900)}
  else await k.move(b,[SX(i),.7,PZ],450);
  k.remove(b);answer(i,C.white);
 };
 if(c.a===2){for(let i=0;i<3;i++)await call(i)}
 else if(c.a===1){const extra=call(2);extra.catch(()=>{});   // it may still be on its way when the board is cleared
  await Promise.all([call(0),call(1)]);if(slow===2){done=true;await k.move(spare,[SX(2),.45,PZ],350,.6)}else await extra}
 else await Promise.all([0,1,2].map(call));
 const gap=c.a===1&&slow===2;
 k.tint(page.m,r.fast?C.green:C.gold);name.set('','none');
 await k.wait(250);await k.move(page,[0,0,PZ+.5],450);
 k.label(r.fast?(gap?'quick, one gap':'quick page'):'slow page',0,.1,PZ+1.7,'pill '+(r.fast?'green':'gold'));
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>{
  if(s.v){
   if(c.b===2)return 'No call was slow, so the page was quick anyway. This does not test what happens when the optional call stalls.';
   if(c.b===0)return 'You stalled the critical call, which has no fallback, so the page is late. In this question the stalled call is optional.';
   return c.a===2?'The calls run one after another, so their waits add up and the page still waits for the stalled optional one.'
    :'The page waits for every answer, so the stalled optional call makes the whole page late.';
  }
  if(c.b===2)return 'No call stalled, so this does not show how the page handles a slow critical call.';
  if(c.b===1)return c.a===1?'You stalled the optional call, and the page left early with a gap. Here the stalled call is the critical one.'
   :'You stalled the optional call. In this question the stalled call is the critical one, which the page cannot do without.';
  return 'The page waits for the critical call, but the calls run one after another. Their waits add up.';
 },
 adapt:(s,c)=>{
  if(c.b===2)return 'No call was slow, so the page came back quickly. Parallel calls can only look slow when one of them stalls.';
  if(c.b===1)return c.a===1?'The slow call was optional and the page used a fallback, so it left early. The question needs a critical call to stall.'
   :'The page was late, but because of the optional call. The question asks for a stall on a call the page cannot do without.';
  return 'The page was slow, but the calls ran one after another. The question asks to show it happens even when they run side by side.';
 },
};
