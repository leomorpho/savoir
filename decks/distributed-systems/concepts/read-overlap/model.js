import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const w=c.a+1,r=c.b+1,overlap=w+r>3,available=w<=2&&r<=2;return {overlap,available,w,r,note:!c.mode&&r===3?'No answer: one copy is down':!c.mode&&w===3?'New value read, next write blocked':overlap?'Read got the new value':'Read got the old value'}}
const spec={controls:[["Write copies", ["one", "two", "three"]], ["Read copies", ["one", "two", "three"]]],sim:simulate,rounds:[{q:s=>`One of three replicas is unavailable after writing ${s.v?'a new price':'a new address'}. Guarantee overlap while reads and writes can still finish.`,ok:(c,r)=>r.overlap&&r.available,why:"Two writes and two reads must share a replica. Requiring all three loses availability when one is down."},{q:s=>`Every write to ${s.v?'item A':'item B'} must finish on just one replica. Set up writes and reads so that a read always sees a confirmed write.`,ok:(c,r)=>r.w===1&&r.overlap,why:"If only one replica stores the write, a guaranteed intersecting read must ask all three. This guarantee does not make concurrent partial writes atomic."}],real:"Quorum intersection concerns confirmed writes, not every possible concurrent history."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Three copies. The write fills them from the left, the read asks from the right: only a shared one can hand over the new value.
// In the first round one copy (the left one) is lost after the write.
const X=[-3,0,3],Z=-2.5,NEUTRAL=C.mute,HOME=[-1.55,2.6];
function draw(k,c){
 const w=c.a+1,r=c.b+1;
 const plate=(x,y,z,col,s=1)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,1.1*s,.24*s,.7*s,.06,o.m,0,0,0);return o};
 const stores=X.map(x=>{const m=k.mat(NEUTRAL);for(let i=0;i<3;i++)k.disc(x,i*.34,Z,.9,.28,NEUTRAL).children[0].material=m;plate(x,1.14,Z,C.grey);return m});
 const strip=(from,to,z,col,name)=>{const x=(X[from]+X[to])/2;k.slab(x,z,X[to]-X[from]+2.3,.75,col,.1);k.label(name,name==='write'?X[from]-1.45:X[to]+1.5,.2,z,'pill')};
 strip(0,w-1,-.9,C.dark,'write');strip(3-r,2,.35,C.blue,'read');
 const reader=k.person(...HOME,NEUTRAL),said=k.label('',2.6,3,Z,'none');
 return {w,r,stores,plate,reader,said};
}
async function act(k,c,{w,r,stores,plate,reader,said}){
 const lost=!c.mode,shared=i=>i<w&&i>=3-r;
 await Promise.all(X.slice(0,w).map(async x=>{const o=plate(x,3.3,Z,C.dark);await k.move(o,[x,1.4,Z],500)}));
 await k.wait(200);
 if(lost){
  k.tint(stores[0],C.down);k.label('down',X[0],2.3,Z,'pill off');await k.wait(400);
  if(w===3){const o=plate(0,3.4,Z+1,C.dark);await k.move(o,[X[0],2,Z],450,.5);o.m.color.set(C.red);await k.move(o,[X[0]+1,1.9,Z+1.4],350,.6);k.label('write blocked',X[0]+2.1,3,Z,'pill bad')}
 }
 const asked=[0,1,2].filter(i=>i>=3-r);let silent=false;
 const got=await Promise.all(asked.map(async i=>{
  const b=k.ball(HOME[0],1.6,HOME[1],C.white,.2);
  await k.move(b,[X[i],1.9,Z],500,1);
  if(lost&&i===0){silent=true;b.m.color.set(C.red);return}
  if(shared(i)){b.m.color.set(C.green);k.tint(stores[i],C.green)}
  k.remove(b);const p=plate(X[i],1.7,Z,i<w?C.dark:C.grey,.7);
  await k.move(p,[HOME[0]+1.1+asked.indexOf(i)*.95,.15,HOME[1]],600,1.6);return p;
 }));
 const fresh=got.some((p,n)=>p&&asked[n]<w);
 if(silent){k.tint(reader.m,C.gold);said.set('no answer','pill gold');await k.shake(reader)}
 else{k.tint(reader.m,fresh?C.green:C.red);got.forEach((p,n)=>k.tint(p.m,fresh?(asked[n]<w?C.green:C.grey):C.red));
  said.set(fresh?'gets new value':'gets old value','pill '+(fresh?'green':'bad'));if(!fresh)await k.shake(reader)}
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const shortBy=(w,r)=>r===3?(w===3?'Writing and reading both needed all three copies. With one copy down, neither could finish.'
   :'The read had to ask all three copies, and one of them is down, so the reader got no answer.')
 :w===3?'The read got the new value, but every write needs all three copies. With one down, the next write cannot finish.'
 :'The write reached '+w+' of 3 copies and the read asked '+r+'. The read can miss every updated copy and return the old value.';
export const miss={
 repair:(s,c)=>shortBy(c.a+1,c.b+1),
 adapt:(s,c)=>{const w=c.a+1,r=c.b+1;
  return w===1?'The write finished on one copy, but the read asked only '+r+' of 3. It can miss that copy and return the old value.'
   :w+r>3?'The read found the new value, but each write waited for '+w+' copies. The question says a write finishes on just one.'
   :'Each write waited for '+w+' copies, not just one. Even so, a read of one copy can still hit the one left behind.'},
};
