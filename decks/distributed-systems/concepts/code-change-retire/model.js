import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const needsOpen=!a,needed=!a||!b,remove=variant?d===1:d!==2,tooSoon=needed&&remove,ok=variant?!!a&&!!b&&d===1:!a&&!b&&d===2;
 const summary=tooSoon?(needsOpen?'Waking run finds code gone':'Saved history cannot replay'):variant?(d===2?'Safe, but old code lingers':d===0?'Safe, but marker still kept':needed?'Nothing lost: replay still works':'Old path and marker retired'):d===2?(needed?'Waiting run can still replay':'Safe, but old code lingers'):'Safe, but no run waits';
 return {ok,summary,steps:[{name:'Old run',text:a?'closed':'may wake',bad:false},{name:'History',text:b?'no longer kept':'can replay',bad:false},{name:'New code',text:tooSoon?'replay fails':remove?'replay safe':'both paths kept',bad:tooSoon}]};
}
export const spec={
 "controls": [
  {
   "name": "Old run",
   "values": [
    "still open",
    "finished"
   ]
  },
  {
   "name": "History",
   "values": [
    "retained",
    "expired"
   ]
  },
  {
   "name": "Remove",
   "values": [
    "old path",
    "marker too",
    "keep both"
   ]
  }
 ],
 "context": [
  "An old run may wake",
  "A closed run may be queried"
 ],
 "fixQ": [
  "A pre-change run is still waiting and its history is retained. Keep it replayable.",
  "All old runs closed and their histories expired. Retire the old path and marker support."
 ],
 "breakQ": [
  "Make a waiting old run fail by deleting its path while history is retained.",
  "Make a closed retained history fail replay by deleting its marker support."
 ],
 "fixWhy": "The deployment date is irrelevant. Retire code only after histories that need it cannot be replayed; remove marker support last.",
 "breakWhy": "Open runs can wake, and retained closed histories can be replayed. Removing code they still need breaks them even when every newly started run uses the new path.",
 "real": "Wait until no open or retained history needs the old path, then retire compatibility in stages."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===0&&c.v2===0:c.v0===1&&c.v1===0&&c.v2===1;
const model=traceModel(spec);
export const {tasks,figures,button,result,settings}=model;
// A sleeping run, its saved history, and the code it would need when it wakes or is replayed.
const BX=-2.9,BZ=-1,HZ=1.6,SX=[.9,3.2],SZ=-1.9,GREY='#8a94a6',PALE='#aebfe8';
const controls=spec.controls.map((c,i)=>({key:'v'+i,name:c.name,values:c.values,at:[[-3.7,0,3.7][i],0,4.9],size:[3.4,2]}));
// what flow.js handed to ui.out: the run, and whether it did what the round asked
const done=c=>{const r=simulate(c);r.achieved=tasks.fix.solved(c,c);return r};
// old code is a cube, the marker a disc: a history shows the shape it needs
function piece(k,marker,x,y,z,col,s=1){
 let o;
 if(marker){o=k.group(x,y,z);const d=k.disc(0,-.3,0,.55,.6,col);o.add(d);o.m=d.m}
 else{o=k.group(x,y,z);o.m=k.mat(col);k.box(o,.9,.65,.9,.1,o.m,0,0,0)}
 o.scale.setScalar(s);return o;
}
function draw(k,c){
 const {v0:a,v1:b,variant=0}=c;
 k.slab(BX,BZ,2.8,1.3,PALE,.5);k.slab(BX-1.15,BZ,.5,1.1,C.white,.75);
 let sleeper=null;
 if(!a){sleeper=k.person(BX+.9,BZ,GREY);sleeper.rotation.z=Math.PI/2;sleeper.position.y=.95}
 k.slab(BX,HZ,1.8,1.3,'#d8dde6');
 let card=null;
 if(!b){card=k.group(BX,.34,HZ);card.m=k.mat(C.white);k.box(card,1.4,.14,1,.05,card.m,0,0,0);card.add(piece(k,variant,0,.3,0,GREY,.55))}
 k.slab(2.05,SZ,4.3,1.5,'#d8dde6',.5);
 const code=SX.map((x,i)=>piece(k,i,x,.85,SZ,C.dark));
 k.label(a?'run finished':'sleeping run',BX,2.2,BZ,'');k.label(b?'history expired':'saved history',BX,0,HZ+1.15,'');
 k.label('old path',SX[0],2.7,SZ,'');k.label('marker',SX[1],2.7,SZ,'');
 return {sleeper,card,code};
}
async function act(k,c,{sleeper,card,code}){
 const {v0:a,v1:b,v2:d,variant=0}=c,r=simulate(c),needed=!a||!b,gone=d===2?[]:d===1?[0,1]:[0];
 const want=variant?1:0,broken=r.steps[2].bad;
 await Promise.all(gone.map(async i=>{
  await k.wait(i*150);
  if(!needed)await k.tint(code[i].m,C.green);
  await k.move(code[i],[SX[i],.6,2.6],600,1.4);k.tint(code[i].m,GREY);
 }));
 await k.wait(150);
 if(sleeper){                                   // it wakes and goes for its code
  sleeper.rotation.z=0;await k.move(sleeper,[SX[want]-.2,0,SZ+1.7],600,.8);
  if(broken){await k.tween(350,q=>sleeper.rotation.z=-q*1.2);await Promise.all([k.tint(sleeper.m,C.red),card&&k.tint(card.m,C.red)])}
  else await Promise.all([k.tint(sleeper.m,C.green),k.tint(code[want].m,C.green),k.hop(code[want])]);
 }else if(card){                                // a finished run is queried: its history is replayed
  const copy=piece(k,want,BX,.8,HZ,C.white,.7);await k.move(copy,[SX[want],broken?.4:1.6,broken?SZ+1.3:SZ],650,1.2);
  await Promise.all([k.tint(copy.m,broken?C.red:C.green),k.tint(card.m,broken?C.red:C.green)]);
  if(broken)await k.shake(copy);else k.tint(code[want].m,C.green);
 }
 if(!needed&&!gone.length)await Promise.all(code.map(o=>k.tint(o.m,C.gold)));
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
