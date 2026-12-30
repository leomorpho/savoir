// Two machines, two events, one log that has to order them. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
const OFF={right:0,behind:-3,ahead:3};
// clock = B's clock, message = does A's event send B a message, order = what the log sorts by: time | one counter | counter per machine
export function log({clock,message,order}){
 const a=order==='time'?[2]:order==='one'?[2]:[2,0];
 const b=order==='time'?[4+OFF[clock]]:order==='one'?[message?3:1]:message?[2,1]:[0,1];
 const under=(x,y)=>x.every((v,i)=>v<=y[i]);
 const says=under(a,b)?'A':under(b,a)?'B':'neither';
 const truth=message?'A':'neither';   // only a message makes A a cause of B
 return {a,b,says,truth,ok:says===truth};
}
const show=(order,v)=>order==='time'?'10:0'+v[0]:order==='one'?'number '+v[0]:'A '+v[0]+', B '+v[1];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const needed=c=>c.message?'one':'each';
const CLOCK={right:'is right',behind:'runs behind',ahead:'runs ahead'};
export const tasks={
 fix:{
  make:r=>({lock:['clock','message'],clock:pick(r,['right','behind','ahead']),message:pick(r,[true,false]),order:'time'}),
  q:s=>(s.message?'A asks a question and B replies.':'A and B each save a change, with no message between them.')+' The clock of B '+CLOCK[s.clock]+'. Set up the log so that:',
  goals:[
   {t:'causes come before effects, however wrong the clocks are',ok:c=>c.order!=='time'},
   {t:'these two events are shown truthfully',ok:c=>log(c).ok},
   {t:'messages carry no more numbers than that takes',ok:c=>c.order===needed(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({order:needed(s)}),
  why:s=>s.message
   ?'The reply follows the question by a message, and a receiver counts on from the number it got. So one number is enough to keep cause before effect, and timestamps cannot promise that.'
   :'With no message, neither save could have caused the other. One number still puts one first. Only a number per machine shows that neither had heard of the other.',
  real:'Databases and logs that copy data between machines use counters for this. A number per machine can spot two changes made without knowledge of each other, at the price of carrying more numbers.'},
 break:{
  make(r){return pick(r,[
   {want:'flip',lock:['message'],clock:'right',message:true,order:'time'},
   {want:'luck',lock:['message','order'],clock:'right',message:true,order:'time'},
   {want:'fake',lock:[],clock:pick(r,['right','behind','ahead']),message:true,order:'each'}])},
  q:s=>({flip:'Make the log list the reply above its question.',
   luck:'Give B a wrong clock, and still get the question listed before the reply by timestamps.',
   fake:'Make the log put one event first, although neither could have affected the other.'})[s.want],
  solved:(s,c)=>{const l=log(c);return s.want==='flip'?l.says==='B'&&c.message:s.want==='luck'?c.clock!=='right'&&c.order==='time'&&l.ok:!c.message&&l.says!=='neither'},
  answer:s=>({flip:{clock:'behind',order:'time'},luck:{clock:'ahead'},fake:{message:false,order:'one'}})[s.want],
  why:s=>({flip:'B replied after it got the question, but its clock runs behind, so it stamped an earlier time. Sorting by timestamp puts the effect before its cause.',
   luck:'A clock that runs ahead stamps the reply even later, so the order comes out right by accident. A correct looking log does not show that the clocks are right.',
   fake:'Without a message there is no cause either way, yet timestamps and a single counter always name a first one. A smaller number does not show that one caused the other.'})[s.want],
  real:'A log merged from many machines by timestamp can show a reply before its request. Follow the request identifiers and messages, not the times alone.'},
};
export const figures={
 stamp:{clock:'behind',message:true,order:'time'},
 apart:{clock:'right',message:false,order:'one'},
};
export const button='Write the log';
import {steps,choices,editable,toggle,place} from '../../../../cards/steps.js';
export const settings=(s,o)=>editable([
 choices('clock','Clock of <b class="b">B</b>',{right:'Right',behind:'Behind',ahead:'Ahead'}),
 toggle('message','Message','None','A to B'),
 choices('order','Sort the log by',{time:'Timestamp',one:'One counter',each:'Counter per machine'})
],s.lock||[],o);
export function timeline(g,c){
 const r=log(c),AX=-1.5,BX=2.6,AZ=-3.2,BZ=.1,LZ=4,names=c.message?['A asks','B replies']:['A saves','B saves'];
 for(const [i,z] of [AZ,BZ].entries()){g.slab(.7,z,8,1.1,i?C.lilac:C.pale);g.label('AB'[i],-4.3,0,z,i?'id b':'id a')}
 g.slab(.7,LZ,8,1.4,C.mist);g.label('Log',-4.3,0,LZ);
 g.label('Real time →',3.4,0,-5.7);
 const event=(x,z,i)=>g.disc(x,.22,z,.42,.36,i?C.purple:C.blue);
 const act=(i,x,z,lz,animate)=>{
  const o=event(x,z,i);if(animate)g.hop(o);
  g.label(names[i]+'<i>'+show(c.order,i?r.b:r.a)+'</i>',x,0,lz);
 };
 const events=[a=>{act(0,AX,AZ,-5.7,a);return '<b class="a">A</b> '+(c.message?'asks a question':'saves a change')+' and notes '+show(c.order,r.a)+'.'}];
 if(c.message)events.push(a=>{
  g.link([AX,AZ],[BX,BZ],C.steel,.16);
  const ball=g.ball(a?AX:BX,.6,a?AZ:BZ,C.white,.2);if(a)g.move(ball,[BX,.6,BZ],600,.6);
  return 'The question reaches <b class="b">B</b>.'+(c.order==='time'?'':' It carries the count of <b class="a">A</b>.');
 });
 events.push(a=>{act(1,BX,BZ,1.6,a);return '<b class="b">B</b> '+(c.message?'replies':'saves a change')+' and notes '+show(c.order,r.b)+'.'});
 events.push(a=>{
  const both=r.says==='neither',order=r.says==='B'?[1,0]:[0,1];
  order.forEach((i,k)=>{
   const x=both?.7+(k?.6:-.6):k?2.6:-1.2,o=event(i?BX:AX,i?BZ:AZ,i);
   place(g,o,x,.22,LZ,a);
   if(!both)g.label((k?'2nd: ':'1st: ')+names[i],x,0,5.7);
  });
  if(both)g.label('Side by side',.7,0,5.7);
  return both?'Neither set of counts includes the other.':'The smaller '+(c.order==='time'?'time':'number')+' is listed first.';
 });
 events.push(()=>r.ok?r.truth==='A'?'The question is listed before its reply.'+(c.order==='time'?' Here the timestamps happen to agree.':''):'The log shows the truth: neither caused the other.'
  :r.truth==='A'?'The reply is listed before its question. The clock of <b class="b">B</b> runs behind.':'The log puts one first, although neither could have caused the other.');
 return steps(r,r.ok,'Two machines, one event each. Which will the log list first?',events,1000);
}
