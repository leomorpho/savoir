// The two-saves model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const crashes=['none','first','sent'];
// order = what is written first, crash = where the writer dies once, recv = what the warehouse does with a repeat
const setup=c=>({...c,...c.preset});
export function place({order,crash,recv}){
 const saved=order!=='msg'||crash==='none';
 const sent=order==='db'?+(crash!=='first'):order==='msg'?1:crash==='sent'?2:1;
 return {saved,sent,shipped:recv==='skip'?Math.min(1,sent):sent};
}
const all=c=>crashes.map(crash=>place({...setup(c),crash}));
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 safe:{
  make(r){const order=pick(r,['db','msg']),preset={crash:pick(r,['first','sent'])};
   return {...preset,preset,task:'safe',order,recv:'every',show:['order','recv']}},
  q:s=>(s.crash==='first'?'This run crashes after its first step.':'This run crashes just after sending.')+' Set Program and Repeats to meet these goals at any crash point:',
  goals:[
   {t:'every saved order is shipped',ok:c=>all(c).every(o=>!o.saved||o.shipped)},
   {t:'nothing is shipped without a saved order',ok:c=>all(c).every(o=>o.saved||!o.shipped)},
   {t:'no order is shipped twice',ok:c=>all(c).every(o=>o.shipped<2)}],
  solved:(s,c)=>tasks.safe.goals.every(g=>g.ok(c)),
  answer:()=>({order:'outbox',recv:'skip'}),
  why:()=>'Choose <kbd>Outbox</kbd> to save the order and the note to send together. A crash can make the relay send twice. Set <kbd>Repeats</kbd> to <kbd>Skip</kbd> so the warehouse ships only once.',
  real:'Services can send news from an outbox or from the database’s own record of changes. The receiver still has to recognise repeats.'},
 break:{
  make(r){const aim=pick(r,['ghost','silent','twice']),twice=aim==='twice',preset=twice?{aim,order:'outbox'}:{aim,recv:'every'};
   return {task:'break',aim,order:aim==='ghost'?'db':'msg',recv:'every',crash:'none',...preset,preset,show:twice?['crash','recv']:['order','crash']}},
  q:s=>s.aim==='twice'?'The program uses an outbox. Make the warehouse ship one order twice.':
   'The warehouse ships for every message. '+(s.aim==='ghost'?'Make it ship an order that was never saved.':'Save an order that the warehouse never hears about.'),
  solved(s,c){const o=place(setup(c)),aim=s.preset.aim;return aim==='ghost'?!o.saved&&o.shipped>0:aim==='silent'?o.saved&&!o.shipped:o.shipped>1},
  answer:s=>s.aim==='ghost'?{order:'msg',crash:'first'}:s.aim==='silent'?{order:'db',crash:'first'}:{crash:'sent',recv:'every'},
  why:s=>({ghost:'Set <kbd>Program</kbd> to <kbd>Send first</kbd> and <kbd>Crash</kbd> to <kbd>After step 1</kbd>. The message has left, so the warehouse ships even though the program never saved the order.',
   silent:'Set <kbd>Program</kbd> to <kbd>Save first</kbd> and <kbd>Crash</kbd> to <kbd>After step 1</kbd>. The order is safe, but nothing remembers to send the message.',
   twice:'Set <kbd>Crash</kbd> to <kbd>After send</kbd> and <kbd>Repeats</kbd> to <kbd>Ship again</kbd>. The relay crashes before marking the message sent, so it sends again when it restarts.'}[s.aim]),
  real:'A crash between two steps can be hard to hit by chance. Test both sides of a send by stopping the program at each point.'},
};
export const figures={
 gap:{order:'db',crash:'first',recv:'every',show:['order']},
 outbox:{order:'outbox',crash:'sent',recv:'every',show:['recv']},
};
export const button='Place an order';
import {steps,choices,shown,place as put} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('order','Program',{db:'Save first',msg:'Send first',...(s.show.length>1&&{outbox:'Outbox'})}),
 choices('crash','Crash',{none:'None',first:'After step 1',sent:'After send'}),
 choices('recv','Repeats',{every:'Ship again',skip:'Skip'})
],s);
export function timeline(g,c){
 c=setup(c);
 const r=place(c),P=[-3.7,-2.8],W=[3.7,-2.8],DZ=2.2,app=g.rack(...P,C.blue),shop=g.rack(...W,C.purple),relay=c.order==='outbox'?g.rack(0,DZ-.3,C.sky,{w:1.4,n:1}):null,events=[];
 g.link([P[0]+.9,P[1]],[W[0]-.9,W[1]],C.steel,.24);if(relay)g.link([-1.9,DZ-.3],[-.7,DZ-.3],C.steel,.24);
 g.label('Program',P[0],0,-1.3);g.label('Warehouse',W[0],0,-1.3);g.slab(P[0],DZ,3.6,2,C.mist);g.slab(W[0],DZ,3.2,2,C.mist);g.label('Database',P[0],0,3.9);g.label('Parcels',W[0],0,3.9);if(relay)g.label('Relay',0,0,3.4);
 let seen=0,packed=0;
 const wake=()=>[app,relay].forEach(o=>{if(o){o.lamp('ok');o.face.color.set(o.color)}});
 const crash=(who,text)=>events.push(a=>{who.lamp('bad');who.face.color.set(C.red);if(a)g.shake(who);return text});
 const save=()=>events.push(a=>{wake();const d=page(g,P[0],1,P[1]+1,C.green);put(g,d,P[0]-.8,.85,DZ,a);
  if(relay){const n=g.ball(P[0],1,P[1]+1,C.gold,.32);put(g,n,P[0]+.9,.55,DZ,a);return 'One save writes the order and, beside it, a note to send the message.'}
  return seen?'Then the order is saved.':'The order is saved.'});
 const send=()=>events.push(a=>{
  wake();const from=relay?[0,1.3,DZ-.3]:[P[0]+.9,1,P[1]],m=g.ball(...from,C.gold,.32);
  if(a)g.move(m,[W[0]-.9,1,W[1]],600,.6).then(()=>g.remove(m),()=>{});else g.remove(m);
  if(seen++&&c.recv==='skip')return 'The same message comes again. The warehouse knows it and skips it.';
  const box=g.group(W[0],1.2,W[1]+1);g.box(box,.95,.75,.95,.08,g.mat(packed||!r.saved?C.red:C.green),0,.37,0);put(g,box,W[0]-.7+packed++*1.4,.22,DZ,a);
  return packed>1?'The same message comes again. The warehouse ships a second parcel.':relay?'The relay reads the note and sends the message. The warehouse ships.':'The message arrives, and the warehouse ships.';
 });
 if(c.order==='db'){save();if(c.crash==='first')crash(app,'The program dies before it sends. Nothing remembers that a message was due.');else{send();if(c.crash==='sent')crash(app,'The program dies after sending. Both steps were already done.')}}
 else if(c.order==='msg'){send();if(c.crash==='none')save();else crash(app,'The program dies before it saves. The message cannot be taken back.')}
 else{save();if(c.crash==='first')crash(app,'The program dies, but the note is safe in the database.');send();if(c.crash==='sent'){crash(relay,'The relay dies before it can mark the note as sent.');send()}}
 const ok=c.task?tasks[c.task].solved(c,c):r.saved&&r.shipped===1;
 events.push(()=>{
  if(!r.saved)return 'A parcel left for an order that does not exist.';
  if(!r.shipped)return 'The order is saved. The warehouse never gets its message.';
  if(r.shipped>1)return 'One order, two parcels.';
  if(c.task==='safe'&&!ok)return c.order==='db'?'One parcel this time. A crash between saving and sending can lose the message.':
   'One parcel this time. A crash after sending can lead to two.';
  return 'One saved order, one parcel.';
 });
 const first=c.task==='safe'?(c.crash==='first'?'This run crashes after its first step.':'This run crashes just after sending.')+' Check how the program handles it.':
  c.task==='break'?(c.aim==='twice'?'The program uses an outbox. Watch what the warehouse ships.':'The warehouse ships for every message. Watch what gets saved and sent.'):
  c.show.includes('order')?'The program crashes after its first step. The warehouse ships for every message.':
  'The relay crashes after sending but before marking the message sent. Watch what the warehouse ships.';
 return steps(r,ok,first,events,1250);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 safe:(s,c)=>{
  const k=setup(c);
  return k.order==='outbox'&&place(k).shipped>1?'The relay sent the message again after its crash, and the warehouse shipped the repeat too. The order got two parcels.':'';
 },
 break:(s,c)=>{
  const k=setup(c),r=place(k),aim=s.preset.aim;
  if(aim==='twice')return k.crash==='none'?'Nothing crashed, so the relay sent the message once and marked it as sent. Only one parcel left.'
   :k.crash==='first'?'The crash came before anything was sent. The relay then sent the note once, so only one parcel left.'
   :'The relay did send the message twice, but the warehouse knew the repeat and skipped it.';
  if(r.shipped>1)return 'The outbox relay sent twice and one order got two parcels. That is a different failure from the one asked for.';
  if(!r.saved)return 'This lost the order, not the message: a parcel left for an order nobody saved. The order had to be saved.';
  if(!r.shipped)return 'The order was saved and no parcel left. You needed a parcel for an order that was never saved.';
  if(k.crash==='none')return 'Nothing crashed, so the order was saved and its message arrived. One parcel left, as it should.';
  return k.order==='outbox'?'The note was safe in the database, so the relay still sent it after the crash. Nothing went missing.'
   :'The crash came after both the save and the send were done, so nothing was left out.';
 },
};
