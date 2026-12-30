import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const kept=c.a===2,independent=c.b===1,replay=c.b===2;return {kept,independent,replay,note:!c.b?'Billing has nothing left to read':kept?(independent?'New group read all six':'Rewound group read all six'):c.a===0?'The queue had deleted everything':'Only two events were left'}}
const spec={controls:[["Storage", ["queue", "short log", "retained log"]], ["Reader", ["same group", "new group", "rewind group"]]],sim:simulate,rounds:[{q:s=>`Billing already processed ${s.v?'Monday':'yesterday'}'s events. Let a new analytics reader independently process that entire history.`,ok:(c,r)=>r.kept&&r.independent,why:"Keep events in a retained log and give analytics a new group with its own position."},{q:s=>`An existing reader had a bug in ${s.v?'Monday':'yesterday'}'s processing. Let that same group process all of those events again.`,ok:(c,r)=>r.kept&&r.replay,why:"Rewind the existing group's position while the log still retains its events. A queue cannot restore acknowledged messages."}],real:"Retention and independent positions are separate requirements for replay."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Yesterday's six events. Billing reads them all, then somebody tries to read the history again.
const AT=i=>-2.7+i*1.15,Z=-3,NEUTRAL=C.mute,VIOLET=C.purple,TEAL=C.cyan;
function draw(k,c){
 const rim=(x,w)=>{k.slab(x,Z,w,1.3,C.pale,.16);for(const d of [-.7,.7])k.slab(x,Z+d,w,.14,C.dark,.34)};
 if(c.a===2)rim(.17,7);
 else if(c.a===1){k.slab(-1,Z,4.6,.35,C.grey,.1);rim(2.45,2.3)}
 else{k.slab(.17,Z,7,1,C.dark,.14);const bin=k.group(4.3,0,Z);for(const d of [-1,1]){k.box(bin,.12,.8,1,.04,k.mat(NEUTRAL),d*.42,.4,0);k.box(bin,.9,.8,.12,.04,k.mat(NEUTRAL),0,.4,d*.5)}}
 k.label(['queue','short log','kept log'][c.a],.2,1.5,Z-.9,'');
 const recs=[0,1,2,3,4,5].map(i=>{const o=k.group(AT(i),.55,Z);o.m=k.mat(C.white);k.box(o,.75,.6,.75,.1,o.m,0,0,0);return o});
 const billing=k.person(AT(0)-1.1,-.4,VIOLET),name=k.label('billing',AT(0)-1.1,.1,.35,'');
 let other,otherName;
 if(c.b===1){other=k.person(AT(0)-1.1,1.5,TEAL);otherName=k.label('new reader',AT(0)-1.1,.1,2.25,'')}
 if(c.b===2){k.link([AT(0),-1.8],[AT(5),-1.8],C.blue,.2);k.label('rewind to start',.2,.1,-1.3,'')}
 return {recs,billing,name,other,otherName};
}
async function act(k,c,{recs,billing,name,other,otherName}){
 const walk=(who,tag,x,z,ms)=>{tag.set(tag.el.textContent,'none');return k.move(who,[x,0,z],ms)};
 const stand=(who,tag,text)=>{tag.at(who.position.x,.1,who.position.z+.75);tag.set(text,'')};
 for(const [i,o] of recs.entries()){
  await walk(billing,name,AT(i),-.4,160);k.tint(o.m,VIOLET,100);await k.hop(o);
  if(c.a===0)k.move(o,[4.3,.5,Z],300,1.2);else k.tint(o.m,C.white,100);
 }
 stand(billing,name,'billing');await k.wait(250);
 if(c.a===1){await Promise.all(recs.slice(0,4).map((o,i)=>{k.tint(o.m,NEUTRAL);return k.move(o,[AT(i),-.6,Z-1.8],450,.6)}));recs.slice(0,4).forEach(k.remove);await k.wait(150)}
 const left=c.a===0?[]:c.a===1?[4,5]:[0,1,2,3,4,5];
 let got=0;
 if(c.b===1)await walk(billing,name,4.4,-.4,250).then(()=>stand(billing,name,'billing'));
 if(c.b){
  const who=c.b===1?other:billing,tag=c.b===1?otherName:name,z=c.b===1?1:-.4;
  await walk(who,tag,AT(0)-.2,z,500);
  for(let i=0;i<6;i++){
   await walk(who,tag,AT(i),z,150);
   if(left.includes(i)){got++;k.tint(recs[i].m,C.green);k.hop(recs[i])}
   else k.slab(AT(i),Z,.8,.8,C.red,.2);
   await k.wait(90);
  }
  stand(who,tag,c.b===1?'new reader':'billing');
  k.tint(who.m,got===6?C.green:C.red);
 }else{k.tint(billing.m,C.red);await k.shake(billing)}
 k.label(c.b===0?'nothing to redo':got===6?'all 6 again':got?'only '+got+' of 6':'history gone',0,3.1,-4,'pill '+(got===6?'green':'bad'));
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>c.b===0?(c.a===2?'The log still holds all six events, but analytics used billing’s position, which is past them. It got nothing to read.'
    :c.a===1?'Analytics used billing’s position, already at the end, so it got nothing. The short log had also dropped older events.'
    :'Analytics shared billing’s position and got nothing. The queue had also deleted every event once billing was done with it.')
  :c.b===1?(c.a===0?'The new group had its own position, but the queue deleted each event once billing was done. Nothing was left to read.'
    :'The new group had its own position, but the short log kept only two of the six events. Analytics missed the older ones.')
  :c.a===2?'All six events were read again by moving billing back, so billing handles them twice. Analytics got no position of its own.'
  :c.a===1?'Billing went back and reread the two events still kept. Analytics needs all six, read from its own position.'
  :'Moving billing back brought nothing, since the queue had deleted every event. Analytics also has no position of its own.',
 adapt:(s,c)=>c.b===0?(c.a===2?'All events are still stored, but the reader stayed at its position, past them. Nothing was processed again.'
    :c.a===1?'The reader stayed at its position, past the events, so nothing ran again. The short log had also dropped the older ones.'
    :'Nothing ran again: the reader had already passed the events, and the queue had deleted them.')
  :c.b===1?(c.a===2?'A new group read all six events, but the reader with the bug did not. Its own processing was never redone.'
    :c.a===1?'A new group got only the last two events, and it is not the reader that had the bug.'
    :'The queue had deleted the events, so the new group got nothing. It is also not the reader that had the bug.')
  :c.a===0?'The reader tried to go back, but the queue had deleted each event once it was done. Nothing was left to process again.'
  :'The reader went back, but the short log kept only two of the six events. The older ones were not processed again.',
};
