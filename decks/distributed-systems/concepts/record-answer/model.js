import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const recorded=c.a===1,stable=c.b===1||(c.mode===0&&!c.v),exec=c.b!==2;
 const note=!exec?'Unfinished actions were skipped':!recorded?'Recovery got a different plan'
  :!stable?(c.mode===1?'Duplicate effects reproduced':'Fresh IDs repeated an action'):c.mode===1?'Stable IDs stopped the duplicates':!c.v&&c.b===1?'Works, but IDs were not needed':'Plan and effects survive retry';
 return {recorded,stable,exec,note}}
const spec={controls:[["Model answer", ["ask again", "record answer", "record prompt"]], ["Action identity", ["fresh IDs", "stable IDs", "skip actions"]]],sim:simulate,rounds:[{q:s=>`A generated plan crashed halfway. Its actions are ${s.v?'non-idempotent unless stable IDs are supplied':'naturally idempotent and need no IDs'}. Recover the saved plan and use only the identity mechanism needed.`,ok:(c,r)=>r.recorded&&r.exec&&(c.v?r.stable:c.b===0),why:"Record the actual answer. Non-idempotent effects need stable identities; naturally idempotent effects do not need extra deduplication. Saving only the prompt cannot reproduce the plan."},{q:s=>`The original generated plan is saved. Its non-idempotent actions may have completed before ${s.v?'a lost reply':'a crash'}. Reproduce duplicate effects without changing the saved plan.`,ok:(c,r)=>r.recorded&&r.exec&&!r.stable&&c.b===0,why:"Saving the plan preserves decisions, but does not deduplicate its actions. A fresh action ID can repeat an effect that happened before the result was recorded."}],real:"Reproducible decisions and duplicate-safe effects solve different recovery problems."};
export const {tasks,figures,button,result}=network(spec);
// The model writes a plan of two actions. The worker does the first one and dies; a new worker must finish the same plan.
const MX=-3.5,TX=-.2,BZ=-3,WX=-1.7,WZ=.4,OX=[1.9,3.5],OZ=[-.5,1.2],GREY='#8a94a6';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
const done=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
const safe=c=>(c.mode||0)===0&&!c.v;
// an action's shape says what it is; a different plan asks for different things
function shape(k,kind,x,y,z,col,s=1){
 let o;
 if(kind===1)o=k.ball(x,y,z,col,.3);
 else if(kind===2){o=k.group(x,y,z);const d=k.disc(0,-.2,0,.34,.4,col);o.add(d);o.m=d.m}
 else{o=k.group(x,y,z);o.m=k.mat(col);k.box(o,.5,.5,.5,.08,o.m,0,0,0)}
 o.scale.setScalar(s);return o;
}
function plan(k,kinds,x,y,z,col){
 const o=k.group(x,y,z);o.m=k.mat(C.white);k.box(o,1.5,.14,1.05,.05,o.m,0,0,0);
 kinds.forEach((n,i)=>o.add(shape(k,n,i*.66-.33,.3,0,col,.8)));return o;
}
function draw(k,c){
 const model=k.rack(MX,BZ);
 k.slab(TX,BZ,2.3,1.6);
 if(c.a===1)plan(k,[0,1],TX,.34,BZ,C.green);
 if(c.a===2){const o=k.group(TX,.34,BZ);k.box(o,.8,.14,.9,.05,k.mat(C.white),0,0,0);for(const z of [-.2,0,.2])k.box(o,.55,.04,.07,.01,k.mat(GREY),0,.09,z)}
 const you=k.person(WX,WZ,GREY);
 k.slab(2.7,.35,3.6,3.4,'#aebfe8');
 const first=shape(k,0,OX[0],.5,OZ[0],C.green);
 k.label('model',MX,3,BZ,'');k.label(c.a===2?'saved prompt':c.a===1?'saved plan':'nothing saved',TX,1.55,BZ,c.a===1?'pill':'');
 k.label(safe(c)?'repeating is harmless':'each call adds',2.7,0,2.55,'');
 const state=k.label('crashed halfway',WX,0,WZ+1.25,'pill bad');
 return {model,you,first,state};
}
async function act(k,c,{model,you,first,state}){
 state.set('working','pill');
 const born=plan(k,[0,1],MX,1,BZ+1.2,C.green);await k.move(born,[WX,2.2,WZ],450,.5);
 await k.tween(300,q=>you.rotation.z=q*1.45);you.m.color.set(C.red);k.remove(born);state.set('crashed','pill bad');await k.wait(250);
 you.rotation.z=0;you.m.color.set(GREY);state.set('new worker','pill');
 const same=c.a===1,kinds=same?[0,1]:[2,2];
 if(!same){k.hop(model)}
 const card=plan(k,kinds,same?TX:MX,same?.7:1,same?BZ:BZ+1.2,same?C.green:C.red);
 await k.move(card,[WX,2.2,WZ],500,.8);await k.wait(200);
 state.set(same?'same plan':'different plan',same?'pill green':'pill bad');
 if(c.b===2){state.set('actions skipped','pill bad');await k.tint(you.m,C.red);await k.shake(you)}
 else{
  for(const [i,n] of kinds.entries()){
   const a=shape(k,n,WX,1.6,WZ,C.white),repeat=i===0;
   if(repeat&&safe(c)&&same){await k.move(a,[OX[0],.5,OZ[0]],500,1);k.remove(a);await k.hop(first);if(c.b===1)await k.tint(first.m,C.gold);continue}
   if(repeat&&c.b===1){                     // the same ID again: turned away at the door
    await k.move(a,[OX[0],1.3,OZ[0]],450,.8);k.hop(first);await k.move(a,[WX-1.4,.3,WZ],380,1);a.m.color.set(GREY);continue}
   await k.move(a,[OX[repeat?1:0],.5,OZ[repeat?0:1]],500,1);
   const bad=repeat||!same;await k.tint(a.m,bad?C.red:C.green);
   if(repeat){k.tint(first.m,C.red);await Promise.all([k.shake(first),k.shake(a)])}
  }
  const r=simulate(c),amber=r.recorded&&safe(c)&&c.b===1,ok=r.recorded&&r.stable&&!amber;
  await k.tint(you.m,ok?C.green:amber?C.gold:C.red);
  if(amber)state.set('ID not needed','pill gold');
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
