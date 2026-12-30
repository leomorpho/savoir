import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Stop rule", "values": ["Per-call timeout", "Step cap", "No-progress check"]}, {"label": "On stop", "values": ["Claim done", "Report limit"]}], "cases": [{"q": "The same empty search repeats. Stop on unchanged work and explain the stop.", "answer": [2, 1], "why": "A no-progress check stops repeated unchanged calls; the report must say why it stopped."}, {"q": "A useful search keeps finding new clues but may run forever. Guarantee an end and report the limit.", "answer": [1, 1], "why": "A step cap bounds even useful runs; a no-progress check alone does not."}, {"q": "Let the same empty search continue despite every call returning quickly and successfully.", "answer": [0, 1], "why": "Fast successful individual calls do not bound a repeating run.", "shown": "Empty search is still running"}, {"q": "Keep a guard that watches for repeated work, yet let a useful search run with no end because each step finds something new.", "answer": [2, 1], "why": "Progress detection alone never guarantees an end to a long useful run.", "shown": "Useful search has no end"}], "real": "Enforce whole-run limits in code and distinguish a stopped run from successful completion.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const progressing=caseId%2===1,stops=x===1||x===2&&!progressing,fit=progressing?x===1:x===2;return {ok:stops&&fit&&y===1,steps:[progressing?'Search: new clue each step':'Search: same empty result',x===0?'Each call succeeds; run continues':x===1?'Run stops at step budget':progressing?'Progress continues; no stop':'Repeated state stops run',stops?(y?'User: stopped, work incomplete':'User: falsely told “done”'):'User: still waiting'],end:!stops?'Whole run remains unbounded':!fit?'Budget stops waste only later':y?'Bounded and honestly reported':'Stopped is not completed'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// The model keeps sending one call round a loop to the search box. Each lap leaves a mark: what came back.
const CLUES=[C.purple,C.cyan,C.brown,C.pink,C.night,C.lilac,C.wood],CAP=3,MZ=1.6,mx=i=>-3.9+i*1.15;
const at=a=>[-.2+2.7*Math.cos(a),.55,-1.5+1.5*Math.sin(a)];
function draw(k,{x,caseId}){
 const clues=caseId%2===1;
 for(let i=0;i<20;i++){const [ax,,az]=at(i*Math.PI/10),[bx,,bz]=at((i+1)*Math.PI/10);k.link([ax,az],[bx,bz])}
 k.rack(-3.6,-1.5,C.mute,{n:1,w:1.6});k.label('Model',-3.6,2.2,-1.5,'');
 const found=(i,px,py,pz)=>{const o=k.group(px,py,pz);o.m=k.mat(CLUES[i]);k.box(o,.5,.3+i%3*.2,.5,.08,o.m,0,.15+i%3*.1,0);return o};
 const bin=k.group(3.5,0,-1.5),bm=k.mat(C.mute);k.box(bin,1.5,.16,1.3,.05,bm,0,.08,0);
 for(const [w,d,px,pz] of [[1.5,.14,0,-.6],[1.5,.14,0,.6],[.14,1.3,-.7,0],[.14,1.3,.7,0]])k.box(bin,w,.5,d,.05,bm,px,.33,pz);
 k.label('search',3.5,1.7,-1.9,'');
 const shown=clues?found(0,3.5,.2,-1.5):null;
 const call=k.ball(...at(Math.PI),C.white,.33);
 // the stop rule, standing where it acts
 const rule={};
 if(x===0){rule.hand=k.group(3.5,.2,.1);const face=k.disc(0,0,0,.65,.14,C.blue);rule.hand.add(face);k.box(rule.hand,.6,.08,.1,.03,k.mat(C.white),.28,.2,0);k.label('timer per call',3.8,0,2.6,'')}
 if(x===1){for(let i=0;i<CAP;i++)k.slab(mx(i),MZ,1,1,C.pale,.1);const post=k.group((mx(CAP-1)+mx(CAP))/2,0,MZ);k.box(post,.18,1.2,1.2,.06,k.mat(C.blue),0,.6,0);k.label('cap: '+CAP+' steps',mx(1),0,MZ+1.15,'')}
 if(x===2){rule.frame=k.group((mx(0)+mx(1))/2,0,MZ);const m=k.mat(C.blue);for(const [w,d,px,pz] of [[2.4,.14,0,-.65],[2.4,.14,0,.65],[.14,1.3,-1.17,0],[.14,1.3,1.17,0]])k.box(rule.frame,w,.2,d,.04,m,px,.1,pz);k.label('same twice?',mx(.5),0,MZ+1.15,'')}
 return {clues,found,call,shown,rule};
}
async function act(k,c,{clues,found,call,shown,rule}){
 const r=simulate(c),stops=c.x===1||c.x===2&&!clues,fit=clues?c.x===1:c.x===2,marks=[];
 const laps=stops?(c.x===1?CAP:2):6;
 if(shown)k.remove(shown);
 const lap=(a,b,ms)=>k.tween(ms,q=>call.position.set(...at(a+(b-a)*q)));
 for(let n=0;n<laps;n++){
  const ms=n<2?330:220;
  await lap(Math.PI,2*Math.PI,ms);
  if(rule.hand)k.tween(ms,q=>{rule.hand.rotation.y=-q*5.5});
  const got=clues?found(n,3.5,.2,-1.5):null;
  if(got)await k.move(got,[2.5,.75,-1.5],120);else call.m.color.set(C.mute);
  await Promise.all([lap(0,Math.PI,ms),got&&k.move(got,[-2.2,.75,-1.5],ms)]);
  if(got)k.remove(got);call.m.color.set(C.white);
  // the mark this lap leaves
  const mark=k.group(mx(n),1.6,MZ),m=k.mat(C.white);mark.m=m;k.box(mark,.85,.2,.85,.07,m,0,.1,0);
  if(clues){const o=found(n,0,.2,0);mark.add(o)}else k.box(mark,.4,.06,.4,.02,k.mat(C.dark),0,.21,0);
  marks.push(mark);await k.move(mark,[mx(n),.12,MZ],120);
  if(rule.frame&&n){await k.move(rule.frame,[(mx(n-1)+mx(n))/2,0,MZ],130)}
 }
 if(!stops){
  await Promise.all(marks.map(m=>k.tint(m.m,C.gold)));
  await lap(Math.PI,1.6*Math.PI,300);
  k.label('still running',-.2,.6,.45,'pill gold');await k.wait(300);return r;
 }
 if(c.x===2)await Promise.all(marks.map(m=>k.tint(m.m,C.gold)));
 const bar=k.group(-1.9,2.6,-1.5);k.box(bar,.3,.5,2.4,.1,k.mat(C.dark),0,.25,0);await k.move(bar,[-1.9,.2,-1.5],260);
 const good=fit&&c.y===1,tone=c.y===0?C.red:good?C.green:C.gold;
 const flag=k.group(0,3,-1.4);k.box(flag,.12,2,.12,.03,k.mat(C.dark),0,1,0);k.box(flag,1,.6,.1,.03,k.mat(tone),.55,1.7,0);
 await k.move(flag,[0,0,-1.4],350);
 k.label(c.y?'stopped: not done':'“done!”',0,2.7,-1.4,'pill '+(c.y===0?'bad':good?'green':'gold'));
 await k.shake(flag);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>{
  if(c.x===0)return 'Every call was quick and worked, so the timer never fired. The search went round with no end and the user kept waiting.';
  if(s.caseId%2===0)return c.x===2?'The repeat was caught in time, but the user was told the job was done. They do not know the search found nothing.'
   :c.y?'The step cap ended it only after 3 searches, because it counts steps and not repeats. A repeat shows at the second one.'
   :'The cap counted steps instead of spotting the repeat, and then claimed success. The user thinks the job was done.';
  return c.x===2?'Each step found a new clue, so the no-progress check never fired. A useful search can still run for ever.'
   :'The cap ended the search after 3 steps, but the user was told it was done. They do not know more clues may be left.';
 },
 adapt:(s,c)=>{
  if(c.x===1)return 'The step cap ended the run after 3 searches. This case asks for a search that keeps going.';
  if(c.x===2)return 'The check saw the same empty result twice and stopped the run. This case asks for the empty search to go on.';
  return 'It ran on, but only because a timer on single calls never looks at the run. This case asks for a guard that watches for repeats.';
 },
};
