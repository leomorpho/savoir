import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,crash=b<2,safe=a===1||!crash||a===2&&b===1;
 return {ok:safe,text:!safe?'Confirmed data is gone':a===0?'Nothing lost today; only one copy':'Confirmed data can be rebuilt',safe,crash};
}
const spec={"controls": [["Confirm after", ["cache only", "durable write", "cache then later DB"]], ["Failure point", ["before DB", "after DB", "no failure"]]], "button": "Run the sequence", "real": "Empty the cache as a recovery test. Every acknowledged item needs a durable source from which it can be rebuilt."};
spec.tasks={fix:{q:s=>`Keep a confirmed cart recoverable when the cache disappears ${s.v===0?"before":"after"} the background write.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===s.v},why:s=>`Confirmation must wait for a durable home. A later background write leaves a loss window.`},break:{q:s=>`Expose a loss window: confirm a cart and empty the cache before its durable write.`,ok:(r,c)=>c.a===0?c.b<2:c.a===2&&c.b===0,why:s=>`A fast cache acknowledgement is not a durability promise. Recovery cannot invent the only lost copy.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// The flag is the "saved" promise. It waits beside whatever must finish before the customer hears it.
const CART='#8b5cf6',HELD='#8a94a6',ME=[-3.6,1.9],CA=[-.2,.4],DB=[2.9,-2.7];
const flag=(k,x,z)=>{const o=k.group(x,0,z);k.box(o,.1,1.3,.1,.03,k.mat(HELD),0,.65,0);k.box(o,.8,.5,.1,.04,k.mat(C.green),.4,1.15,0);return o};
const cart=(k,x,y,z)=>{const o=box(k,x,y,z,.8,.55,.7,CART);for(const d of [-.22,.22])k.box(o,.18,.18,.18,.08,k.mat(C.dark),d,-.34,.3);return o};
function draw(k,c){
 const me=k.person(ME[0],ME[1],C.white);
 box(k,CA[0],.12,CA[1],2.2,.24,1.5,'#aebfe8');
 for(let i=0;i<3;i++)k.disc(DB[0],i*.3,DB[1],1,.25,HELD);
 if(c.a)k.link([CA[0]+.6,CA[1]-.6],[DB[0]-.6,DB[1]+.6],c.a===1?'#8a94a6':'#d3d8e0',.18);
 const item=cart(k,ME[0]+.9,.55,ME[1]);
 const tick=c.a===1?flag(k,DB[0]-1.6,DB[1]):flag(k,CA[0]-1.5,CA[1]);
 // the broom waits where the cache is wiped: before the copy reaches the disk, or after
 const broom=c.b<2?box(k,CA[0]+2,.35,c.b?CA[1]-.5:CA[1]+.2,.3,.6,1.6,HELD):null;
 k.label('customer',ME[0],0,ME[1]+1,'');k.label('Cache',CA[0],0,CA[1]+1.5,'');k.label('Disk',DB[0]+1.6,.6,DB[1],'');
 if(broom)k.label('wipe',CA[0]+2,0,CA[1]+1.3,'');
 return {me,item,tick,broom};
}
async function act(k,c,{me,item,tick,broom}){
 const r=simulate(c);
 let held=null,saved=null;
 const toCache=async()=>{held=cart(k,item.position.x,item.position.y,item.position.z);await k.move(held,[CA[0],.65,CA[1]],450,.8)};
 const toDisk=async from=>{saved=cart(k,...from);await k.move(saved,[DB[0],1.25,DB[1]],550,.8)};
 const confirm=async()=>{await k.move(tick,[ME[0]-.9,0,ME[1]],400,1.2)};
 if(c.a===1){await toDisk([ME[0]+.9,.55,ME[1]]);await toCache();k.remove(item);await confirm()}
 else{await toCache();k.remove(item);await confirm();if(c.a===2&&c.b>0){await k.wait(200);await toDisk([CA[0],.65,CA[1]])}}
 await k.wait(250);
 if(r.crash){
  await k.move(broom,[CA[0]+1.2,.35,CA[1]],200);
  k.move(held,[CA[0]-1,-1,CA[1]+2],400,.8);await k.move(broom,[CA[0]-1.1,.35,CA[1]],400);
  k.remove(held);k.remove(broom);await k.wait(200);
  if(r.safe){const back=cart(k,DB[0],1.25,DB[1]);await k.move(back,[CA[0],.65,CA[1]],550,.8)}
 }
 if(r.safe)k.tint(me.m,C.green);
 else{k.tint(me.m,C.red);k.shake(me);const gone=box(k,CA[0],.3,CA[1],1,.08,.9,C.red);await k.shake(gone)}
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
