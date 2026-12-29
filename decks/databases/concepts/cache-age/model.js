import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,changed=b<2,atFill=b===0?2:1,reply=a===2?atFill:1;
 const old=changed&&reply===1,stale=changed&&a===0;
 return {ok:!stale,text:stale?'Old answer outlives original deadline':a===1?'Original deadline respected':old?'Checked at fill; source changed later':'Reply matches source',stale,old};
}

const spec={"controls": [["Outer clock", ["restart full", "carry age", "revalidate"]], ["Source changes", ["before fill", "after fill", "unchanged"]]], "button": "Run the sequence", "real": "Carry an age or absolute deadline through every cache layer. Expiry bounds reuse, not agreement with the source."};
spec.tasks={fix:{q:s=>`A nearly expired answer is copied to an outer cache. Keep its original deadline without checking the source on every fill; the source changes ${s.v===0?"before":"after"} that fill.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===s.v},why:s=>`Carry the age already spent in the inner cache. Restarting a full clock extends the lifetime.`},break:{q:s=>`Make a still-valid outer copy disagree with a source that changes after the fill.`,ok:(r,c)=>{const s=c;return c.b===1&&c.a===0},why:s=>`The cache clock says only how long to reuse the answer. It does not hold the source still.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// Each copy is a page beside a bar: the time it may still be reused. Page colour is the version it holds.
const OLD='#8a94a6',NEW='#8b5cf6',IN=-2.7,OUT=2.3,Z=.3,SRC=[-.2,-3.4],FULL=2.8,LEFT=.8;
const page=(k,x,y,z,v)=>{const o=box(k,x,y,z,1,1.2,.25,v===2?NEW:OLD);for(let i=0;i<v;i++)k.box(o,.2,.2,.08,.02,k.mat(C.white),(i-(v-1)/2)*.32,0,.15);return o};
// a bar standing on the ground; set(t) sets its height
function timer(k,x,h){
 box(k,x,.04,Z,.5,.08,.5,C.dark);
 const o=k.group(x,0,Z),set=v=>o.scale.y=Math.max(v,.02);k.box(o,.42,1,.42,.05,k.mat(OLD),0,.5,0);set(h);
 return {o,set,to:(v,ms=500)=>{const from=o.scale.y;return k.tween(ms,q=>set(from+(v-from)*q))}};
}
function draw(k,c){
 for(let i=0;i<3;i++)k.disc(SRC[0],i*.3,SRC[1],.95,.25,'#59606c');
 const source=page(k,SRC[0],1.6,SRC[1],1);
 for(const x of [IN,OUT])box(k,x,.08,Z,1.5,.16,1,C.white);
 const inner=page(k,IN,.8,Z,1),innerT=timer(k,IN-1.1,LEFT);
 const outerT=timer(k,OUT+1.1,0);
 // what the outer cache will do with the clock, marked in advance
 const to=c.a===1?LEFT:FULL;box(k,OUT+1.1,to/2,Z-.32,.09,to,.09,C.grey);box(k,OUT+1.1,to,Z-.1,.55,.09,.55,C.grey);
 if(c.a===2)k.link([SRC[0]+.8,SRC[1]+.4],[OUT,Z-.7],'#aebfe8',.18);
 k.label('Source',SRC[0]-2,.8,SRC[1],'');k.label('Inner cache',IN,0,Z+1.4,'');k.label('Outer cache',OUT,0,Z+1.4,'');
 const clock=k.label('time left',IN-1.3,LEFT+.9,Z,'');
 return {source,inner,innerT,outerT,clock};
}
async function act(k,c,{source,inner,innerT,outerT,clock}){
 const r=simulate(c);
 let version=1,current=source;
 const change=async()=>{k.remove(current);current=page(k,SRC[0],1.6,SRC[1],2);version=2;await k.hop(current);await k.wait(250)};
 if(c.b===0)await change();
 if(c.a===2){const ask=k.ball(OUT,1,Z,C.white,.22);await k.move(ask,[SRC[0],1.6,SRC[1]+.5],380,.8);await k.move(ask,[OUT,1,Z],380,.8);k.remove(ask)}
 const held=c.a===2?version:1,copy=page(k,IN,.8,Z+.35,held);
 await k.move(copy,[OUT,.8,Z],600,1.4);
 await outerT.to(c.a===1?LEFT:FULL,400);
 await k.wait(200);
 if(c.b===1)await change();
 // time passes to the original deadline
 clock.set('original deadline','pill');clock.at(0,1.4,Z);
 await Promise.all([innerT.to(0,700),outerT.to(c.a===1?0:outerT.o.scale.y-LEFT,700)]);
 const expire=async(o,x)=>{k.tint(o.m,C.grey);o.children.slice(1).forEach(k.remove);k.tween(300,q=>o.rotation.x=-q*Math.PI/2);await k.move(o,[x,.3,Z],300)};
 await expire(inner,IN);
 if(c.a===1)await expire(copy,OUT);
 else if(r.stale){await k.tint(copy.m,C.red);k.shake(copy);await k.wait(250)}
 else await k.hop(copy);
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
