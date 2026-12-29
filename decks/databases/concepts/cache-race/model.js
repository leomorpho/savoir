import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,stale=b===0&&a===0;
 return {ok:!stale,text:stale?'Old value resurrected':'No stale refill survives',stale,cache:b===0?(a===0?1:0):b===1?0:2};
}
const spec={"controls": [["Fill rule", ["always fill", "generation check", "version fence"]], ["Reader returns", ["after delete", "before delete", "new value"]]], "button": "Run the sequence", "real": "Record invalidation generations or versions even when the cache entry itself is absent."};
spec.tasks={fix:{q:s=>`A reader fetched the old value before a writer committed and invalidated it. Its reply arrives late. Keep it out of the cache.`,ok:(r,c)=>{const s=c;return c.b===0&&c.a>0},why:s=>`The invalidation must leave evidence. A fill whose generation or version is older must be rejected.`},break:{q:s=>`Make an old reader put stale data back after a successful database update and cache delete.`,ok:(r,c)=>{const s=c;return c.a===0&&c.b===0},why:s=>`Deleting the current entry cannot stop an in-flight reader from adding an old copy afterwards.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// The page colour is the value's version. The reader's late reply has to get past whatever guards the cache.
const OLD='#8a94a6',NEW='#8b5cf6',DB=[-2.9,-3],CA=[2.8,-.4],RP=[-3.4,2.2],WP=[2.2,-3.2],GATE=[.9,-.4];
const COL=v=>v===2?NEW:OLD;
const page=(k,x,y,z,v)=>{const o=box(k,x,y,z,1,1.1,.25,COL(v));for(let i=0;i<v;i++)k.box(o,.2,.2,.08,.02,k.mat(C.white),(i-(v-1)/2)*.32,0,.15);return o};
function draw(k,c){
 const source=k.group(DB[0],0,DB[1]),dbm=k.mat('#59606c');for(let i=0;i<3;i++){const d=k.disc(0,i*.3,0,.9,.25,'#59606c');d.children[0].material=dbm;source.add(d)}
 const value=page(k,DB[0],1.55,DB[1],1);
 box(k,CA[0],.12,CA[1],1.9,.24,1.3,'#8a94a6');
 const reader=k.person(RP[0],RP[1],C.white),writer=k.person(WP[0],WP[1],'#59606c');
 k.label('Source',DB[0]-1.8,.8,DB[1],'');k.label('Cache',CA[0]+1.7,.4,CA[1],'');
 k.label('reader',RP[0],0,RP[1]+1,'');k.label('writer',WP[0]+1.4,.8,WP[1],'');
 // the guard at the cache door: none, a marker left by each delete, or the lowest version allowed
 let gate=null;
 if(c.a){for(const d of [-1,1])box(k,GATE[0],.6,GATE[1]+d*.9,.25,1.2,.25,C.dark);
  gate={arm:box(k,GATE[0],1.25,GATE[1],.16,.16,1.9,C.white),note:k.label(c.a===1?'deletes: 0':'needs v1+',GATE[0],2,GATE[1],'pill')}}
 return {source,value,reader,writer,gate};
}
async function act(k,c,{value,reader,writer,gate}){
 const r=simulate(c);
 let cached=null,reply;
 const fetch=async v=>{const o=page(k,DB[0],1.55,DB[1],v);await k.move(o,[RP[0]+.9,.7,RP[1]],420,.6);return o};
 const commit=async()=>{
  await k.hop(writer);
  const ink=page(k,WP[0],1.5,WP[1],2);await k.move(ink,[DB[0],1.55,DB[1]],380,.8);k.remove(value);
  if(gate){gate.note.set(c.a===1?'deletes: 1':'needs v2+','pill');k.hop(gate.arm)}
  const sweep=box(k,WP[0],1,WP[1],1.4,.18,.3,C.dark);await k.move(sweep,[CA[0],.9,CA[1]],320,.5);
  if(cached){await k.move(cached,[4.4,.6,2],300,1);k.remove(cached);cached=null}
  k.remove(sweep);
 };
 const fill=async()=>{await k.move(reply,[CA[0],.8,CA[1]],500,.9);cached=reply};
 if(c.b===2){await commit();reply=await fetch(2);await fill()}
 else if(c.b===1){reply=await fetch(1);await fill();await k.wait(300);await commit()}
 else{
  reply=await fetch(1);await commit();await k.wait(250);
  if(c.a===0){await fill()}
  else{await k.move(reply,[GATE[0]-.7,.8,GATE[1]],500,.6);k.tint(reply.m,C.red);k.shake(reply);await k.shake(gate.arm);await k.move(reply,[-.4,.2,1.6],380,.6)}
 }
 if(r.stale){await k.tint(reply.m,C.red);k.shake(reply)}
 k.tint(reader.children[0].material,r.stale?C.red:C.green);
 await k.wait(400);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
