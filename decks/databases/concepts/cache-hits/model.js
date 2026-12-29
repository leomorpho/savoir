import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,db=10-[8,9,10][a]+(b>0?1:4);
 return {ok:b===1,text:db+' database reads; '+(b===2?'new page hidden':b===1?'missing note expires':'repeated misses'),db,hidden:b===2};
}
const spec={"controls": [["Cache real reads", ["8 of 10", "9 of 10", "all 10"]], ["Missing names", ["do not store", "short negative", "never expire"]]], "button": "Run the sequence", "real": "Track misses separately. Cache repeated absence briefly, and invalidate it when the missing object is created."};
spec.tasks={fix:{q:s=>`Reduce database work for repeated missing names, while allowing a newly created page to become visible. Keep the real-read hit count at ${[8,9][s.v]}.`,ok:(r,c)=>{const s=c;return c.b===1&&c.a===s.v},why:s=>`A short negative entry absorbs repeats and then expires. A permanent one hides future data.`},break:{q:s=>`Keep ${s.v===0?"nine":"all ten"} of ten real reads in cache, but leave every repeated missing-name request reaching the database.`,ok:(r,c)=>{const s=c;return c.a===s.v+1&&c.b===0},why:s=>`Better hits for existing records do not help a missing name when its absence is never stored.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// Ten real requests each have their own slot in the cache, filled or not. All four missing ones share one name and one slot.
const RX=i=>-4.45+i*.62,MX=i=>1.9+i*.72,NX=3,FRONT=2.2,CZ=-.2,DB=[-1.6,-3.6],HELD='#8a94a6';
const pocket=(k,x,w=.5)=>{box(k,x,.06,CZ,w,.12,.9,'#59606c')};
const page=(k,x,col=C.white,w=.4)=>box(k,x,.5,CZ,w,.75,.14,col);
function draw(k,c){
 const hits=[8,9,10][c.a],pages=[],cubes=[],balls=[];
 for(let i=0;i<10;i++){pocket(k,RX(i));pages.push(i<hits?page(k,RX(i),HELD):null);balls.push(k.ball(RX(i),.25,FRONT,C.white,.24))}
 for(let i=0;i<4;i++)cubes.push(box(k,MX(i),.25,FRONT,.46,.46,.46,C.white));
 // the slot for the missing name: none, one that runs out, one that stays
 let timer=null;
 if(c.b){pocket(k,NX,.8);timer=box(k,NX+.8,c.b===1?.25:.7,CZ,.16,c.b===1?.5:1.4,.16,HELD)}
 const db=k.group(DB[0],0,DB[1]);for(let i=0;i<3;i++)db.add(k.disc(0,i*.3,0,1,.25,HELD));
 k.label('Cache',-4.3,1.5,CZ,'');k.label('Database',DB[0]-2,.8,DB[1],'');k.label('database reads',1.4,0,DB[1]+1.1,'');
 k.label('real',-4.3,0,FRONT+1,'');k.label('one missing name',3,0,FRONT+1,'');
 return {pages,balls,cubes,timer};
}
async function act(k,c,{pages,balls,cubes,timer}){
 const r=simulate(c);
 let reads=0;
 const count=()=>{const n=reads++;box(k,.4+(n%3)*.62,.2+Math.floor(n/3)*.46,DB[1],.52,.4,.8,C.gold)};
 const read=async(o,x)=>{                        // a miss: through the cache to the database and back
  await k.move(o,[x,.4,CZ+.6],140);await k.move(o,[DB[0],1.3,DB[1]],330,.8);count();
 };
 const bounce=async(o,x,home=x)=>{await k.move(o,[x,.4,CZ+.55],180,.5);await k.move(o,[home,.25,FRONT],180,.5)};
 await Promise.all(balls.map(async(o,i)=>{
  await k.wait(i*60);
  if(pages[i]){await bounce(o,RX(i));k.tint(o.m,C.green)}
  else{await read(o,RX(i));await k.move(o,[RX(i),.25,FRONT],330,.8);k.tint(o.m,C.green)}
 }));
 let note=null;
 for(const [i,o] of cubes.entries()){
  if(note){await bounce(o,NX,MX(i));k.tint(o.m,C.green);continue}
  await read(o,NX);
  if(c.b){note=page(k,NX,C.white,.6);note.position.set(DB[0],1.3,DB[1]);await k.move(note,[NX,.5,CZ],300,.6)}
  await k.move(o,[MX(i),.25,FRONT],260,.8);k.tint(o.m,c.b?C.green:C.gold);
 }
 // now somebody creates the missing page
 const made=page(k,DB[0],'#8b5cf6',.7);made.position.set(DB[0],3,DB[1]);await k.move(made,[DB[0],1.35,DB[1]],350);
 k.label('new page',DB[0],2.6,DB[1],'pill');
 if(c.b===1){k.tween(400,q=>timer.scale.y=1-q*.98);await k.wait(400);k.remove(timer);await k.move(note,[NX,-1,CZ],300);k.remove(note)}
 if(c.b===2){k.tint(note.m,C.red);k.shake(note);cubes.forEach(o=>{k.tint(o.m,C.red);k.hop(o)})}
 await k.wait(450);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
