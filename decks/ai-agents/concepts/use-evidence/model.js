import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Passage selection", "values": ["All matches", "Rule only", "Rule + exception"]}, {"label": "Placement", "values": ["Buried middle", "Near question"]}], "cases": [{"q": "An eligibility question depends on a rule’s exception. Keep sufficient evidence easy to use.", "answer": [2, 1], "why": "Keep both the rule and exception, and place them where they are easy to find."}, {"q": "A simple definition has no exception. Remove loose matches and keep its complete short rule near the question.", "answer": [1, 1], "why": "Keep the complete relevant passage; unrelated exceptions and loose matches add noise."}, {"q": "Keep the necessary rule and exception present, yet make them difficult to use among loose matches.", "answer": [0, 0], "why": "Having the needed passage somewhere in context does not make it easy to use.", "shown": "Key pages buried among loose matches"}, {"q": "Put evidence near the question but remove the exception needed to decide this purchase.", "answer": [1, 1], "why": "Good placement cannot repair a passage that lost a necessary exception.", "shown": "Exception cut, so wrong answer"}], "real": "Select evidence for the actual question and preserve any conditions needed to interpret it.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const exception=caseId!==1,enough=!exception||x!==1,focused=exception?x===2:x===1;return {ok:enough&&focused&&y===1,steps:[['Many loose matches included','General rule retained','Rule and neighboring exception'][x],y?'Key evidence beside question':'Key evidence buried in middle',!enough?'Exception cut; wrong conclusion':!focused?'Relevant passage diluted by noise':'Sufficient focused evidence'],end:!enough?'Critical condition missing':!focused?'Context includes avoidable distractions':!y?'Evidence is easy to overlook':'Sufficient evidence kept accessible'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// The prompt is a row of pages with the question at its end. Distance to the question is how easy a page is to use.
const RULE='#8b5cf6',EXC='#0e9fc4',LOOSE='#c4b5fd',OTHER='#8a94a6',PZ=.6,px=i=>-4.55+i*.72;
const controls=['x','y'].map((key,i)=>({key,name:spec.controls[i].label,values:spec.controls[i].values,at:[i?2.6:-2.6,0,4.9]}));
function draw(k,{x,y,caseId}){
 const r=y?9:4,needs=caseId!==1,has=x!==1;
 k.slab(-.9,PZ,8.1,.9,'#aebfe8');
 const pages=Array.from({length:11},(_,i)=>{
  const key=i===r||i===r+1&&has,hole=i===r+1&&!has&&needs;
  if(hole){const o=k.group(px(i),.22,PZ),m=k.mat(C.dark);for(const [w,h,dx,dy] of [[.62,.1,0,.05],[.62,.1,0,1.35],[.1,1.4,-.27,.7],[.1,1.4,.27,.7]])k.box(o,w,h,.12,.03,m,dx,dy,0);return null}
  const o=k.group(px(i),.22,PZ);o.m=k.mat(!key?(x===0?LOOSE:OTHER):i===r?RULE:EXC);o.key=key;
  k.box(o,.55,key?1.4:1.1,.16,.05,o.m,0,key?.7:.55,0);for(let j=0;j<3;j++)k.box(o,.35,.07,.04,.02,k.mat(C.white),0,.35+j*.25,.1);
  return o;
 }).filter(Boolean);
 k.label('rule',px(r),3,PZ,'');
 if(has||needs)k.label(has?'exception':'cut out',px(r+1)+.15,0,PZ+1.1,'');
 k.label(x===0?'loose matches':'other text',px(1),2,PZ,'');
 k.person(4.2,PZ,'#8a94a6');k.label('question',4.1,2.7,PZ,'');
 k.rack(-.1,-3,'#8a94a6',{n:1,w:1.6});k.label('Model',-.1,2.2,-3,'');
 return {pages};
}
async function act(k,c,{pages}){
 const r=simulate(c),needs=c.caseId!==1,enough=!needs||c.x!==1,focused=needs?c.x===2:c.x===1;
 // the question is read against the pages, nearest first
 const probe=k.ball(3.7,1.9,PZ,C.white,.22);
 await k.move(probe,[px(c.y?9:4.5),2,PZ],c.y?350:800);
 const keys=pages.filter(o=>o.key),noise=pages.filter(o=>!o.key&&c.x===0||o.key&&!needs&&o.position.x>px(c.y?9:4));
 // near the question a page stands out; in the middle it barely does, and fades among the rest
 await Promise.all(keys.map(o=>k.move(o,[o.position.x,c.y?1:.34,PZ],400)));
 if(!c.y)await Promise.all(keys.map(o=>k.tint(o.m,'#b9b4c9',350)));
 await Promise.all(noise.map(o=>Promise.all([k.tint(o.m,C.gold),k.hop(o)])));
 await k.move(probe,[-.1,1,-2.4],450,.8);k.remove(probe);
 const out=k.group(-.1,.5,-2);out.m=k.mat(!enough?C.red:focused&&c.y?C.green:C.gold);k.box(out,.9,.6,.6,.1,out.m,0,0,0);
 await k.move(out,[4.7,.2,2.4],500,1.6);
 if(!(enough&&focused&&c.y))await k.shake(out);
 await k.wait(200);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
