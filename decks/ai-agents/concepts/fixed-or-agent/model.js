import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Required path", "values": ["Model decides", "Code enforces"]}, {"label": "Open search", "values": ["Fixed steps", "Model explores"]}], "cases": [{"q": "An invoice needs three mandatory checks and no investigation. Preserve every check without unnecessary model decisions.", "answer": [1, 0], "why": "Put the known checks in code; there is no open search to delegate."}, {"q": "An incident needs the same three safety checks, then an investigation whose next step depends on findings.", "answer": [1, 1], "why": "Keep mandatory checks fixed, and let the model explore only the investigation."}, {"q": "Let an investigation adapt to clues while reproducing the skipped mandatory-check failure.", "answer": [0, 1], "why": "Adaptive search does not guarantee that mandatory checks run.", "shown": "Clue followed, one check skipped"}, {"q": "Guarantee mandatory checks while reproducing an investigation that cannot follow a new clue.", "answer": [1, 0], "why": "Code can guarantee checks while an overly fixed search still misses the cause.", "shown": "All checks ran, clue missed"}], "real": "Keep required steps in code and delegate only decisions that depend on new findings.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const explore=caseId!==0,checks=x===1,found=!explore||y===1,waste=!explore&&y===1;return {ok:checks&&found&&!waste,steps:[checks?'3 checks enforced':'Model skipped a check',explore?(found?'New clue → new search':'Fixed search misses clue'):(waste?'Extra decisions, no benefit':'Known path, no extra calls'),checks&&found?'Required work complete':'Required work incomplete'],end:!checks?'Required check skipped':!found?'Investigation stopped early':waste?'Unneeded model choices':'Right amount of freedom'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// Back row: three required checks. Front row: the open part. Whoever steers a row runs it: the model, or code on a rail.
const AT=[-1.6,.6,2.8],BACK=-3,FRONT=.9,START=-3.9,END=3.9;
function runner(k,model,z){
 if(model){const o=k.rack(START,z);o.scale.setScalar(.85);return o}
 const o=k.group(START,.12,z);o.m=k.mat(C.white);k.box(o,.9,.75,.9,.12,o.m,0,.38,0);return o;
}
const flag=(k,x,z)=>{const o=k.group(x,0,z),m=k.mat(C.mute);k.box(o,.12,1.5,.12,.04,k.mat(C.dark),0,.75,0);k.box(o,.75,.45,.1,.03,m,.42,1.25,0);o.m=m;return o};
function draw(k,c){
 const look=c.caseId!==0;                 // only the invoice has nothing to investigate
 const rail=(from,to,z)=>{for(const d of [-.3,.3])k.slab((from+to)/2,z+d,to-from,.14,C.dark,.1)};
 if(c.x)rail(START-.4,END,BACK);
 if(!c.y)rail(START-.4,look?END-.6:END,FRONT);
 const checks=AT.map(x=>{const g=k.group(x,0,BACK),post=k.mat(C.mute),top=k.mat(C.mute);for(const z of [-.75,.75])k.box(g,.2,1.45,.2,.06,post,0,.72,z);k.box(g,.45,.28,1.75,.07,top,0,1.55,0);g.m=top;g.rotation.y=.8;g.scale.setScalar(1.15);return g});
 k.label('required checks',.6,3.2,BACK,'');
 const a=runner(k,!c.x,BACK),b=runner(k,!!c.y,FRONT);
 if(!c.x||c.y)k.label('Model',START,c.x?0:2.6,c.x?FRONT+1.7:BACK,'');
 let clue=null,goal;
 if(look){
  clue=k.group(-.3,.1,3);clue.m=k.mat(C.white);k.box(clue,.8,1,.14,.05,clue.m,0,.5,0);k.box(clue,.34,.34,.06,.17,k.mat(C.dark),0,.58,.09);
  k.label('clue',-1.3,.5,3,'');
  if(!c.y){const wall=k.group(END,0,FRONT);wall.m=k.mat(C.dark);k.box(wall,.3,1.1,1.5,.07,wall.m,0,.55,0);goal={wall}}
  const cause=flag(k,2.1,3.2);k.label('cause',3.5,.4,3.2,'');goal={...goal,cause};
 }else{goal={done:flag(k,END+.1,FRONT-.7)};k.label('done',END,.2,FRONT+1,'')}
 return {checks,a,b,clue,goal,look};
}
async function act(k,c,{checks,a,b,clue,goal,look}){
 const r=simulate(c),go=(o,x,z,ms=330,arc=0)=>k.move(o,[x,o.position.y,z],ms,arc);
 await k.wait(200);
 for(const [i,x] of AT.entries()){
  if(!c.x&&i===1){           // the model decides this one is not needed and goes round it
   await go(a,x-1,BACK+1.5,250);await go(a,x+.8,BACK+1.5,300);k.tint(checks[i].m,C.red);k.shake(checks[i]);await go(a,x+1.2,BACK,200);continue;
  }
  await go(a,x,BACK,330);k.tint(checks[i].m,C.green);await k.wait(90);
 }
 await go(a,END,BACK,250);
 if(look&&c.y){
  await go(b,-.3,2.2,650);await k.hop(clue);k.tint(clue.m,C.green);await go(b,1.2,3,500);k.tint(goal.cause.m,C.green);await k.hop(goal.cause);
 }else if(look){
  await go(b,-.3,FRONT,500);await k.shake(clue);await go(b,END-.75,FRONT,600);k.tint(goal.wall.m,C.red);k.tint(b.m,C.red);await k.shake(b);
 }else{
  if(c.y)for(const [i,x] of [-2.2,-.6,1,2.4].entries()){       // choices nobody needed
   const z=FRONT+(i%2?-.7:1);await go(b,x,z,330);k.slab(x,z,.5,.5,C.gold,.1);
  }
  await go(b,END-.8,FRONT,c.y?330:900);
  k.tint(goal.done.m,!c.x?C.red:c.y?C.gold:C.green);await k.hop(goal.done);
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);

// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId===0?
   (c.x===0?(c.y?'The model skipped a required check, and also explored an invoice with nothing to investigate.'
     :'The model was left to run the checks and skipped one. The invoice needed all three, every time.')
   :'All three checks ran, but the model also explored with nothing to find. Those extra decisions cost time and money for nothing.')
  :c.x===0?(c.y?'The model followed the new clue, but it also ran the checks its own way and skipped a safety check.'
    :'The model skipped a safety check, and the fixed steps after that could not follow the new clue.')
  :'All three checks ran, but the fixed steps could not react to the new clue. The investigation stopped early.',
 adapt:(s,c)=>s.caseId===2?
   (c.x===0?'A check was skipped as asked, but the investigation used fixed steps and could not adapt to the clue.'
   :c.y?'The clue was followed, but code ran all three checks, so none was skipped. The failure asked for did not happen.'
    :'Code ran all three checks and the steps stayed fixed. No check was skipped and the clue was missed.')
  :c.x===0?(c.y?'The model skipped a check and followed the clue. Both are the opposite of what was asked.'
    :'The clue was missed as asked, but the model was left to run the checks and skipped one.')
  :'All checks ran, but the model was free to explore and followed the new clue. The failure asked for did not happen.',
};
