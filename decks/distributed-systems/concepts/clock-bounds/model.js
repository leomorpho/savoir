import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick,clock,flag,badge} from '../../../../cards/parts.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const error=a?1:5,gap=b?6:1,overlap=gap<=2*error,ok=!overlap&&!!d;
 return {ok,summary:overlap?'Ranges overlap: order unknown':d?'Certain order before confirmation':'Order known; confirmation too early',steps:[{name:'Clock A',text:'['+(10-error)+', '+(10+error)+']',bad:false},{name:'Clock B',text:'['+(10+gap-error)+', '+(10+gap+error)+']',bad:overlap},{name:'Confirm',text:d?'uncertainty passed':'may still be future',bad:!d}]};
}
export const spec={
 "controls": [
  {
   "name": "Clock error",
   "values": [
    "wide",
    "narrow"
   ]
  },
  {
   "name": "Event gap",
   "values": [
    "close",
    "far apart"
   ]
  },
  {
   "name": "Confirm",
   "values": [
    "immediate",
    "wait out error"
   ]
  }
 ],
 "context": [
  "Write A, then write B",
  "Commit A, then start B"
 ],
 "fixQ": [
  "Make the clock ranges separate and confirm only after uncertainty has passed.",
  "Make the clock ranges separate and confirm only after uncertainty has passed."
 ],
 "breakQ": [
  "Show that narrower clocks can still leave close events unordered. Confirm immediately.",
  "Show that far-apart events can still be unordered when uncertainty is wide. Confirm immediately."
 ],
 "fixWhy": "Only disjoint ranges establish real-time order. Waiting until the assigned timestamp is certainly past makes confirmation safe for later starts.",
 "breakWhy": "Clock precision is a range, not exact truth. A gap smaller than the combined uncertainty does not prove order, even if the displayed timestamps differ.",
 "real": "Overlapping ranges cannot establish order. Confirm only after the assigned timestamp is certainly in the past."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v2===0&&(c.variant===0?c.v0===1&&c.v1===0:c.v0===0&&c.v1===1);
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Each clock knows its event only to within a band. Laid on one ruler, bands that touch leave the order open.
const at=t=>-3.3+t*.47,RULER=1.5,ROW=[-4.1,-1.5],COL=[C.purple,C.cyan];
function draw(k,c){
 const e=c.v0?1:5,t=[5,5+(c.v1?6:1)];
 k.slab(.6,RULER,8.6,1.5);for(let i=0;i<=16;i+=2)brick(k,at(i),.24,RULER+.62,.06,.06,.22,C.dark);
 const bands=t.map((m,i)=>{const o=brick(k,at(m),.35,ROW[i],2*e*.47,.22,1,COL[i]);k.box(o,.12,.5,1.1,.03,k.mat(C.dark),0,.12,0);return o});
 ROW.forEach((z,i)=>{clock(k,-4.7,z,{r:.6});k.label('AB'[i],-3.75,.3,z,'num')});
 const now=brick(k,at(t[1]),1,RULER,.1,1.7,.1,C.gold);k.label('time →',4.2,0,RULER+1.3,'');
 return {bands,now,e,t};
}
async function act(k,c,{bands,now,e,t}){
 await Promise.all(bands.map((b,i)=>k.move(b,[b.position.x,.35+i*.06,RULER+(i-.5)*.3],650,.9)));
 const lo=t[1]-e,hi=t[0]+e,overlap=hi>=lo;
 if(overlap){const w=Math.max(.12,(hi-lo)*.47),o=brick(k,at((lo+hi)/2),.56,RULER,w,.14,1.35,C.red);k.label('either first?',at((lo+hi)/2),1.1,RULER-1,'pill bad');await k.shake(o)}
 else{for(const b of bands)k.tint(b.m,C.green);k.label('A, then B',at((lo+hi)/2),1.1,RULER-1,'pill green');await k.wait(300)}
 const end=t[1]+(c.v2?e+.5:0),shown=Math.min(end,17);
 if(c.v2)await k.move(now,[at(shown),1,RULER],900);
 const f=flag(k,at(shown),RULER+.75,c.v2?C.green:C.red,.3);await k.hop(f);
 if(!c.v2){badge(k,'clock',at(shown)+1.4,1.5,RULER+.9,'bad');await k.shake(f)}
 await k.wait(400);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const blurred=c=>(c.v0?'Even narrow clocks are off by up to 1, and the events are only 1 apart. Their ranges overlap'
  :c.v1?'The events are 6 apart, but each clock is off by up to 5. Their ranges overlap'
  :'Each clock is off by up to 5 and the events are only 1 apart. Their ranges overlap')
 +(c.v2?', and waiting cannot change that.':', and it was confirmed at once.');
export const miss={
 fix:(s,c)=>c.v0&&c.v1?'The ranges are separate, so A came before B. But it was confirmed at once, while A’s time may still be in the future on another clock.':blurred(c),
 break:(s,c)=>c.v0&&c.v1?'Narrow clocks and events 6 apart give ranges that do not touch, so the order was clear. Nothing stayed unordered.'
  :s.variant===0?(!c.v0?(c.v1?'The order stayed unknown, but with wide clocks. The question asks about narrower clocks and events close together.'
      :'The events did stay unordered, but with wide clocks. The question asks to show this even after the clocks are made narrower.')
    :'The ranges did overlap, but the confirmation waited out the clock error. The question asks to confirm immediately.')
  :!c.v1?(c.v0?'The order stayed unknown, but the events were close and the clocks narrow. The question asks for far apart events and wide error.'
    :'Wide ranges did overlap, but the events were close. The question asks to show that even a long gap is not enough.')
  :'The far apart events stayed unordered, but the confirmation waited out the clock error. The question asks to confirm immediately.',
};
