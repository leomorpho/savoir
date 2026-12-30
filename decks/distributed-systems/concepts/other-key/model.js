import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const global=c.a>0,complete=c.b===1||global&&c.b===2,fresh=c.b===1||c.a!==1;return {complete,fresh,fanout:c.b===1,note:c.b===1?'Complete, but every part was read':c.b===0?'Read one part, missed two':!global?'No shared index to ask':!fresh?'Index lags: new order missed':c.mode?'Index route found all three':'All found, but writes were coordinated'}}
const spec={controls:[["Index", ["local", "global async", "global atomic"]], ["Query", ["one part", "all parts", "index route"]]],sim:simulate,rounds:[{q:s=>`Orders are split by customer. Find all orders for ${s.v?'shoes':'books'}, including a new order, without coordinating writes across partitions.`,ok:(c,r)=>r.complete&&r.fresh&&r.fanout&&c.a!==2,why:"A local index keeps writes local, but a product search must ask every partition."},{q:s=>`Find all ${s.v?'shoe':'book'} orders with one routed search and no index lag. Configure both the index and the read route.`,ok:(c,r)=>r.complete&&r.fresh&&c.b===2,why:"A global index routes the search, but a fresh result needs the index update coordinated with the data write."}],real:"Local indexes trade query fan-out for local writes; global indexes shift coordination to writes."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Orders lie in three shards by customer. The search is for one product (teal): an index says where those rows are.
const X=[-3.1,0,3.1],Z=-2.9,IZ=.25,HOME=[-3.5,2.9],TEAL=C.cyan,VIOLET=C.purple,NEUTRAL=C.mute;
const HIT=[1,0,2];          // the row of each shard that holds the product; the last shard's one is the new order
const rowZ=j=>Z-.65+j*.62;
function draw(k,c){
 const local=c.a===0;
 X.forEach(x=>k.slab(x,Z+(local?.35:0),2.4,local?2.9:2.2,C.steel,.16));
 const chip=(x,y,z)=>{const o=k.group(x,y,z);k.box(o,.45,.18,.4,.05,k.mat(TEAL),0,0,0);return o};
 const row=(i,j,y)=>{const o=k.group(X[i],y,rowZ(j));o.m=k.mat(C.white);k.box(o,1.7,.2,.44,.05,o.m,0,0,0);k.box(o,.45,.1,.3,.03,k.mat(HIT[i]===j?TEAL:VIOLET),-.45,.14,0);return o};
 const hits=X.map((x,i)=>[0,1,2].map(j=>row(i,j,i===2&&HIT[i]===j?2.2:.28))[HIT[i]]);
 const fresh=k.label('new order',X[2],3.05,rowZ(HIT[2]),'pill');
 let strips,slot;
 if(local){
  strips=X.map((x,i)=>{k.slab(x,Z+1.4,1.9,.55,C.dark,.24);return i<2?chip(x,.34,Z+1.4):null});
  k.label('local index',X[0],.1,Z+2.6,'');
 }else{
  k.slab(0,IZ,4.2,.9,C.dark,.24);slot=i=>[(i-1)*1.25,.34,IZ];
  chip(...slot(0));chip(...slot(1));
  k.label('one shared index',1.6,.1,IZ+1,'');
 }
 const seeker=k.person(...HOME,NEUTRAL);
 return {hits,chip,slot,seeker,fresh};
}
async function act(k,c,{hits,chip,slot,seeker,fresh}){
 const local=c.a===0,drop=k.move(hits[2],[X[2],.28,rowZ(HIT[2])],450);
 if(local){await drop;chip(X[2],.34,Z+1.4)}
 else{const o=chip(X[2],1,rowZ(2));await Promise.all([drop,k.move(o,c.a===2?slot(2):[2.75,.34,-.75],500,c.a===2?.6:0)]);
  if(c.a===1)k.label('update pending',3.5,.1,-.15,'pill')}
 fresh.at(X[2],1.3,Z-1.1);
 await k.wait(300);
 const ball=()=>k.ball(HOME[0],1.7,HOME[1],C.blue,.24);
 const go=async(i,y=1.3)=>{const b=ball();await k.move(b,[X[i],y,Z+.3],600,1);return b};
 let found=[];
 if(c.b===0){await go(0);found=[0]}              // reading a part finds what that part holds
 else if(c.b===1){await Promise.all([0,1,2].map(i=>go(i)));found=[0,1,2]}
 else{
  const b=ball();await k.move(b,[0,.9,IZ],500,.8);
  if(local){b.m.color.set(C.red);await k.shake(b)}
  else{found=c.a===2?[0,1,2]:[0,1];k.remove(b);await Promise.all(found.map(async i=>{const d=k.ball(0,.9,IZ,C.blue,.24);await k.move(d,[X[i],1.3,Z+.3],500,.8)}))}
 }
 found.forEach(i=>k.tint(hits[i].m,C.green));
 [0,1,2].filter(i=>!found.includes(i)).forEach(i=>{k.tint(hits[i].m,C.red);k.hop(hits[i])});
 await k.wait(300);
 const all=found.length===3;k.tint(seeker.m,all?C.green:C.red);
 k.label('found '+found.length+' of 3',HOME[0]+1.8,.9,HOME[1],'pill '+(all?'green':'bad'));
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>c.b===0?(c.a===0?'Only one part was searched, so two orders were missed. Orders are split by customer, so one product can be in any part.'
    :c.a===1?'The query read one part and never used the shared index, so two of the three orders were missed.'
    :'The query read one part and missed two orders. Writes were also coordinated for a shared index that was never used.')
  :c.b===1?'All orders were found, but each write also had to update the shared index in one step. The question forbids that.'
  :c.a===0?'There is no shared index to follow, only one inside each part. The routed search found none of the orders.'
  :c.a===1?'The shared index is updated later, so the new order was not in it yet. The search found only 2 of 3.'
  :'The index found all three, but only because each write updated it in one step across partitions. The question forbids that.',
 adapt:(s,c)=>c.b===0?(c.a===2?'The index is always up to date, but the query read one part instead of following it. Two orders were missed.'
    :c.a===1?'The query read one part and missed two orders. The shared index is also updated late, so it lacks the new order.'
    :'The query read one part and missed two orders. There is also no shared index that could send the search to the right places.')
  :c.b===1?(c.a===2?'All orders were found and the index was ready, but the query still asked every part instead of using one routed search.'
    :c.a===1?'All orders were found by asking every part. That is not one routed search, and the shared index is still updated late.'
    :'All orders were found, but by asking every part. With an index inside each part only, nothing can route the search.')
  :c.a===0?'There is no shared index to route the search, only one inside each part. It found none of the orders.'
  :'The search was routed, but the index is updated later and did not hold the new order yet. It found only 2 of 3.',
};
