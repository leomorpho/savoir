import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick} from '../../../../cards/parts.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,lost=a===0&&b!==1;
 return {ok:!lost,text:lost?'Both saved; one increment vanished':'Both increments survive',lost,final:lost?11:12};
}
const spec={"controls": [["Save rule", ["replace value", "atomic add", "version and retry"]], ["Read timing", ["both read first", "second reads later", "both edit long"]]], "button": "Run", "real": "Treat a failed version check as a request to reread and recompute, rather than retrying the same stale replacement."};
spec.tasks={fix:{q:s=>`Both requests read ten before either saves. Preserve both increments ${s.v===0?"without an application reread":"while detecting stale application work before replacing the value"}.`,ok:(r,c)=>{const s=c;return c.b!==1&&c.a===s.v+1},why:s=>`An atomic add uses the stored value. A version check refuses stale work and recomputes it after rereading.`},break:{q:s=>`Lose one increment even though both saves succeed. Have ${s.v===0?"both readers start together":"both editors work for a long time"}.`,ok:(r,c)=>{const s=c;return c.a===0&&(s.v===0?c.b!==1:c.b===2)},why:s=>`Both programs compute eleven. Replacing the row twice stores eleven twice; it never combines the increments.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
// ---scene
// The stored counter is a base of ten with one block per added increment; each block has its adder's colour.
const WHO=[C.purple,C.cyan],OLD=C.mute,SX=[-3.2,3.2],SZ=-2.2,PZ=.4,CZ=2,TOP=i=>1.25+i*.55;
const block=(k,x,y,z,col)=>brick(k,x,y,z,1.3,.46,.9,col);
const dots=(k,x,y,z,n)=>[0,1,2].slice(0,n).map(i=>brick(k,x+i*.3,y,z,.2,.2,.2,C.dark));
// a copy taken away: the base, the increments it already had, and in the version rule the version it was read at
function copy(k,x,y,z,n,cols,stamp){
 const o=k.group(x,y,z),add=(dx,dy,w,h,col)=>k.box(o,w,h,.8,.05,k.mat(col),dx,dy,0);
 add(0,0,1.2,.6,OLD);cols.forEach((col,i)=>add(0,.56+i*.5,1.2,.42,col));
 if(stamp)for(let i=0;i<n;i++)k.box(o,.17,.17,.1,.03,k.mat(C.white),-.3+i*.3,0,.43);
 o.put=(col)=>{add(0,.56+cols.length*.5,1.2,.42,col);cols=[...cols,col]};
 return o;
}
function draw(k,c){
 brick(k,0,.5,SZ,2,1,1.4,OLD);
 const people=[0,1].map(i=>k.person(SX[i],PZ,i&&c.b===1?C.white:WHO[i]));
 k.label('Ann',SX[0],2.3,PZ,'');k.label('Ben',SX[1],2.3,PZ,'');
 const count=k.label('stored 10',0,0,SZ+1.5,'pill');
 // how long each one works on the copy
 const bars=SX.map(x=>{const w=c.b===2?2.6:.9;return brick(k,x,.08,CZ+1.1,w,.14,.25,C.dark)});
 const own=c.a===1?SX.map((x,i)=>block(k,x,.25,CZ,WHO[i])):[];
 let ver=[];
 if(c.a===2){brick(k,-2,.35,SZ,1.2,.7,.5,C.white);ver=dots(k,-2.3,.45,SZ+.3,1);k.label('version',-2,0,SZ+1,'')}
 return {people,count,bars,own,ver};
}
async function act(k,c,{people,count,bars,own,ver}){
 const r=simulate(c),stored=[],cols=[];
 let version=1,n=0;
 const show=()=>count.set('stored '+(10+stored.length),'pill');
 const work=i=>{const b=bars[i],ms=c.b===2?900:350;return k.tween(ms,q=>b.scale.x=1-q*.98).then(()=>k.remove(b))};
 const read=async i=>{
  const o=copy(k,0,.8,SZ,version,[...cols],c.a===2);o.had=cols.length;o.version=version;
  await k.move(o,[SX[i],.35,CZ],420,1);return o;
 };
 const bump=()=>{if(c.a===2){ver.push(...dots(k,-2.3+version*.3,.45,SZ+.3,1));version++}};
 const add=async(i,b)=>{                        // atomic add: onto whatever is stored now
  await k.move(b,[0,TOP(stored.length),SZ],500,1.2);stored.push(b);cols.push(WHO[i]);show();
 };
 const save=async(i,o)=>{
  await k.move(o,[0,.55+0,SZ+1.25],420,1);
  if(c.a===2&&o.version!==version){             // stale: refused, read again
   k.shake(o);await k.wait(380);k.remove(o);
   const again=await read(i);again.put(WHO[i]);await k.wait(150);return save(i,again);
  }
  // the whole copy replaces what is stored; blocks it never saw fall off
  const lost=stored.splice(o.had);cols.length=o.had;
  lost.forEach(b=>{k.tint(b.m,C.red);k.move(b,[-2,.25,SZ+1.6],520,1.3)});
  if(lost.length)await k.wait(500);
  k.remove(o);
  stored.push(block(k,0,TOP(stored.length),SZ,WHO[i]));cols.push(WHO[i]);show();bump();
 };
 const copies=[];
 const start=async i=>{
  if(i&&c.b===1)k.tint(people[1].m,WHO[1]);
  if(c.a===1){await work(i);return}
  copies[i]=await read(i);await work(i);copies[i].put(WHO[i]);
 };
 const finish=i=>c.a===1?add(i,own[i]):save(i,copies[i]);
 if(c.b===1){await start(0);await finish(0);await start(1);await finish(1)}
 else{await Promise.all([start(0),start(1)]);await finish(0);await k.wait(150);await finish(1)}
 k.tint(people[0].m,r.lost?C.red:C.green);k.tint(people[1].m,r.lost?WHO[1]:C.green);
 await k.wait(400);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.a===0)return c.b===1?'Both survived only because the second request read after the first had saved. When both read ten first, replacing the value loses one.'
   :'Both requests read ten and each replaced it with eleven. Both saves succeeded, but one increment vanished.';
  if(c.b===1)return (c.a===s.v+1?'Your save rule fits, but the':'Both survived, but the')+' second request read after the first had saved. The case is two requests that both read ten first.';
  return s.v===0?'Both increments survive, but the version check refused the second save and made it read again. The task allows no reread.'
   :'The atomic add kept both increments, but nothing noticed that a request had worked from an old value. The task asks to detect that.';},
 break:(s,c)=>{
  if(c.a===1)return 'Each save added one to whatever was stored at that moment, so the counter reached twelve. Nothing was lost.';
  if(c.a===2)return c.b===1?'The second request read after the first had saved, so it saved twelve. No increment was lost.'
   :'The version check refused the second save because its copy was old. That request read again, and the counter reached twelve.';
  return c.b===1?'The second request read eleven, after the first had saved, and saved twelve. Both increments are in the counter.'
   :'One increment was lost, but the requests were quick. The task is to show it with two editors who work for a long time.';},
};
