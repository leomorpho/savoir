import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const global=c.a>0,complete=c.b===1||global&&c.b===2,fresh=c.b===1||c.a!==1;return {complete,fresh,fanout:c.b===1,note:c.b===1?'Complete, but every part was read':c.b===0?'Read one part, missed two':!global?'No shared index to ask':!fresh?'Index lags: new order missed':c.mode?'Index route found all three':'All found, but writes were coordinated'}}
const spec={controls:[["Index", ["local", "global async", "global atomic"]], ["Query", ["one part", "all parts", "index route"]]],sim:simulate,rounds:[{q:s=>`Orders are split by customer. Find all orders for ${s.v?'shoes':'books'}, including a new order, without coordinating writes across partitions.`,ok:(c,r)=>r.complete&&r.fresh&&r.fanout&&c.a!==2,why:"A local index keeps writes local, but a product search must ask every partition."},{q:s=>`Find all ${s.v?'shoe':'book'} orders with one routed search and no index lag. Configure both the index and the read route.`,ok:(c,r)=>r.complete&&r.fresh&&c.b===2,why:"A global index routes the search, but a fresh result needs the index update coordinated with the data write."}],real:"Local indexes trade query fan-out for local writes; global indexes shift coordination to writes."};
export const {tasks,figures,button,result}=network(spec);
// Orders lie in three shards by customer. The search is for one product (teal): an index says where those rows are.
const X=[-3.1,0,3.1],Z=-2.9,IZ=.25,HOME=[-3.5,2.9],TEAL='#0fa3b1',VIOLET='#7b61d1',NEUTRAL='#8a94a6';
const HIT=[1,0,2];          // the row of each shard that holds the product; the last shard's one is the new order
const rowZ=j=>Z-.65+j*.62;
function draw(k,c){
 const local=c.a===0;
 X.forEach(x=>k.slab(x,Z+(local?.35:0),2.4,local?2.9:2.2,'#aab3c2',.16));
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
 return verdict(c);
}
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const verdict=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
