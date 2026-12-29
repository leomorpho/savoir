import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const incoming=c.a+1,capacity=c.b;let backlog=0,reclaimed=0;
 for(let i=0;i<4;i++){backlog+=incoming;const done=Math.min(backlog,capacity);backlog-=done;reclaimed+=done}
 return {ok:backlog===0,text:backlog?'Merge debt grows: '+backlog+' files waiting':'Merging keeps pace with incoming files',backlog,reclaimed};
}

const spec={"controls": [["Incoming files", ["1 per round", "2 per round", "3 per round"]], ["Merge capacity", ["none", "1 per round", "2 per round"]]], "button": "Run the sequence", "real": "Budget disk bandwidth for merging. A deletion marker cannot disappear while older live copies may remain."};
spec.tasks={fix:{q:s=>`Writes produce ${s.v===0?"one file":"two files"} per round. Keep the merge backlog empty using only the capacity this workload needs.`,ok:(r,c)=>{const s=c;return c.a===s.v&&c.b===s.v+1},why:s=>`Merging is deferred write work. Its sustained capacity must at least match arrivals, or unmerged files accumulate.`},break:{q:s=>`Leave merging at one file per round. Make writes arrive faster: ${s.v===0?"two files":"three files"} per round.`,ok:(r,c)=>{const s=c;return c.b===1&&c.a===s.v+1},why:s=>`Each round adds more files than merging removes. A fast initial write rate can hide debt that grows throughout a longer run.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// Files drop onto a pile each round; the press can swallow only as many as it has slots.
const HELD='#8a94a6',PX=-1.6,RX=3,Z=-1;
const spot=n=>[PX-1.2+(n%2)*1.25,.2+Math.floor(n/2)*.42,Z],hopper=i=>[PX-.6+i*.62,3.6,Z];
function draw(k,c){
 const waiting=Array.from({length:c.a+1},(_,i)=>box(k,...hopper(i),.55,.34,.8,C.white));
 box(k,PX-.55,.04,Z,2.7,.08,1.3,HELD);
 // the merger: a press with one slot per file it can take in a round
 box(k,1.5,.35,Z,1.5,.7,1.5,'#59606c');
 for(let i=0;i<2;i++)box(k,1.5,.74,Z-.35+i*.7,1,.08,.45,i<c.b?C.white:C.dark);
 const plate=c.b?box(k,1.5,2,Z,1.3,.25,1.3,HELD):null;
 k.label('new files',PX+2.4,3.6,Z,'');k.label('waiting',PX-2.8,.4,Z,'');k.label(c.b?'merger':'merger off',1.5,0,Z+1.6,'');k.label('cleaned up',RX+.7,0,Z+2.4,'');
 const count=k.label('backlog: 0',PX-.6,0,Z+1.6,'pill');
 return {waiting,plate,count};
}
async function act(k,c,{waiting,plate,count}){
 const r=simulate(c),pile=[];
 let done=0;
 const tone=()=>{pile.forEach(o=>k.tint(o.m,C.gold,80));count.set('backlog: '+pile.length,'pill')};
 for(let round=0;round<4;round++){
  await Promise.all(waiting.map(async(_,i)=>{const o=box(k,...hopper(i),.55,.34,.8,C.white);o.scale.set(2,1,1);pile.push(o);await k.move(o,spot(pile.length-1),220)}));
  const take=pile.splice(Math.max(0,pile.length-c.b),c.b);
  if(take.length){
   await Promise.all(take.map((o,i)=>k.move(o,[1.5,.85,Z-.35+i*.7],180,.7)));
   await k.move(plate,[1.5,1,Z],130);
   for(const o of take){const n=done++;k.tint(o.m,C.green,80);o.scale.set(1,1,1);o.position.set(RX+(n%2)*.65,.2+Math.floor(n/2)*.36,Z+.3)}
   await k.move(plate,[1.5,2,Z],130);
  }
  if(pile.length)tone();else count.set('backlog: 0','pill');
  await k.wait(120);
 }
 if(r.backlog){pile.forEach(o=>{k.tint(o.m,C.red);k.shake(o)});count.set('backlog: '+r.backlog,'pill bad')}
 await k.wait(400);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
