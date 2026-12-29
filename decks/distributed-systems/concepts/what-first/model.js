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
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap B, the message or the log');
 if(r.says===undefined)return span('','A and B act');
 const text=r.ok?(r.truth==='A'?'✓ Question before reply':'✓ Neither caused the other'):r.truth==='A'?'✗ Reply before its question':'✗ Order with no cause';
 return span('','Sorted by '+{time:'timestamp',one:'one counter',each:'counters'}[r.order])+span(r.ok?'good':'bad',text);
}
const AX=-1.3,BX=2.5,AZ=-3.3,BZ=.2,LZ=3.8,SLOT=[-.2,2.9];
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={clock:s.clock,message:s.message,order:s.order},locked=k=>!open&&(s.lock||[]).includes(k);
 let id=0,things=[];
 g.slab(1.1,AZ,7,1.2);g.slab(1.1,BZ,7,1.2);
 g.rack(-3.9,AZ,'#8a94a6',{w:1.4,n:1});const rackB=g.rack(-3.9,BZ,C.blue,{w:1.4,n:1});
 const sheet=g.slab(1.35,LZ,6.6,1.5,'#ffffff',.12);
 const line=g.link([AX,AZ+.3],[BX,BZ-.3],'#8fabff',.28);line.position.y=.27;
 const la=g.label('',-3.9,2.25,AZ),lb=g.label('',-3.9,0,BZ+1.45),lm=g.label('',-.4,.2,-1.6),ll=g.label('',-3.8,.2,LZ+.55);
 const ea=g.label('',AX,1.45,AZ),eb=g.label('',BX,1.45,BZ),slots=SLOT.map(x=>g.label('',x,1.3,LZ));
 g.label('Real time →',4.1,.3,AZ,'pill');
 const cls=(k,on)=>'pill '+(locked(k)?'off':'btn'+(on?' blue':''));
 const copy=()=>({...cfg});
 const names=()=>cfg.message?['A asks','B replies']:['A saves','B saves'];
 function paint(){
  la.set('Machine A<i>clock right</i>');
  lb.set('Machine B<i>clock '+cfg.clock+'</i>',cls('clock',cfg.clock!=='right'));
  lm.set('Message<i>'+(cfg.message?'A to B':'none')+'</i>',cls('message',cfg.message));
  line.visible=cfg.message;
  ll.set('Log sorts by<i>'+{time:'timestamp',one:'one counter',each:'counter each'}[cfg.order]+'</i>',cls('order',cfg.order!=='time'));
 }
 function clear(){id++;things.forEach(g.remove);things=[];ea.set('','none');eb.set('','none');slots[0].at(SLOT[0],1.3,LZ);slots[0].set('1st','dim');slots[1].set('2nd','dim');ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 const block=(x,y,z,c)=>{const b=g.group(x,y,z);g.box(b,.95,.6,.85,.12,b.m=g.mat(c),0,.3,0);things.push(b);return b};
 async function run(){
  clear();
  const me=id,c=copy(),r=log(c),n=names(),live=()=>me===id,rest=async ms=>{await g.wait(ms);return live()};
  // true time runs left to right: the marker shows when things really happen
  const now=g.group(-2.6,0,(AZ+BZ)/2);g.box(now,.09,.09,BZ-AZ+1.3,.03,g.mat(C.dark),0,.3,0);things.push(now);
  if(!await go(now,[AX,0,now.position.z],500))return;
  const a=block(AX,2.2,AZ,'#aebfe8');if(!await go(a,[AX,.22,AZ],300))return;
  ea.set(n[0]+'<i>'+show(c.order,r.a)+'</i>','pill');
  if(!await rest(350))return;
  if(c.message){
   const ball=g.ball(AX,.8,AZ,C.white,.24);things.push(ball);
   if(!await go(ball,[BX,.8,BZ],750,1))return;g.remove(ball);
   if(!await go(now,[BX,0,now.position.z],200))return;
  }else if(!await go(now,[BX,0,now.position.z],700))return;
  const b=block(BX,2.2,BZ,'#c9ced8');if(!await go(b,[BX,.22,BZ],300))return;
  eb.set(n[1]+'<i>'+show(c.order,r.b)+'</i>','pill');
  if(!await rest(600))return;
  // the log takes a copy of each, in the order it believes
  const both=r.says==='neither',order=r.says==='B'?[b,a]:[a,b];
  const made=[];
  for(const [i,from] of order.entries()){
   const isA=from===a,x=both?1.35+(i?.62:-.62):SLOT[i],copyOf=block(from.position.x,.25,from.position.z,isA?'#aebfe8':'#c9ced8');made.push(copyOf);
   if(!await go(copyOf,[x,.12,LZ],500,1.4))return;
   if(!both)slots[i].set((i?'2nd: ':'1st: ')+n[isA?0:1],'pill');
   if(!await rest(150))return;
  }
  if(both){slots[1].set('','none');slots[0].at(1.35,1.3,LZ);slots[0].set('side by side','pill')}
  for(const m of made){g.tint(m.m,r.ok?C.green:C.red);if(!r.ok)g.shake(m)}
  if(!await rest(350))return;
  ui.out({...r,order:c.order});onSent(c,r);
 }
 async function go(o,to,ms,arc=0){const me=id;await g.move(o,to,ms,arc);return me===id}
 const tap=(k,x,y,z,w,h,name,next,hop)=>{if(!locked(k))g.button(x,y,z,w,h,name,()=>{cfg[k]=next();clear();paint();onChange(copy());if(hop)g.hop(hop)})};
 const turn=(list,v)=>list[(list.indexOf(v)+1)%list.length];
 tap('clock',-3.9,.4,BZ+.6,2.6,2.6,'Clock of B',()=>turn(['right','behind','ahead'],cfg.clock),rackB);
 tap('message',-.3,.2,-1.6,3,1.7,'Message',()=>!cfg.message);
 tap('order',-3.8,.3,LZ,3,2,'Log',()=>turn(['time','one','each'],cfg.order),sheet);
 set({});
 return {set,run};
}
