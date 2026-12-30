// A loop that writes one page of history per round, then a crash. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
export const LIMIT=12;
// every = start fresh after so many rounds (0: never), total / order / past = what the new record is given
export function loop({every,total,order,past,rounds,max=8}){
 const fresh=every?every*Math.floor((rounds-1)/every):0;          // the round of the last fresh start
 const pages=rounds-fresh+(past?fresh:0);                          // old pages handed over are in the new record again
 const ended=pages>LIMIT,sum=fresh&&!total?rounds-fresh:rounds,handled=!fresh||order;
 const slow=pages>max,ok=!ended&&sum===rounds&&handled&&!slow;
 return {fresh,pages,ended,sum,handled,slow,ok};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const rarest=c=>[0,8,4].find(every=>{const l=loop({...c,every,past:false});return !l.ended&&!l.slow});
export const tasks={
 fix:{
  make(r){
   const field=pick(r,['total','order']),[rounds,max]=pick(r,[[11,7],[15,7],[15,3],[14,6],[14,3]]);
   return {task:'fix',rounds,max,every:0,past:false,total:field!=='total',order:field!=='order',show:['every',field]};
  },
  q:s=>'The run crashes after '+s.rounds+' rounds and may reread up to '+s.max+' pages. A fresh start leaves old pages behind and always keeps the '+(s.show.includes('total')?'waiting order':'total')+'. Set it up so that:',
  goals:[
   {t:'the run comes back within that many pages',ok:c=>{const l=loop(c);return !l.ended&&!l.slow}},
   {t:'the total and the waiting order survive',ok:c=>{const l=loop(c);return !l.ended&&l.sum===c.rounds&&l.handled}},
   {t:'it starts fresh no more often than needed',ok:c=>c.every===rarest(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({every:rarest(s),[s.show[1]]:true}),
  why:s=>'Starting fresh every '+rarest(s)+' rounds leaves '+loop({...s,...tasks.fix.answer(s)}).pages+' pages to reread. The new record needs where things stand (the total) and what is still to do (the order). Old pages would only make it long again.',
  real:'Long-running loops, such as billing or inbox processing, start a new record every so often. The hand-over is a short state, chosen on purpose.'},
 break:{
  make(r){
   const want=pick(r,['order','total','ended']);
   return {task:'break',want,rounds:want==='ended'?15:pick(r,[11,14,15]),total:true,order:true,past:false,every:4,show:['every',want==='ended'?'past':want]};
  },
  q:s=>({order:'A fresh start leaves old pages behind and keeps the total. Start fresh and come back within 8 pages of replay, with the waiting order gone.',
   total:'A fresh start leaves old pages behind and keeps the waiting order. Start fresh and come back within 8 pages of replay, with the wrong total.',
   ended:'A fresh start keeps the total and waiting order. Start fresh at least once and still make the system stop the run for passing 12 pages.'})[s.want],
  solved:(s,c)=>{const l=loop(c);return s.want==='ended'?c.every>0&&l.ended
   :c.every>0&&!l.ended&&!l.slow&&(s.want==='order'?!l.handled&&l.sum===c.rounds:l.handled&&l.sum!==c.rounds)},
  answer:s=>({every:4,[s.show[1]]:s.want==='ended'}),
  why:s=>({order:'The order had arrived but was not handled when the run started fresh. It was only in the old record, and the new run does not read that.',
   total:'The new record starts empty. A total that is not handed over starts again from nothing, although the old record still has every page.',
   ended:'Handing over the old pages puts the whole past into the new record. It is as long as before, so starting fresh gained nothing.'})[s.want],
  real:'After a fresh start, a forgotten field shows up as repeated welcome emails, reset counters or lost requests. Handing over everything brings the size problem back.'},
};
export const figures={
 grow:{every:0,total:true,order:true,past:false,rounds:11,show:['every']},
 forget:{every:4,total:false,order:true,past:false,rounds:11,show:['total']},
};
export const button='Loop, then crash';
import {steps,toggle,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=s=>shown([
 ['every','Start fresh',[[0,'Never'],[8,'Every 8'],[4,'Every 4']]],
 toggle('past','Old pages','Drop','Keep'),toggle('total','Total','Drop','Keep'),toggle('order','Waiting order','Drop','Keep')
],s);
export function timeline(g,c){
 const r=loop(c),events=[],pages=[];
 const rack=g.rack(-4,-2,C.blue);
 g.label('Run',-4,0,-5.6);
 const sum=g.label('Total 0',0,0,-2),mail=page(g,3.7,.7,-2);
 g.label('Order',3.7,0,-4.4);
 const count=g.label('0 pages',0,0,4.35);
 for(let i=0;i<LIMIT;i++)g.slab(-4.4+(i%6)*1.76,i<6?1:3,1.45,1.5,C.mist);
 for(let i=1;i<=c.rounds;i++){
  if(i>1&&c.every&&(i-1)%c.every===0)events.push(()=>{
   if(!c.past)pages.splice(0).forEach(p=>g.remove(p));
   if(!c.order)mail.visible=false;
   if(!c.total)sum.set('Total 0');
   count.set(pages.length+' pages');
   return 'Fresh record. '+(!c.total?'The total goes back to zero.':!c.order?'The waiting order is left behind.':c.past?'The old pages came along.':'The old pages stay behind.');
  });
  events.push(a=>{
   const n=pages.length;
   const p=page(g,-4,1,-2,n>=LIMIT?C.red:C.white);
   place(g,p,n===LIMIT?4.9:-4.4+(n%6)*1.76,.85,n<6?1:3,a);
   pages.push(p);count.set(pages.length+' pages');sum.set('Total '+loop({...c,rounds:i}).sum);
   return 'Round '+i+'. Every page in this record must be replayed after a crash.';
  });
  if(loop({...c,rounds:i}).ended)break;
 }
 events.push(a=>{
  rack.lamp('bad');if(a)g.shake(rack);
  if(r.ended)return (r.fresh?'The old pages came along.':'The run never started fresh.')+' The system ended the run when it passed 12 pages.';
  return 'The worker crashes. Recovery must read '+r.pages+' pages.';
 });
 if(!r.ended)events.push(()=>{
  rack.lamp('ok');
  if(c.show.length===1){
   if(c.show.includes('every'))return 'Replay needed '+r.pages+' pages. '+(r.slow?'That was too slow.':'The run came back in time.');
   return 'The total is '+r.sum+'. '+(r.sum===c.rounds?'It includes all '+c.rounds+' rounds.':'It only includes rounds since the last fresh start.');
  }
  if(r.slow)return 'Replay needed '+r.pages+' pages. The limit for recovery was '+(c.max??8)+'.';
  const keeping=r.sum===c.rounds&&r.handled?'The total and waiting order survived.'
   :r.handled?'The total is '+r.sum+' instead of '+c.rounds+'. The waiting order survived.':'The waiting order was lost. The total is '+r.sum+'.';
  if(c.task==='fix'&&r.ok&&c.every!==rarest(c))return keeping+' A fresh start every '+rarest(c)+' rounds would still work.';
  return keeping;
 });
 const task=tasks[c.task];
 const first=c.show.length===1
  ?c.show.includes('every')?'The loop adds one page per round. It carries the total and order forward and leaves old pages behind.'
   :'It starts fresh every 4 rounds. The waiting order goes along and old pages stay behind.'
  :'The loop adds one page per round. Watch what is left when the worker has to recover.';
 return steps(r,task?task.solved(c,c):r.ok,first,events,480);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const r=loop(c),lost=!r.handled?'waiting order':r.sum!==s.rounds?'total':'';
  if(r.ended)return '';
  if(r.slow)return (c.every?'Starting fresh every '+c.every+' rounds':'Never starting fresh')+' leaves '+r.pages+' pages to reread after the crash, over the '+s.max+' allowed.'+(lost?' The '+lost+' is lost too.':'');
  if(!r.handled)return 'The fresh start did not carry the waiting order over. It was only in the old record, so the new run never handles it.';
  if(lost)return 'The fresh start did not carry the total over. It began again at zero and ends at '+r.sum+' instead of '+s.rounds+'.';
  return c.every!==rarest(c)?'Nothing is lost, but starting fresh every '+c.every+' rounds is more often than needed. A longer gap still leaves few enough pages.':'';
 },
 break:(s,c)=>{
  const r=loop(c);
  if(s.want==='ended')return c.every?'Each fresh start left the old pages behind, so the record was only '+r.pages+' pages at the crash and never passed 12.'
   :'The run was stopped, but it never started fresh. The task is to start fresh at least once and still pass 12 pages.';
  const what=s.want==='order'?'the waiting order':'the total';
  return c.every?'The fresh start carried '+what+' over, so it was not lost. The task needs '+what+' to go wrong after a fresh start.'
   :'It never started fresh, so '+what+' was never left behind. The record only grew '+(r.ended?'until the system stopped the run.':'too long to replay.');
 },
};
