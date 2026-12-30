// Waiting orders: held by a busy worker, or saved as a record. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
// mode = memory | saved, workers = 1..3 with 2 places each, waits = orders that need a yes, restart = a deploy during the wait
export function week({mode,workers,waits,restart}){
 const places=2*workers,held=mode==='memory'?Math.min(waits,places):0;
 const stuck=held>=places,lost=restart?held:0;
 return {places,held,stuck,lost,ok:!stuck&&!lost};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const fewest=c=>c.mode==='memory'?c.waits/2+1:1;
export const tasks={
 fix:{
  make(r){const waits=pick(r,[2,4]);return pick(r,[
   {task:'fix',show:['mode','workers'],mode:'memory',workers:3,waits,restart:true},
   {task:'fix',show:['workers','restart'],mode:'memory',workers:1,waits,restart:true}])},
  q:s=>!s.show.includes('mode')?'Waits stay in memory. '+s.waits+' orders need approval. Set it up so that:':'A deploy restarts the workers while '+s.waits+' orders wait for approval. Set it up so that:',
  goals:[
   {t:'new orders find a free place',ok:c=>!week(c).stuck},
   {t:'no waiting order is forgotten',ok:c=>!week(c).lost},
   {t:'you run as few workers as will do',ok:c=>c.workers===fewest(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.show.includes('restart')?{workers:fewest(s),restart:false}:{mode:'saved',workers:1},
  why:s=>s.show.includes('restart')
   ?'Each waiting order holds a place, so '+s.waits+' waits need '+fewest(s)+' workers to leave a place free. A deploy would wipe those waits, so it has to be put off until they end.'
   :'A saved record holds no place, so one worker is enough for new orders. The deploy restarts the worker, but the records stay where they are and are loaded when the yes arrives.',
  real:'Approvals, payment deadlines and reminders often take days. A wait kept in a sleeping program forces you to choose between deploying and keeping the wait.'},
 break:{
  make(r){const waits=pick(r,[2,4]);return pick(r,[
   {task:'break',want:'lost',show:['mode','workers'],mode:'saved',workers:1,waits,restart:true},
   {task:'break',want:'stuck',show:['mode','waits'],mode:'saved',workers:pick(r,[1,2]),waits:2,restart:false}])},
  q:s=>s.want==='lost'?s.waits+' orders wait for approval. A deploy will restart the workers. Lose a wait without blocking new orders.':'There '+(s.workers===1?'is 1 worker':'are 2 workers')+' and no deploy. Make new orders find no free slot.',
  solved:(s,c)=>{const w=week(c);return s.want==='lost'?w.lost>0&&!w.stuck:w.stuck&&!w.lost},
  answer:s=>s.want==='lost'?{mode:'memory',workers:s.waits/2+1}:{mode:'memory',waits:2*s.workers},
  why:s=>s.want==='lost'
   ?'A wait in memory ends with the program. There were enough workers for new orders, but the deploy wiped the waits and nothing else knew about them.'
   :'A waiting program does nothing, yet it keeps its place. Once the waits fill all '+2*s.workers+' places, new orders cannot start, although no computing is going on.',
  real:'This looks like a full system with idle machines. A wait that holds a thread, a process or a slot uses something others could have used.'},
};
export const figures={
 sleep:{mode:'memory',workers:2,waits:4,restart:false,show:['workers']},
 deploy:{mode:'memory',workers:3,waits:2,restart:true,show:['mode']},
};
export const button='Run the week';
import {steps,choices,toggle,numbers,shown,place} from '../../../../cards/steps.js';
import {page,database} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('mode','Keep waits',{memory:'In memory',saved:'On disk'}),
 numbers('workers','Workers',[1,2,3]),numbers('waits','Waiting orders',[2,4]),
 toggle('restart','Deploy','No','Yes')
],s);
export function timeline(g,c){
 const r=week(c),orders=[],racks=[],slots=[];
 database(g,4,-2.7,C.sky);g.label('Disk',4,0,-5.6);
 for(let i=0;i<c.waits;i++)orders.push(page(g,-4+i*1.35,.7,-2.7));
 for(let i=0;i<c.workers;i++){
  const x=(i-(c.workers-1)/2)*3.5;
  racks.push(g.rack(x,.65,C.blue));
  for(const dx of [-.74,.74])slots.push(g.slab(x+dx,3.1,1.32,1.55,C.mist));
 }
 const label=g.label(r.places+' free',0,0,4.8);
 const task=tasks[c.task],waits=c.waits+' orders wait for approval.',slotsPerWorker=' Each worker has two slots.';
 const first=!c.show.includes('mode')?c.waits+' orders wait in memory.'+slotsPerWorker
  :c.show.includes('waits')?'Each worker has two slots. Can the waits fill them all?'
   :waits+(c.restart?' A deploy restarts the workers during the wait.':slotsPerWorker);
 return steps(r,task?task.solved(c,c):r.ok,first,[
  a=>{
   orders.forEach((p,i)=>{
    if(c.mode==='saved')place(g,p,3.5-i*.48,.86,-2.6,a);
    else if(i<r.held)place(g,p,slots[i].position.x,.86,3.1,a);
   });
   label.set((r.places-r.held)+' free');
   return r.held?r.held+' waiting orders occupy worker slots.':'The waits are on disk. All slots are free.';
  },
  a=>{
   const fresh=page(g,-4,.75,-.7,r.stuck?C.red:C.green);
   if(!r.stuck)place(g,fresh,slots[r.held].position.x,.85,3.1,a);
   return r.stuck?'No slot is free for the new order.':'The new order gets a slot immediately.';
  },
  a=>{
   if(c.restart){
    for(const rack of racks)if(a)g.shake(rack);
    orders.slice(0,r.lost).forEach(p=>g.remove(p));
    label.set('Restart');
   }
   if(!task&&c.restart)return r.lost?'The restart wiped out the '+r.lost+' waits in memory.':'The workers restart and reload the saved waits.';
   if(r.lost)return 'The restart lost '+r.lost+' waits. '+(r.stuck?'Before it, new orders were blocked.':'New orders had room to start.');
   if(r.stuck)return 'New work is blocked until a slot opens. The waiting orders stay in memory.';
   if(!task)return 'The waiting orders still hold '+r.held+' slots. A new order gets a slot.';
   if(c.task==='fix'&&c.workers>fewest(c))return 'The waits survive and new orders get through. '+(fewest(c)===1?'One worker would do.':'Two workers would do.');
   return c.restart?'New orders had room to start. The workers restart and reload the saved waits.':'The waits survive this week. New orders get a slot.';
  }
 ],1100);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const r=week(c);
  if(r.stuck||r.lost||c.workers<=fewest(c))return '';
  return c.mode==='saved'?'Nothing is lost, but saved waits take no place, so '+c.workers+' workers are more than needed for the new orders.'
   :'Nothing is lost, but '+c.waits+' waits fill only '+c.waits+' places. '+c.workers+' workers are more than needed to keep one place free.';
 },
 break:(s,c)=>{
  const r=week(c);
  if(s.want==='lost')return c.mode==='saved'?'The waits were saved on disk, so the workers loaded them again after the restart. No wait was lost.'
   :r.stuck?'The restart did lose waits, but before it they filled every place. New orders were blocked, which the task rules out.':'';
  return c.mode==='saved'?'Saved waits take no place on a worker, so every place stays free and new orders can start.'
   :'The '+r.held+' waits take only '+r.held+' of '+r.places+' places, so new orders still find a free one.';
 },
};
