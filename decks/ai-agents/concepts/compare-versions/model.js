import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Evaluation set", "values": ["Tuned demos", "Held-out cases", "All cases by ID"]}, {"label": "Decision view", "values": ["Average only", "Case changes"]}], "cases": [{"q": "The new version fixes both demos. Test generalization on untouched cases only, and inspect regressions.", "answer": [1, 1], "why": "Held-out cases test beyond tuning, and per-case comparison reveals what broke."}, {"q": "Old and new have equal averages on the saved suite. Locate which individual cases regressed.", "answer": [2, 1], "why": "Compare the full suite by case ID; equal averages can hide swapped successes and failures."}, {"q": "Make a release look unchanged despite individual regressions, using the entire saved suite.", "answer": [2, 0], "why": "An aggregate hides which case regressed even with the right test set.", "shown": "Level averages hid two regressions"}, {"q": "Show detailed results that still cannot establish performance on unseen requests.", "answer": [0, 1], "why": "Per-case detail on tuned demos still cannot measure unseen performance.", "shown": "Only the tuned demos were seen"}], "real": "Keep evaluation data separate from tuning and inspect the cases that got worse before choosing a version.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const full=caseId%2===1,rightSet=x===(full?2:1);return {ok:rightSet&&y===1,steps:[['Tuned demos: both now pass','Untouched cases run','All saved cases paired by ID'][x],x===0?(y?'Both demos: fail to pass':'Average: up, both now pass'):y?'Fixed: 2; regressed: 2':'Average: unchanged',x===0?'Generalization remains unknown':y?'Regression IDs available':'Opposing changes hidden'],end:!rightSet?'Evaluation set misses the goal':!y?'Equal totals hide different failures':'Gains and regressions visible'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// One column per case, old answer behind, new answer in front. The pillars at the right are the averages of the chosen set.
const CASES=[[0,1],[0,1],[1,0],[0,1],[1,0],[0,1]],X=[-3.6,-2.55,-1,.05,1.1,2.15],OLD=-2.2,NEW=.2;
const IDS=[C.purple,C.cyan,C.brown,C.pink];
function draw(k,{x}){
 const run=x===0?[0,1]:[2,3,4,5];
 const tile=(i,z,pass)=>{const o=k.slab(X[i],z,.9,.95,pass===null?C.white:!run.includes(i)?C.grey:pass?C.green:C.red,.3);if(pass!==null&&run.includes(i))mark(o,pass);return o};
 const mark=(o,pass)=>{const w=k.mat(C.white);if(pass)k.box(o,.36,.08,.36,.04,w,0,.34,0);else for(const a of [1,-1])k.box(o,.62,.08,.14,.04,w,0,.34,0).rotation.y=a*Math.PI/4};
 const old=CASES.map(([a],i)=>tile(i,OLD,a)),fresh=CASES.map((c,i)=>tile(i,NEW,null));
 fresh.forEach((o,i)=>{if(!run.includes(i))o.m.color.set(C.grey)});
 if(x===2)IDS.forEach((c,i)=>k.slab(X[i+2],NEW+.95,.55,.45,c,.2));
 k.label('old',-4.7,.2,OLD,'');k.label('new',-4.7,.2,NEW,'');
 k.label('tuned demos',-3.1,.2,OLD-1.35,'');k.label(['not run','untouched cases','saved cases by ID'][x],.6,.2,OLD-1.35,'');
 const rate=j=>run.reduce((n,i)=>n+CASES[i][j],0)/run.length;
 const pillar=(px,h)=>{const o=k.group(px,0,-.9),m=k.mat(C.mute);k.box(o,.6,1,.6,.06,m,0,.5,0);o.scale.y=Math.max(.08,h*2.6);o.m=m;return o};
 pillar(3.45,rate(0));const after=pillar(4.3,0);
 k.label('average',3.9,0,.45,'');
 return {run,mark,fresh,after,rate};
}
async function act(k,c,{run,mark,fresh,after,rate}){
 const r=simulate(c),end=Math.max(.08,rate(1)*2.6),from=after.scale.y;
 for(const i of run){
  const [a,b]=CASES[i],o=fresh[i];
  await k.hop(o);
  // the average alone never turns the tiles over
  if(c.y){o.m.color.set(b?C.green:C.red);mark(o,b);if(a&&!b)await k.shake(o)}
 }
 await k.tween(500,q=>{after.scale.y=from+(end-from)*q});
 await k.wait(300);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId%2===0
  ?(c.x===0?'Only the two demos used for tuning were run. That they pass says nothing about new requests.'
   :c.x===1?'The untouched cases were run, but the average stayed level and hid which ones had broken.'
   :'The full set mixes in the demos used for tuning, so it is not a test on unseen cases.'+(c.y?'':' The average also hides what broke.'))
  :c.x===2?'The full suite was run, but the average is the same as before. It does not say which cases got worse.'
  :c.x===0?'Only the two tuned demos were run. The saved cases that got worse were never looked at.'
  :'Only the untouched cases were run, not the whole saved suite. A case that got worse elsewhere stays unfound.',
 adapt:(s,c)=>s.caseId===2
  ?(c.x===2?'Comparing case by case showed 2 fixed and 2 broken, so the release did not look unchanged.'
   :c.x===0?'Only the tuned demos were run, not the entire suite.'+(c.y?' Their case changes showed an improvement.':' Their average went up.')
   :'Only the untouched cases were run, not the entire saved suite.'+(c.y?' The case changes were also in plain view.':''))
  :c.x===0?'Only tuned demos were run, but the view was a single average. This case asks for detailed results.'
  :c.y?'This run includes cases never used for tuning, so it does tell something about unseen requests.'
  :'An average is not a detailed result, and this set includes cases never used for tuning.',
};
