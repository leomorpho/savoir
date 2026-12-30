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
const start={every:0,total:false,order:false,past:false};
export const tasks={
 fix:{
  make:r=>({...start,...pick(r,[{rounds:11,max:7},{rounds:15,max:7},{rounds:15,max:3},{rounds:14,max:6},{rounds:14,max:3}])}),
  q:s=>'A run loops '+s.rounds+' rounds, then its machine crashes. Coming back may take '+s.max+' pages of rereading. Set it up so that:',
  goals:[
   {t:'the run comes back within that many pages',ok:c=>{const l=loop(c);return !l.ended&&!l.slow}},
   {t:'the total and the waiting order survive',ok:c=>{const l=loop(c);return !l.ended&&l.sum===c.rounds&&l.handled}},
   {t:'it starts fresh no more often than needed',ok:c=>c.every===rarest(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({every:rarest(s),total:true,order:true,past:false}),
  why:s=>'Starting fresh every '+rarest(s)+' rounds leaves '+loop({...s,...tasks.fix.answer(s)}).pages+' pages to reread. The new record needs where things stand (the total) and what is still to do (the order). Old pages would only make it long again.',
  real:'Long-running loops, such as billing or inbox processing, start a new record every so often. The hand-over is a short state, chosen on purpose.'},
 break:{
  make(r){const want=pick(r,['order','total','ended']);return {...start,want,rounds:want==='ended'?15:pick(r,[11,14,15]),total:true,order:true,every:4}},
  q:s=>({order:'Make it go wrong: the run comes back quickly with the right total, but the waiting order is gone.',
   total:'Make it go wrong: the run comes back quickly and handles the waiting order, but its total is wrong.',
   ended:'The run does start fresh. Make the system end it anyway, for a history that is too long.'})[s.want],
  solved:(s,c)=>{const l=loop(c);return s.want==='ended'?c.every>0&&l.ended
   :c.every>0&&!l.ended&&!l.slow&&(s.want==='order'?!l.handled&&l.sum===c.rounds:l.handled&&l.sum!==c.rounds)},
  answer:s=>s.want==='ended'?{past:true}:s.want==='order'?{order:false}:{total:false},
  why:s=>({order:'The order had arrived but was not handled when the run started fresh. It was only in the old record, and the new run does not read that.',
   total:'The new record starts empty. A total that is not handed over starts again from nothing, although the old record still has every page.',
   ended:'Handing over the old pages puts the whole past into the new record. It is as long as before, so starting fresh gained nothing.'})[s.want],
  real:'After a fresh start, a forgotten field shows up as repeated welcome emails, reset counters or lost requests. Handing over everything brings the size problem back.'},
};
export const figures={
 grow:{every:0,total:true,order:true,past:false,rounds:11},
 forget:{every:4,total:false,order:true,past:false,rounds:11},
};
export const button='Loop, then crash';
import {steps,toggle,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=()=>[
 ['every','Start fresh',[[0,'Never'],[8,'Every 8'],[4,'Every 4']]],
 toggle('past','Old pages','Drop','Keep'),toggle('total','Total','Drop','Keep'),toggle('order','Waiting order','Drop','Keep')
];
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
   return 'Fresh record. '+(c.past?'The old pages came along.':'The old pages stay behind.');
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
  return r.ended?'The record exceeded 12 pages. The system ended the run.':'The worker crashes. Recovery must read '+r.pages+' pages.';
 });
 if(!r.ended)events.push(()=>{
  rack.lamp('ok');
  return 'Recovered '+r.sum+' of '+c.rounds+' in the total. '+(r.handled?'The order survived.':'The order was lost.')+(r.slow?' Replay took too long.':'');
 });
 return steps(r,r.ok,'Each round adds one page. What survives a fresh start?',events,480);
}
