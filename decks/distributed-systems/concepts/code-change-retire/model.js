import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const needsOpen=!a,needed=!a||!b,remove=variant?d===1:d!==2,tooSoon=needed&&remove,ok=variant?!!a&&!!b&&d===1:!a&&!b&&d===2;
 const summary=tooSoon?(needsOpen?'Waking run finds code gone':'Saved history cannot replay'):variant?(d===2?'Safe, but old code lingers':d===0?'Safe, but marker still kept':needed?'Nothing lost: replay still works':'Old path and marker retired'):d===2?(needed?'Waiting run can still replay':'Safe, but old code lingers'):'Safe, but no run waits';
 return {ok,fine:!tooSoon,summary,steps:[{name:'Old run',text:a?'closed':'may wake',bad:false},{name:'History',text:b?'no longer kept':'can replay',bad:false},{name:'New code',text:tooSoon?'replay fails':remove?'replay safe':'both paths kept',bad:tooSoon}]};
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
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===0&&c.v2!==2:c.v0===1&&c.v1===0&&c.v2===1;
const model=traceModel(spec);
export const {tasks,figures,button,result,settings,controls}=model;
// A sleeping run, its saved history, and the code it would need when it wakes or is replayed.
const BX=-2.9,BZ=-1,HZ=1.6,SX=[.9,3.2],SZ=-1.9,GREY=C.mute,PALE=C.pale;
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
 k.slab(BX,HZ,1.8,1.3,C.mist);
 let card=null;
 if(!b){card=k.group(BX,.34,HZ);card.m=k.mat(C.white);k.box(card,1.4,.14,1,.05,card.m,0,0,0);card.add(piece(k,variant,0,.3,0,GREY,.55))}
 k.slab(2.05,SZ,4.3,1.5,C.mist,.5);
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
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{const needed=!c.v0||!c.v1;
  if(!c.variant){
   if(needed&&c.v2!==2)return !c.v0?'You deleted the old path while a run could still wake. When it does, the code it needs is gone and it fails.'
    :'The saved history of the finished run still needs the old path. You deleted it, so replaying that run now fails.';
   return !c.v0?'Both paths were kept, but you let the history expire. The task has a waiting run whose history is still saved.'
    :!c.v1?'Keeping both paths is safe, but you let the old run finish. The task is about a run that is still waiting.'
    :(c.v2===2?'Old runs are finished and their histories gone here. The task is about a waiting run whose history is still saved.'
     :'Nothing broke only because you finished the run and dropped its history. The task has a run still waiting, with its history saved.');}
  if(needed)return c.v2===1?(!c.v0?'You removed marker support while the run was still open. When it wakes, the code cannot read its marker and it fails.'
     :'You removed marker support while the history was still saved. Replaying it now fails, because the code no longer knows the marker.')
    :(!c.v0?'The task says all old runs are closed, but yours is still open. The task also retires marker support, which you kept.'
     :'The task says the old histories have expired, but yours is still saved. The task also retires marker support, which you kept.');
  return c.v2===0?'You removed the old path, but the marker support stayed. No history can use it any more, so it should go too.'
   :'No run can replay any more, yet you kept both pieces. The old code now stays for nothing.';},
 break:(s,c)=>{
  if(!c.variant)return c.v2===2?'Both paths were kept, so every run still found its code. Nothing failed.'
   :c.v1?(c.v0?'The run had finished and its history had expired, so nothing needed the old path. Nothing failed.'
     :'The waking run lost its code, but its history had expired. The task deletes the path while the history is still saved.')
   :'A replay failed, but the run had already finished. The task is about a run that is still waiting.';
  return c.v2!==1?'Marker support stayed in the code, so nothing that carries the marker could fail on replay.'
   :!c.v0?(c.v1?'The open run lost marker support, but it was not closed and its history had expired. The task is a closed run with saved history.'
     :'The run that failed was still open. The task asks for a closed run whose saved history no longer replays.')
   :'The history had already expired, so there was nothing left to replay. Removing the marker broke nothing.';},
};
