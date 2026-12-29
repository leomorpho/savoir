import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Retrieved text", "values": ["No policy", "General rule", "Rule + exception"]}, {"label": "Answer behavior", "values": ["Guess", "Follow evidence", "Claim all eligible"]}], "cases": [{"q": "The purchase is excluded by a policy exception. Produce a supported answer.", "answer": [2, 1], "why": "Retrieve the exception and apply it; a relevant citation alone does not support eligibility."}, {"q": "Set up a search that finds no policy, and an answer that admits the sources do not settle eligibility.", "answer": [0, 1], "why": "When evidence is missing, say so instead of guessing or inventing support."}, {"q": "Produce an unsupported eligibility claim even though the complete policy, including the exclusion, was retrieved.", "answer": [2, 2], "why": "A relevant citation can accompany a claim the passage contradicts.", "shown": "Cited policy, claim still unsupported"}, {"q": "Set up a search that finds no relevant passage, then get a plausible but unsupported answer.", "answer": [0, 0], "why": "When retrieval found nothing, a plausible guess is still unsupported.", "shown": "A guess with no source"}], "real": "Inspect both retrieval and the use of evidence; a citation can point to a passage that contradicts the answer.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const missing=caseId%2===1,claim=y===0?'Guess: eligible':y===2?'Cites policy: all eligible':x===0?'Sources do not say':x===1?'Rule says eligible':'Exception: not eligible';return {ok:y===1&&x===(missing?0:2),steps:[['No relevant passage','General rule only','Rule with exclusion'][x],claim,y!==1?'Evidence ignored or overstated':x===1?'Missing exception changes verdict':'Claim respects available evidence'],end:y===1&&x===(missing?0:2)?'Claim matches evidence':'Citation does not establish support'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// The claim is a beam that has to rest on the retrieved passages: the rule holds one end, the exception the other.
const controls=spec.controls.map((s,i)=>({key:i?'y':'x',name:s.label,values:s.values,at:[i?2.6:-2.6,0,4.9]}));
const LEG=[.1,3.1],TZ=-.8,MX=-3.6,H=1.85,HOLD=[-2.9,.55,1.9];
const said=c=>c.y===0?'“eligible!”':c.y===2?'“all eligible”':['“not stated”','“eligible”','“not eligible”'][c.x];
function draw(k,c){
 k.rack(MX,-2.4,C.blue,{w:2.2,n:3});k.label('Model',MX,3.5,-2.4,'');
 k.slab(1.6,TZ,5.4,1.7,'#aebfe8',.16);
 const legs=LEG.map((x,i)=>{
  if(c.x<=i){const gap=k.slab(x,TZ,1,.8,C.grey,.18);return gap}
  const o=k.group(x,.16,TZ),ink=k.mat('#8a94a6');k.box(o,1,1.7,.4,.07,k.mat(C.white),0,.85,0);
  for(const y of [1.35,1.05,.75])k.box(o,.68,.09,.04,.02,ink,0,y,.21);
  if(i)k.box(o,.68,.3,.05,.02,k.mat(C.dark),0,.35,.21);return o;
 });
 k.label(c.x?'rule':'no policy',LEG[0],0,TZ+1.5,'');k.label(c.x===2?'exception':'missing',LEG[1],0,TZ+1.5,'');
 const small=c.y===1&&c.x===0,claim=k.group(...HOLD),m=k.mat(C.white);claim.m=m;k.box(claim,small?1.9:4,.7,.9,.14,m,0,0,0);
 const name=k.label(said(c),HOLD[0],HOLD[1]+.05,HOLD[2]+.5,'pill');
 return {legs,claim,name};
}
async function act(k,c,{legs,claim,name}){
 const r=simulate(c),mid=(LEG[0]+LEG[1])/2;
 const go=(to,ms,arc=0,tilt=0)=>{const z=claim.rotation.z;return Promise.all([k.move(claim,to,ms,arc),k.tween(ms,q=>{claim.rotation.z=z+(tilt-z)*q;name.at(claim.position.x,claim.position.y+.05,claim.position.z+.5)})])};
 const judge=ok=>{k.tint(claim.m,ok?C.green:C.red);name.set(said(c),'pill '+(ok?'green':'bad'))};
 await k.wait(250);
 if(c.y===0){                  // a guess is never put on the passages: nothing under it
  await go([mid-.6,2.6,2.5],600,.3);await k.wait(200);await go([mid-.6,.4,2.7],300,0,-.18);judge(false);await k.shake(claim);
 }else if(c.y===1&&c.x===0){
  await go([mid,.52,TZ],800,1.2);judge(r.ok);await k.hop(claim);
 }else{
  await go([mid,H+.9,TZ],700,.6);await go([mid,H+.36,TZ],250);
  if(c.y===2&&c.x===2){        // claiming everything knocks the exception aside
   await Promise.all([k.tween(400,q=>legs[1].rotation.z=-1.45*q),go([mid+.5,1,TZ],400,0,-.5)]);judge(false);
  }else if(c.x===1){await k.wait(200);await go([mid+.55,1,TZ],400,0,-.55);judge(false)}
  else if(c.x===0){await go([mid,.52,TZ],350,0,.08);judge(false)}
  else{await k.wait(200);judge(r.ok)}
  await k.shake(claim);
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
