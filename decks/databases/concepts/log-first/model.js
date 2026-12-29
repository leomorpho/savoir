import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,logged=a>0,table=a===2||b===1,recovered=table||logged&&b!==2;
 return {ok:recovered,text:recovered?'Confirmed change restored':'Confirmed change lost',recovered,table};
}
const spec={"controls": [["Before confirmation", ["memory only", "flush log", "flush log and table"]], ["After confirmation", ["crash", "checkpoint then crash", "delete log then crash"]]], "button": "Run the sequence", "real": "Retain log records until a durable checkpoint contains their changes. Recovery needs one durable source."};
spec.tasks={fix:{q:s=>`Recover a confirmed change while leaving the table page unwritten at confirmation. ${s.v===0?"Crash immediately":"Checkpoint before the crash"}.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===s.v},why:s=>`A durable log can reconstruct an unwritten table page. A checkpoint moves the recovery work into the table file.`},break:{q:s=>`Lose a confirmed change by ${s.v===0?"confirming from memory and crashing":"flushing the log, then deleting it before a checkpoint and crashing"}.`,ok:(r,c)=>{const s=c;return s.v===0?c.a===0&&c.b===0:c.a===1&&c.b===2},why:s=>`Until a durable table page contains the change, its log record is the recovery source.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// Everything in front of the power line is lost when the lights go out; the log and the table behind it stay.
const NEW='#8b5cf6',HELD='#8a94a6',MEM=[0,1.8],LOG=[-2.8,-3],TAB=[2.8,-3],ME=[-3.8,2];
function draw(k,c){
 const memory=box(k,MEM[0],.1,MEM[1],2.2,.2,1.5,C.white);
 box(k,0,.08,-.9,9.6,.16,.18,C.dark);
 box(k,LOG[0],.1,LOG[1],2.4,.2,1,HELD);
 box(k,TAB[0],.1,TAB[1],2.2,.2,1.7,HELD);
 for(const d of [-.55,.55])box(k,TAB[0]+d,.23,TAB[1],.08,.06,1.6,C.white);
 const change=box(k,MEM[0],.55,MEM[1],.8,.6,.8,NEW);
 if(c.a)k.link([MEM[0]-.6,MEM[1]-.8],[LOG[0]+.3,LOG[1]+.6],'#aebfe8',.2);
 if(c.a===2)k.link([MEM[0]+.6,MEM[1]-.8],[TAB[0]-.3,TAB[1]+.9],'#aebfe8',.2);
 const bin=c.b===2?box(k,LOG[0]-1.6,.35,LOG[1]+.8,.6,.7,.6,C.dark):null;
 const me=k.person(ME[0],ME[1],C.white);
 k.label('Memory',MEM[0]+2,.2,MEM[1],'');k.label('Log on disk',LOG[0],1.6,LOG[1],'');k.label('Table on disk',TAB[0],1.6,TAB[1],'');k.label('power cut line',3.5,0,-.3,'');
 if(c.b===2)k.label('log deleted',LOG[0],0,LOG[1]+1.2,'');
 if(c.b===1){box(k,TAB[0]+1.5,.7,TAB[1],.1,1.4,.1,HELD);box(k,TAB[0]+1.85,1.2,TAB[1],.6,.4,.1,HELD)}
 return {memory,change,me,bin};
}
async function act(k,c,{memory,change,me}){
 const r=simulate(c),at=p=>[p[0],.55,p[1]];
 const copy=(from,y=.55)=>box(k,from[0],y,from[1],.8,.6,.8,NEW);
 let log=null,table=null;
 const send=async(from,to)=>{const o=copy(from);await k.move(o,at(to),450,.9);return o};
 if(c.a)log=await send(MEM,LOG);
 if(c.a===2)table=await send(MEM,TAB);
 const tick=box(k,MEM[0],1.3,MEM[1],.35,.35,.35,C.green);await k.move(tick,[ME[0],2.2,ME[1]],400,.8);
 await k.wait(150);
 if(c.b===1&&!table)table=await send(MEM,TAB);
 if(c.b===2&&log){await k.move(log,[LOG[0]-1.6,.7,LOG[1]+.8],350,.8);k.remove(log);log=null}
 // lights out
 k.tint(memory.m,C.dark);await k.move(change,[MEM[0],-1,MEM[1]],350);k.remove(change);await k.wait(350);
 k.tint(memory.m,C.white);
 if(!table&&log){const o=copy(LOG);await k.move(o,at(TAB),550,1.2);table=o}
 if(r.recovered){k.tint(table.m,C.green);k.tint(me.m,C.green);await k.hop(table)}
 else{const gap=box(k,TAB[0],.26,TAB[1],.9,.1,.9,C.red);k.tint(me.m,C.red);k.shake(me);await k.shake(gap)}
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
