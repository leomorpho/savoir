// The two-saves model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const orders=['db','msg','outbox'],crashes=['none','first','sent'],recvs=['every','skip'];
// order = what is written first, crash = where the writer dies once, recv = what the warehouse does with a repeat
export function place({order,crash,recv}){
 const saved=order!=='msg'||crash==='none';
 const sent=order==='db'?+(crash!=='first'):order==='msg'?1:crash==='sent'?2:1;
 return {saved,sent,shipped:recv==='skip'?Math.min(1,sent):sent};
}
const all=c=>crashes.map(crash=>place({...c,crash}));
const pick=(r,a)=>a[Math.floor(r()*a.length)],next=(a,v)=>a[(a.indexOf(v)+1)%a.length];
export const tasks={
 safe:{
  make(r){const lock=pick(r,['','order','recv']);
   return {lock,order:lock==='order'?'outbox':pick(r,['db','msg']),recv:lock==='recv'?'skip':'every',crash:pick(r,crashes)}},
  q:s=>(s.lock==='order'?'The program already uses an outbox. ':s.lock==='recv'?'The warehouse already skips repeats. ':'')+'Whenever the crash comes, make sure that:',
  goals:[
   {t:'every saved order is shipped',ok:c=>all(c).every(o=>!o.saved||o.shipped)},
   {t:'nothing is shipped without a saved order',ok:c=>all(c).every(o=>o.saved||!o.shipped)},
   {t:'no order is shipped twice',ok:c=>all(c).every(o=>o.shipped<2)}],
  solved:(s,c)=>tasks.safe.goals.every(g=>g.ok(c)),
  answer:s=>({order:'outbox',recv:'skip',crash:s.crash}),
  why:()=>'The outbox saves the order and the wish to send in one step, so neither exists without the other. A crash can make the message go twice, so the warehouse must skip repeats.',
  real:'Services that change a database and announce it use an outbox, or read the database’s own change log. Either way the reader of the messages still has to cope with repeats.'},
 break:{
  make(r){const [aim,lock]=pick(r,[['ghost',''],['silent',''],['silent','recv'],['twice','order'],['twice','']]);
   return {aim,lock,order:lock==='order'?'outbox':aim==='ghost'?'db':aim==='silent'?pick(r,['msg','outbox']):pick(r,['db','msg']),recv:lock==='recv'?'skip':aim==='twice'?pick(r,recvs):'every',crash:'none'}},
  q:s=>(s.lock==='order'?'The program uses an outbox. ':s.lock==='recv'?'The warehouse skips repeats. ':'')
   +{ghost:'Make the warehouse ship an order that was never saved.',silent:'Save an order that the warehouse never hears about.',twice:'Make the warehouse ship one order twice.'}[s.aim],
  solved(s,c){const o=place(c);return s.aim==='ghost'?!o.saved&&o.shipped>0:s.aim==='silent'?o.saved&&!o.shipped:o.shipped>1},
  answer:s=>s.aim==='ghost'?{order:'msg',crash:'first'}:s.aim==='silent'?{order:'db',crash:'first'}:{order:'outbox',crash:'sent',recv:'every'},
  why:s=>({ghost:'The message left first, and the program died before saving. A sent message cannot be taken back.',
   silent:'The order was saved and the program died before sending. Nothing remembers that a message was due, so retrying cannot help.',
   twice:'The relay sent the message and died before marking it sent. After the restart the mark is missing, so it sends again.'}[s.aim]),
  real:'These gaps are a few milliseconds wide, so tests pass. In production, restarts and lost connections find them.'},
};
export const figures={
 gap:{order:'db',crash:'first',recv:'every'},
 outbox:{order:'outbox',crash:'sent',recv:'every'},
};
export const button='Place an order';
import {steps,choices,editable,place as put} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('order','Program',{db:'Save first',msg:'Send first',outbox:'Outbox'}),choices('crash','Crash',{none:'None',first:'After step 1',sent:'After sending'}),choices('recv','Repeats',{every:'Ship again',skip:'Skip'})
],s.lock,o);
export function timeline(g,c){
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
 events.push(()=>!r.saved?'A parcel left for an order that does not exist.':!r.shipped?'The order is saved, but nobody will ever ship it.':r.shipped>1?'One order, two parcels.':'One saved order, one parcel.');
 return steps(r,r.saved&&r.shipped===1,'One order has to be saved and announced. What if the program dies in between?',events,1250);
}
