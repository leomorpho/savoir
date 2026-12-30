import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Intervention", "values": ["More capacity", "Shorter prompt", "Faster writer"]}, {"label": "Delivery", "values": ["Wait for all", "Stream chunks"]}], "cases": [{"q": "The request waits in a long queue; prompt reading and writing are short. Shorten the dominant delay and show chunks early.", "answer": [0, 1], "why": "Capacity addresses queueing; streaming exposes output as it is generated."}, {"q": "The queue is short but a huge prompt dominates the delay before output. Shorten that delay and stream.", "answer": [1, 1], "why": "A shorter prompt reduces reading time; a faster writer does not remove input processing."}, {"q": "Show chunks early while generation remains the dominant delay; the optimization should affect the queue instead.", "answer": [0, 1], "why": "Streaming changes when text is visible; improving an already short queue leaves slow generation untouched.", "shown": "Early chunks, but writing stays slow"}, {"q": "Make a faster writer fail to shorten the dominant prompt-reading delay, while the user sees only the finished answer.", "answer": [2, 0], "why": "The long prompt must still be read before generation can start.", "shown": "Long prompt read, answer withheld"}], "real": "Measure queueing, prompt processing and generation separately; streaming changes visibility, not earlier work.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function stretches(caseId){const bottleneck=caseId===0?0:caseId===2?2:1;return {bottleneck,base:[0,1,2].map(i=>i===bottleneck?8:i===2?2:1)}}
export function outcome(c){const {x,y,caseId}=c;
const {bottleneck,base}=stretches(caseId),t=base.map((n,i)=>i===x?1:n),first=t[0]+t[1],last=first+t[2];return {ok:x===bottleneck&&y===1,steps:['Queue '+t[0]+' → read '+t[1]+' → write '+t[2],y?'First chunk visible at '+(first+1):'All text withheld until '+last,'Last word at '+last+' illustrative units'],end:x!==bottleneck?'Dominant delay still remains':!y?'Right fix; first chunk still withheld':'Fix targets the measured delay'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// The road is time: each stretch is as long as that part takes. The flag stands where the first word reaches the reader.
const U=.8,X0=-4.5,Z=-.7,RZ=2.5,TONE=[C.mute,C.pale,C.wood];
function draw(k,{caseId}){
 const {base}=stretches(caseId);
 k.rack(0,-3.8,C.mute,{n:1,w:1.6});k.label('Model',0,2.2,-3.8,'');
 const road=TONE.map(c=>k.slab(0,Z,1,1.3,c));
 const names=['queue','reading','writing'].map(n=>k.label(n,0,0,0,''));
 // the others in the queue, the pages of the prompt, the time slots of writing
 const items=base.map((n,i)=>Array.from({length:n},()=>{
  if(i===0)return k.ball(0,.55,Z,C.off,.3);
  const o=k.group(0,.22,Z);o.m=k.mat(C.white);k.box(o,i===1?.25:.5,i===1?.9:.12,i===1?.9:.7,.05,o.m,0,i===1?.45:.06,0);return o;
 }));
 const place=len=>{let at=X0;len.forEach((n,i)=>{
  road[i].position.x=at+n*U/2;road[i].scale.x=n*U-.08;
  items[i].forEach((o,j)=>o.position.x=at+(j+.5)*U);
  const mid=at+n*U/2;names[i].at(Math.max(-4.1,Math.min(2.6,mid)),0,i===1?Z+2.2:Z+1.25);at+=n*U})};
 place(base);
 const me=k.ball(X0-.1,1.15,Z,C.white,.3);
 k.person(4.2,RZ,C.mute);k.label('you',-1.8,.2,RZ,'');
 k.slab(.9,RZ,3.8,1,C.pale);
 return {base,items,place,me};
}
async function act(k,c,{base,items,place,me}){
 const r=simulate(c),t=base.map((n,i)=>i===c.x?1:n),first=t[0]+t[1],last=first+t[2],good=c.x===stretches(c.caseId).bottleneck&&c.y===1;
 const ms=220,xAt=u=>X0+u*U;
 // the chosen fix shortens its own stretch, whether or not that was the long one
 const cut=items[c.x].slice(t[c.x]);cut.forEach(o=>k.tint(o.m,C.blue));
 await Promise.all(cut.map(o=>k.move(o,[o.position.x,2.4,Z],380)));cut.forEach(k.remove);
 await k.tween(450,q=>place(base.map((n,i)=>n+(t[i]-n)*q)));
 const flag=async u=>{
  const f=k.group(xAt(u),2.8,Z+.45),m=k.mat(good?C.green:C.red);k.box(f,.1,1.7,.1,.03,k.mat(C.dark),0,.85,0);k.box(f,.75,.45,.08,.03,m,.4,1.45,0);
  await k.move(f,[xAt(u),.2,Z+.45],300);
  k.label('first word',Math.min(3.9,xAt(u)+.3),2.75,Z+.45,'pill '+(good?'green':'bad'));
 };
 const held=[],send=(o,n)=>k.move(o,[-.5+n*.9,.35,RZ],330,1);
 let done=0;
 for(let u=0;u<last;u++){
  if(u<t[0]){const o=items[0][u];k.move(o,[0,.7,-3.8],ms*2,.8)}
  await k.move(me,[xAt(u+1),1.15,Z],ms);
  if(u>=t[0]&&u<first)k.tint(items[1][u-t[0]].m,C.mute,120);
  if(u>=first){
   const upto=Math.round((u-first+1)/t[2]*4);
   for(;done<upto;done++){
    const o=k.group(xAt(u+.5),.45+(c.y?0:held.length*.3),Z);k.box(o,.7,.26,.6,.06,k.mat(C.white),0,0,0);
    if(c.y)send(o,done);else held.push(o);
   }
   if(c.y&&u===first)await flag(u+1);
  }
 }
 if(!c.y){await k.wait(250);await Promise.all(held.map(send));await flag(last)}
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const part=x=>['More capacity only shortens the queue','A shorter prompt only shortens reading','A faster writer only shortens writing'][x];
export const miss={
 repair:(s,c)=>{
  const {bottleneck,base}=stretches(s.caseId),t=base.map((n,i)=>i===c.x?1:n),first=t[0]+t[1],seen=c.y?first+1:first+t[2];
  if(c.x===bottleneck)return 'The long wait was cut, but all text was held to the end. The first word showed at '+seen+' instead of '+(first+1)+'.';
  return part(c.x)+', so the long '+(bottleneck===0?'queue':'reading')+' stayed. The first word showed at '+seen+(c.y?'.':', once all was written.');
 },
 adapt:(s,c)=>s.caseId===2
  ?(c.x===0?'The queue was worked on, but all text was held until writing ended. This case asks for chunks to show early.'
   :c.x===1?(c.y?'Chunks came early and writing stayed slow, but the change went to the prompt. This case asks for a change to the queue.'
     :'The change went to the prompt, not the queue, and no text showed until the slow writing was done.')
   :'A faster writer cut the slow writing itself. This case leaves writing slow and puts the change on the queue.')
  :c.x===2?'The reading stayed long, but chunks were streamed. This case asks that the user sees only the finished answer.'
  :c.x===1?'A shorter prompt cut reading from 8 to 1, so the long delay was fixed. This case asks for a change that fails to fix it.'
  :'Reading stayed long, but the change was more capacity. This case asks to show that a faster writer does not help.',
};
