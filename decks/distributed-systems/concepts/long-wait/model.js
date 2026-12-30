// Waiting orders: held by a busy worker, or saved as a record. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
// mode = memory | saved, workers = 1..3 with 2 places each, waits = orders that need a yes, restart = a deploy during the wait
export function week({mode,workers,waits,restart}){
 const places=2*workers,held=mode==='memory'?Math.min(waits,places):0;
 const stuck=held>=places,lost=restart?held:0;
 return {places,held,stuck,lost,ok:!stuck&&!lost};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const fewest=s=>s.lock.includes('mode')?s.waits/2+1:1;
export const tasks={
 fix:{
  make(r){const waits=pick(r,[2,4]);return pick(r,[
   {lock:['waits','restart'],mode:'memory',workers:3,waits,restart:true},
   {lock:['mode','waits'],mode:'memory',workers:1,waits,restart:true}])},
  q:s=>s.lock.includes('mode')?'The program can only wait in memory. '+s.waits+' orders need a yes this week. Set it up so that:':'A deploy must happen this week, while '+s.waits+' orders wait for a yes. Set it up so that:',
  goals:[
   {t:'new orders find a free place',ok:c=>!week(c).stuck},
   {t:'no waiting order is forgotten',ok:c=>!week(c).lost},
   {t:'you run as few workers as will do',ok:c=>c.workers===fewest(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.lock.includes('mode')?{workers:fewest(s),restart:false}:{mode:'saved',workers:1},
  why:s=>s.lock.includes('mode')
   ?'Each waiting order holds a place, so '+s.waits+' waits need '+fewest(s)+' workers to leave a place free. A deploy would wipe those waits, so it has to be put off until they end.'
   :'A saved record holds no place, so one worker is enough for new orders. The deploy restarts the worker, but the records stay where they are and are loaded when the yes arrives.',
  real:'Approvals, payment deadlines and reminders often take days. A wait kept in a sleeping program forces you to choose between deploying and keeping the wait.'},
 break:{
  make(r){const waits=pick(r,[2,4]);return pick(r,[
   {want:'lost',lock:['waits'],mode:'saved',workers:1,waits,restart:false},
   {want:'stuck',lock:['workers','restart'],mode:'saved',workers:pick(r,[1,2]),waits:2,restart:false}])},
  q:s=>s.want==='lost'?'Make it go wrong: a waiting order is forgotten, although new orders still get through.':'Make it go wrong without any restart: new orders find no free place.',
  solved:(s,c)=>{const w=week(c);return s.want==='lost'?w.lost>0&&!w.stuck:w.stuck&&!w.lost},
  answer:s=>s.want==='lost'?{mode:'memory',workers:s.waits/2+1,restart:true}:{mode:'memory',waits:2*s.workers},
  why:s=>s.want==='lost'
   ?'A wait in memory ends with the program. There were enough workers for new orders, but the deploy wiped the waits and nothing else knew about them.'
   :'A waiting program does nothing, yet it keeps its place. Once the waits fill all '+2*s.workers+' places, new orders cannot start, although no computing is going on.',
  real:'This looks like a full system with idle machines. A wait that holds a thread, a process or a slot uses something others could have used.'},
};
export const figures={
 sleep:{mode:'memory',workers:2,waits:4,restart:false},
 deploy:{mode:'memory',workers:3,waits:2,restart:true},
};
export const button='Run the week';
import {steps,choices,toggle,numbers,editable,place} from '../../../../cards/steps.js';
import {page,database} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('mode','Keep waits',{memory:'In memory',saved:'On disk'}),
 numbers('workers','Workers',[1,2,3]),numbers('waits','Waiting orders',[2,4]),
 toggle('restart','Deploy','No','Yes')
],s.lock,o);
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
 return steps(r,r.ok,'Each worker has two slots. Where will the waiting orders stay?',[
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
    return r.lost?'Restarting lost '+r.lost+' waits. Free slots cannot protect memory.':'The workers restart and reload the saved waits.';
   }
   return r.stuck?'New work is blocked until a slot opens.':'No restart this week. The orders survive and new work can run.';
  }
 ],1100);
}
