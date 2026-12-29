import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Prompt payload", "values": ["Full history", "Relevant history", "Answer only"]}, {"label": "Output budget", "values": ["Visible only", "Visible + reasoning"]}], "cases": [{"q": "A short answer follows a long chat; keep needed context and include all generated output in the estimate.", "answer": [1, 1], "why": "Trim irrelevant history, keep needed context, and count reasoning as well as visible output."}, {"q": "Audit the actual expensive call, including the full history that was resent and all generated output.", "answer": [0, 1], "why": "The actual call includes full input and reasoning, even when its visible answer is short."}, {"q": "Produce a deceptively low estimate for an actual full-history call whose visible answer is short.", "answer": [0, 0], "why": "The visible answer omits billed reasoning, so this estimate understates the call.", "shown": "Estimate misses the hidden reasoning"}, {"q": "Make input look cheapest by losing required evidence, while accounting honestly for generated work.", "answer": [2, 1], "why": "Removing required evidence lowers input cost but makes the task unsupported.", "shown": "Cheap input, but evidence lost"}], "real": "Inspect usage for the entire call. Less visible text does not imply less work or a lower bill.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const audit=caseId%2===1,input=[120,40,5][x],output=y?35:5,grounded=x!==2,accurate=y===1,fit=audit?x===0:x===1;return {ok:grounded&&accurate&&fit,steps:['Input: '+input+' units read',y?'Output: 5 visible + 30 reasoning':'Estimate omits 30 reasoning units',x===2?'Needed evidence removed':'Context retained; '+(input+output)+' units counted'],end:!grounded?'Cheap but missing evidence':!accurate?'Short answer hid output cost':!fit?(audit?'Actual input undercounted':'Avoidable history resent'):'Input and output accounted for'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// The chat on the left goes into the model; what is billed piles up on the right, one block for each 10 units.
const controls=spec.controls.map((s,i)=>({key:i?'y':'x',name:s.label,values:s.values,at:[i?2.6:-2.6,0,4.9]}));
const MZ=-2.2,BILL=3.5,BZ=.8,OLD='#8a94a6',HIDDEN='#4b5262';
const cube=(k,x,y,z,c,h=.62,w=.62)=>{const o=k.group(x,y,z);o.m=k.mat(c);k.box(o,w,h,w,Math.min(.07,h/3),o.m,0,h/2,0);return o};
function draw(k,c){
 k.rack(.4,MZ,C.blue,{w:2.2,n:3});k.label('Model',.4,3.5,MZ,'');
 // eight old messages and four with the evidence (dark band); what the setting does not send lies flat and pale
 const old=[],need=[];
 for(let i=0;i<12;i++){
  const needed=i<4,sent=c.x===0||(c.x===1&&needed),x=-4.5+(i%4)*.8,z=2-Math.floor(i/4)*.95;
  const o=cube(k,x,0,z,needed?C.white:OLD,sent?.62:.14);(needed?need:old).push(o);o.sent=sent;
  if(needed)k.box(o,.64,.12,.64,.02,k.mat(C.dark),0,sent?.34:.08,0);
  if(!sent&&!needed)o.m.color.set(C.grey);
 }
 const question=c.x===2?cube(k,-1.3,0,2,C.white,.4):null;
 k.label('chat history',-3.3,1,-.5,'');
 k.slab(BILL,BZ,1.9,1.9,OLD,.16);
 const total=k.label('bill',BILL,0,BZ+2,'');
 // a count of the visible reply only: a screen hides what the model writes behind it
 if(!c.y){const screen=k.group(-2.9,0,-3.8);k.box(screen,2.4,.8,.14,.05,k.mat(C.dark),0,.4,0)}
 return {old,need,question,total};
}
async function act(k,c,{old,need,question,total}){
 const r=simulate(c);let h=.16,units=0;
 const bill=(col,n,ghost)=>{
  const tall=Math.max(.12,n*.022),o=cube(k,BILL,h+1.2,BZ,col,tall,1.1);
  if(ghost){o.m.transparent=true;o.m.opacity=.45}else{units+=n;total.set(units+' units')}
  const y=h;h+=tall+.03;return k.move(o,[BILL,y,BZ],170);
 };
 const load=async(o,col,n)=>{await k.move(o,[.4,1.2,MZ+1],150,.8);k.remove(o);await bill(col,n)};
 await k.wait(200);
 if(question)await load(question,C.white,5);
 for(const o of need)if(o.sent)await load(o,C.white,10);
 else k.tint(o.m,C.red);
 for(const o of old)if(o.sent){o.m.color.set(C.gold);await load(o,C.gold,10)}
 // the reply, then the hidden work
 const reply=cube(k,.4,1,MZ+1,C.white,.3,.8);await k.move(reply,[1,0,1.6],300,.8);
 const said=k.label('reply',1,0,2.5,'');await bill(C.white,5);
 const think=[0,1,2].map(i=>cube(k,-.6,.8,MZ-1.4,HIDDEN));
 for(const [i,o] of think.entries()){await k.move(o,[-3.6+i*.75,0,-4.6],160,.7)}
 const hidden=k.label('hidden reasoning',-3.3,1.9,-4.6,'');
 if(c.y)for(const o of think){const copy=cube(k,o.position.x,0,-4.6,HIDDEN);await k.move(copy,[BILL,h,BZ],170,1);k.remove(copy);await bill(HIDDEN,10)}
 else{think.forEach(o=>k.tint(o.m,C.red));hidden.set('hidden, not counted','bad');for(let i=0;i<3;i++)await bill(C.red,10,true)}
 // when the real call resent the whole chat, what was trimmed here is missing from the estimate too
 if((c.caseId===1||c.caseId===2)&&c.x){const missing=old.length*10+(c.x===2?35:0);await bill(C.red,missing,true)}
 if(c.x===2){need.forEach(o=>k.hop(o));total.set(units+' units','bad')}
 const cap=cube(k,BILL,h+.8,BZ,r.ok?C.green:C.red,.16,1.3);await k.move(cap,[BILL,h,BZ],200);await k.shake(cap);
 await k.wait(300);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
