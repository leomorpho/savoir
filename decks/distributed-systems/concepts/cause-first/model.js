import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {page,badge} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const early=!a,held=early&&b&&d,orphan=early&&!held,ok=early&&!!b&&!!d;
 return {ok,fine:!orphan,summary:orphan?'Effect visible before cause':held?'Effect held until cause':'Safe, but only by luck',steps:[{name:'First arrival',text:early?'effect arrives':'cause arrives',bad:false},{name:'Reader now',text:held?'effect waiting':orphan?'orphan effect':'cause visible',bad:orphan},{name:'Cause arrives',text:'copies agree',bad:false}]};
}
export const spec={
 "controls": [
  {
   "name": "Reply arrives",
   "values": [
    "before question",
    "after question"
   ]
  },
  {
   "name": "Dependencies",
   "values": [
    "ignore",
    "carry context"
   ]
  },
  {
   "name": "Display",
   "values": [
    "on arrival",
    "hold effects"
   ]
  }
 ],
 "context": [
  "Reader sees a question and reply",
  "Reader sees a post and reaction"
 ],
 "fixQ": [
  "Deliver the reply first, but keep the reader from seeing an effect without its cause.",
  "Deliver the reaction first, but keep the reader from seeing an effect without its cause."
 ],
 "breakQ": [
  "Keep dependency context, yet show an orphan effect by displaying immediately.",
  "Keep the hold-back policy, yet show why missing dependency context defeats it."
 ],
 "fixWhy": "Carry dependency context and hold an early effect until its cause arrives. Eventual agreement alone does not protect intermediate views.",
 "breakWhy": "The copy needs both knowledge of the cause and a display rule that waits. Merely carrying context or merely having a hold-back switch is insufficient.",
 "real": "Send dependency context and hold the reply until its cause is available."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===0&&(c.variant===0?c.v1===1&&c.v2===0:c.v1===0&&c.v2===1);
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Two writers at the left, the reader's screen at the right, and between them the shelf where an early reply can wait.
const FROM=[[-4.2,-3],[-4.2,.6]],SCREEN=[2.7,-2.6],SLOT=[[1.75,1.5,-2.35],[3.65,1.5,-2.35]],SHELF=[.1,2.6],INK=[C.purple,C.cyan];
function draw(k,c){
 const frame=k.group(SCREEN[0],0,SCREEN[1]),m=k.mat(C.dark);k.box(frame,4.2,2.5,.2,.08,m,0,1.5,0);k.box(frame,3.9,2.2,.1,.05,k.mat(C.mist),0,1.5,.08);k.box(frame,.9,.3,.5,.05,m,0,.1,0);
 const reader=k.person(2.7,.6,C.mute);
 const names=c.variant?['post','reaction']:['question','reply'];
 FROM.forEach(([x,z],i)=>{k.person(x,z,INK[i]);k.label(names[i],x+.2,0,z+1,'')});
 const sheets=FROM.map(([x,z],i)=>page(k,x+1.2,.75,z,C.white,{lines:i?2:3,ink:INK[i]}));
 if(c.v1)k.box(sheets[1],.34,.34,.1,.03,k.mat(C.purple),.42,.55,.1);       // the tag that names its cause
 if(c.v2){k.slab(...SHELF,2.2,1.2,C.pale,.4);k.label('may wait here',SHELF[0],0,SHELF[1]+1,'')}
 return {reader,sheets};
}
async function act(k,c,{reader,sheets}){
 const show=(i,ms=700)=>k.move(sheets[i],SLOT[i],ms,.8),early=!c.v0,held=early&&c.v1&&c.v2;
 if(!early){await show(0);await k.wait(150);await show(1);}
 else if(held){
  await k.move(sheets[1],[SHELF[0],1.05,SHELF[1]],600,.8);const w=badge(k,'clock',SHELF[0],2.2,SHELF[1],'gold');await k.wait(350);
  await show(0);w.set('','none');await show(1,500);
 }else{
  await show(1);const w=badge(k,'search',SLOT[0][0],1.5,SLOT[0][2]+.1,'bad');k.tint(sheets[1].m,C.red);k.tint(reader.m,C.red);await k.shake(reader);await k.wait(500);
  w.set('','none');await show(0,600);
 }
 const good=!early||held;
 if(good){sheets.forEach(o=>k.tint(o.m,C.mint));await k.tint(reader.m,C.green)}
 else k.label('answer to what?',2.7,2.4,.6,'pill bad');
 await k.wait(450);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const pair=s=>s.variant?['post','reaction']:['question','reply'];
export const miss={
 fix:(s,c)=>{const [q,r]=pair(s);
  return c.v0?'The '+q+' arrived first, so nothing went wrong, but only by luck. This round makes the '+r+' arrive first and asks to protect the reader.'
   :c.v1?'The '+r+' named the '+q+' it depends on, but the screen showed it on arrival anyway, so the reader saw it alone.'
   :c.v2?'The screen was ready to hold things back, but the '+r+' carried nothing naming its '+q+'. It was shown alone.'
   :'The reader saw the '+r+' with no '+q+'. Nothing said what it depends on, and it was shown as soon as it arrived.'},
 break:(s,c)=>{const [q,r]=pair(s);
  return c.v0?'The '+q+' arrived first, so the reader never saw the '+r+' alone. That can only happen when the '+r+' gets there first.'
   :c.v1&&c.v2?'The '+r+' named its '+q+' and was held until the '+q+' arrived, so the reader never saw it alone.'
   :s.variant===0?(c.v2?'The '+r+' was shown alone because its context was missing. This round keeps the context and shows things at once.'
     :'The reader did see the '+r+' alone, but its context was dropped too. This round asks to keep the context.')
   :c.v1?'The '+r+' was shown alone because the screen did not wait. This round keeps the waiting and drops the context.'
   :'The reader did see the '+r+' alone, but the screen showed it at once. This round asks to keep holding things back.'},
};
