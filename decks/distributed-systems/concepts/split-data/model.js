import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const split=c.a===2,hot=!split,complete=c.a===2?c.b===1:c.a===0?c.b!==2:c.b===2;return {hot,split,complete,note:split?(complete?'Load spread, all nine found':'Read found only three of nine'):(c.a===1?'Newest shard hot, ':'Hot shard, ')+(complete?'all nine found':'records missed')}}
const spec={controls:[["Partition key", ["customer hash", "time range", "customer + shard"]], ["Query", ["one customer", "all customer shards", "time range"]]],sim:simulate,rounds:[{q:s=>`One ${s.v?'merchant':'customer'} dominates writes. Spread that single hot key and still retrieve all its records.`,ok:(c,r)=>r.split&&r.complete,why:"Hashing an unchanged customer key cannot split one customer. Add a shard suffix and read all of that customer's shards."},{q:s=>`Reproduce a hot spot despite hashing a popular ${s.v?'merchant':'customer'} key. Keep the query complete so the failure is load placement, not missing records.`,ok:(c,r)=>c.a===0&&r.complete,why:"Hashing distributes distinct keys. Every request for one unchanged hot key still goes to one partition, even when more machines exist."}],real:"Splitting a hot key trades write distribution for read fan-out."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Three shards and a line of new records, most from one big customer (violet tops). The key drops them, the query visits.
const X=[-3.1,0,3.1],Z=-2,HOME=[-3.5,2.9],VIOLET=C.purple,TEAL=C.cyan,NEUTRAL=C.mute;
// which shard each record goes to: nine of the big customer, then two of others
const shard=(a,n)=>n>8?(a===1?2:n-8):a===0?0:a===1?2:n%3;
function draw(k,c){
 const trays=X.map(x=>{const t=k.slab(x,Z,2.6,2.3,C.floor,.16);for(const d of [-1,1])k.box(t,.1,.55,2.3,.04,k.mat(NEUTRAL),d*1.3,.27,0);return t});
 const names=[['shard 1','shard 2','shard 3'],['older','old','newest'],['part 1','part 2','part 3']][c.a];
 X.forEach((x,i)=>k.label(names[i],x,.1,Z+1.6,''));
 const recs=[...Array(11).keys()].map(n=>{
  const o=k.group(n>8?2.4+(n-9)*.9:-2.3+(n%5)*.85,.2+(n>8?0:Math.floor(n/5)*.34),1.2);
  o.m=k.mat(C.white);k.box(o,.7,.24,.55,.06,o.m,0,0,0);k.box(o,.5,.1,.36,.03,k.mat(n>8?TEAL:VIOLET),0,.15,0);return o});
 const big=k.label('one big customer',-.6,.1,2.3,'');
 const seeker=k.person(...HOME,NEUTRAL);
 return {trays,recs,seeker,big};
}
async function act(k,c,{trays,recs,seeker,big}){
 big.set('','none');
 const count=[0,0,0],r=simulate(c);
 for(const [n,o] of recs.entries()){
  const s=shard(c.a,n),i=count[s]++;
  k.move(o,[X[s]+(i%2?.42:-.42),.32+Math.floor(i/4)*.34,Z+(i%4<2?-.45:.3)],420,1.6);
  if(i===5)k.tint(trays[s].m,C.gold);
  if(i===7)k.tint(trays[s].m,C.red);
  await k.wait(110);
 }
 await k.wait(450);
 const hot=count.findIndex(n=>n>7);
 if(hot>=0){k.label('hot shard',X[hot],2.4,Z,'pill bad');await k.shake(trays[hot])}
 const visit=[[0],[0,1,2],[2]][c.b];
 await Promise.all(visit.map(async i=>{const b=k.ball(HOME[0],1.7,HOME[1],C.blue,.24);await k.move(b,[X[i],1.5,Z],600,1)}));
 let found=0;
 recs.slice(0,9).forEach((o,n)=>{const ok=r.complete||(c.a===2&&visit.includes(shard(c.a,n)));found+=ok;k.tint(o.m,ok?C.green:C.red)});
 await k.wait(300);
 k.tint(seeker.m,found===9?C.green:C.red);
 k.label('found '+found+' of 9',HOME[0]+1.8,.9,HOME[1],'pill '+(found===9?'green':'bad'));
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>{
  const who=s.v?'merchant':'customer';
  if(c.a===2)return c.b===0?'The writes are now spread over three shards, but the read asks only one of them. It finds 3 of the 9 records.'
   :'The writes are now spread, but a search by time does not visit all of this '+who+'’s shards. It finds only 3 of the 9 records.';
  if(c.a===0)return 'All records of this one '+who+' still hash to the same shard, which stays overloaded.'+(c.b===2?' The time search also misses records.':'');
  return 'With time ranges, all new records land on the newest shard, which is overloaded.'+(c.b===2?'':' This query also misses records.');
 },
 adapt:(s,c)=>{
  if(c.a===0)return 'The hot spot is there, but a search by time misses records. The question asks for a read that still finds them all.';
  if(c.a===1)return 'The hot spot came from splitting by time, not from hashing a popular key.'+(c.b===2?'':' This query also misses records.');
  return c.b===1?'Adding a shard number spread the records over three shards, so no hot spot appeared. All of them were still found.'
   :'Adding a shard number spread the records, so no hot spot appeared. The read also missed records.';
 },
};
