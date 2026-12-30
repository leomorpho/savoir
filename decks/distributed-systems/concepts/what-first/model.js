// Two machines, two events, one log that has to order them. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,toggle,place} from '../../../../cards/steps.js';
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
const scene=c=>c.message?'A asks a question and B replies.':'A and B save changes without a message.';
const clockFact=c=>'The clock of B '+CLOCK[c.clock]+'.';
// The two clock puzzles use timestamps. The other puzzle fixes the clocks.
function round(c){
 if(c.task==='flip'||c.task==='luck')return {...c,order:'time',message:true};
 if(c.task==='fake')return {...c,clock:'right'};
 return c;
}
export const tasks={
 fix:{
  make:r=>({task:'fix',clock:pick(r,Object.keys(CLOCK)),message:pick(r,[true,false]),order:'time',show:['order']}),
  q:s=>scene(s)+' '+clockFact(s)+' Set up the log so that:',
  goals:[
   {t:'causes come before effects, however wrong the clocks are',ok:c=>c.order!=='time'},
   {t:'the question comes first, or unrelated saves sit side by side',ok:c=>log(c).ok},
   {t:'the log uses as few counters as these events need',ok:c=>c.order===needed(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({order:needed(s)}),
  why:s=>s.message
   ?'<kbd>One counter</kbd> is enough here. B counts on from the number A sent, so the reply gets a higher number even if the clocks disagree.'
   :'With no message, neither save could have caused the other. <kbd>One counter</kbd> still puts one first. <kbd>Per machine</kbd> keeps both counts, so the log can tell the saves are unrelated.',
  real:'Databases and logs that copy data between machines use counters for this. A number per machine can spot two changes made without knowledge of each other, at the price of carrying more numbers.'},
 break:{
  make(r){return pick(r,[
   {task:'flip',clock:'right',message:true,order:'time',show:['clock']},
   {task:'luck',clock:'right',message:true,order:'time',show:['clock']},
   {task:'fake',clock:'right',message:true,order:'each',show:['message','order']}])},
  q:s=>({flip:'A asks and B replies. The log sorts by Timestamp. Make it list the reply before the question.',
   luck:'A asks and B replies. The log sorts by Timestamp. Set B’s clock wrong and still get the question listed first.',
   fake:'The clocks agree. Make the log put one event first even though the events are unrelated.'})[s.task],
  solved:(s,c)=>{const l=log(round(c));return s.task==='flip'?l.says==='B':s.task==='luck'?c.clock!=='right'&&l.ok:!c.message&&l.says!=='neither'},
  answer:s=>({flip:{clock:'behind'},luck:{clock:'ahead'},fake:{message:false,order:'one'}})[s.task],
  why:s=>({flip:'B replied after it got the question, but its clock runs behind, so it stamped an earlier time. Sorting by timestamp puts the effect before its cause.',
   luck:'A clock that runs ahead stamps the reply even later, so the order comes out right by accident. A correct looking log does not show that the clocks are right.',
   fake:'Without a message there is no cause either way. <kbd>Timestamp</kbd> and <kbd>One counter</kbd> both list one event first here, even though that order tells us nothing about cause.'})[s.task],
  real:'A log merged from many machines by timestamp can show a reply before its request. Follow the request identifiers and messages, not the times alone.'},
};
export const figures={
 stamp:{clock:'behind',message:true,order:'time',show:['order']},
 apart:{clock:'right',message:false,order:'each',show:['message']},
};
export const button='Write the log';
export const settings=s=>shown([
 choices('clock','Clock of <b class="b">B</b>',{right:'Right',behind:'Behind',ahead:'Ahead'}),
 toggle('message','Message','None','A to B'),
 choices('order','Sort the log by',{time:'Timestamp',one:'One counter',each:'Per machine'})
],s);
export function timeline(g,c){
 c=round(c);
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
  return both?'Each machine has a count the other has not seen.':c.order==='each'?'B’s counts include the event from A.':'The smaller '+(c.order==='time'?'time':'number')+' is listed first.';
 });
 events.push(()=>{
  if(!r.ok)return c.message?'The reply is listed first because B’s clock runs behind.':'The log puts one event first, even though neither caused the other.';
  if(!c.message)return 'The log puts the saves side by side. Neither caused the other.';
  if(c.task==='fake')return 'The question comes before the reply. These events are related by a message.';
  if(c.order==='time')return 'The question is listed first. '+(c.task==='fix'?'That order still depends on the clocks.':c.clock==='right'?'B’s clock is right.':'B’s fast clock happens to give the right order.');
  if(c.task==='fix'&&c.order==='each')return 'The question comes first. One counter would do here.';
  return 'The question is listed before its reply.';
 });
 const first=c.task==='fake'?'The clocks agree. Can the log put one event first with no message?'
  :c.show.includes('message')?'The log uses a counter per machine. What changes if A sends B a message?'
  :c.show.includes('clock')?scene(c)+' The log sorts by Timestamp.':scene(c)+' '+clockFact(c);
 const ok=c.task==='fix'?tasks.fix.solved(c,c):c.task?c.task==='luck'&&tasks.break.solved(c,c):r.ok;
 return steps(r,ok,first,events,1000);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 break:(s,c)=>{
  const k=round(c);
  if(s.task==='flip')return k.clock==='right'?'With a right clock the reply gets a later time than the question, so sorting by time keeps the true order.'
   :'A fast clock stamps the reply even later, so the question is still listed first. The reply needs an earlier time.';
  if(s.task==='luck')return k.clock==='right'?'The clock of B is right, so the good order is no accident. The question asks for a wrong clock that still looks fine.':'';
  if(k.message)return 'The message links the two events, so A really did come first. The question asks about events that are unrelated.';
  return 'This log kept a count for each machine, saw that neither save knew of the other, and put neither one first.';
 },
};
