// Updates leave old row versions behind. A transaction that keeps one view stops the cleaner from removing
// anything that became old after that view was taken. reader: 'open' (left idle in its transaction) or 'short'
// (ends it). clean: 'rare' or 'often'. limit: a time limit on idle transactions. who: 'analyst' is done, 'job' is not.
import {C} from '../../../../cards/stage.js';
export const UPDATES=6,SMALL=3,ROWS=3;
export function simulate({reader,clean,limit,who}){
 let held=reader==='open',dead=[{row:0},{row:1}],peak=dead.length,cut=false;   // two copies are older than the view
 const ev=[],sweep=()=>{const gone=dead.filter(d=>!held||!d.late);dead=dead.filter(d=>!gone.includes(d));ev.push({t:'sweep',gone,kept:[...dead]})};
 for(let i=0;i<UPDATES;i++){
  const d={row:i%ROWS,late:true};dead.push(d);ev.push({t:'update',d,count:dead.length});peak=Math.max(peak,dead.length);
  if(held&&limit&&i===1){held=false;cut=true;ev.push({t:'cut'})}
  if(clean==='often'||i===UPDATES-1)sweep();
 }
 return {ev,peak,left:dead.length,cut,stuck:held,unfinished:cut&&who==='job'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){return {limit:false,clean:'rare',reader:'open',...pick(r,[{who:'analyst',fixed:['reader']},{who:'analyst',fixed:['limit']},{who:'job',fixed:[]}])}},
  q:s=>(s.who==='job'?'An export job holds its view while it waits for a slow service.':'An analyst reads once, then leaves the transaction open.')+' Set it up so that:',
  goals:[
   {t:'there are never more than 3 old copies at once',ok:c=>simulate(c).peak<=SMALL},
   {t:'no work is left unfinished',ok:c=>!simulate(c).unfinished}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.fixed[0]==='reader'?{limit:true,clean:'often'}:{reader:'short',clean:'often'},
  why:s=>s.fixed[0]==='reader'?'The transaction stays open, so an idle limit has to end it. Then the cleaner can work, and running it often keeps the pile small.'
   :s.who==='job'?'An idle limit would cut the job off halfway. It has to work in short transactions instead, giving up one view over everything.'
   :'With no limit, the reader must end its transaction when it has read. Frequent cleaning then keeps the pile small.',
  real:'Watch for the oldest open transaction, not only the busiest. Set an idle limit, and check that long jobs can cope with it.'},
 break:{
  make(r){return {who:'analyst',fixed:[],...pick(r,[{reader:'short',clean:'often',limit:true},{reader:'open',clean:'rare',limit:true},{reader:'short',clean:'rare',limit:false}])}},
  q:()=>'The cleaner runs often. Make old copies pile up anyway.',
  solved:(s,c)=>c.clean==='often'&&simulate(c).left>SMALL,
  answer:()=>({reader:'open',clean:'often',limit:false}),
  why:()=>'A transaction left open keeps its view. Every copy made old since then might still be asked for, so the cleaner passes and removes none of them.',
  real:'A forgotten session in a database console is enough. It writes nothing and blocks nobody, so nothing points to it.'},
};
export const figures={lunch:{reader:'open',clean:'rare',limit:false,who:'analyst'}};
export const button='Run the updates';
import {steps,choices,toggle,editable,place} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('reader','Reader',{open:'Stays open',short:'Closes'}),
 choices('clean','Cleanup',{rare:'At the end',often:'Each write'}),
 toggle('limit','Idle timeout','Off','On')
],s.fixed,o);
export function timeline(g,c){
 const r=simulate(c),reader=g.person(-3.9,-2,C.blue);
 g.label(c.who==='job'?'Export':'Analyst',-3.9,0,-.3);
 const store=database(g,0,-2,C.sky);
 g.label('Rows',0,0,-.3);
 const bins=[0,1,2].map(i=>{
  const x=(i-1)*3;
  g.slab(x,2.5,2.4,1.7,C.mist);
  g.label(String(i+1),x,0,4.2,'id');
  return [];
 });
 const count=g.label('',3.6,0,-2);
 function update(){
  count.set(bins.reduce((n,b)=>n+b.length,0)+' old');
 }
 function add(row,late,a){
  const pile=bins[row],d=g.disc(0,1,-2,.75,.26,late&&held?C.gold:C.mute);
  place(g,d,(row-1)*3,.25+pile.length*.32,2.5,a);pile.push(d);update();
 }
 let held=c.reader==='open';
 reader.m.color.set(held?C.blue:C.mute);
 add(0,false,false);add(1,false,false);
 const events=r.ev.map(e=>a=>{
  if(e.t==='update'){
   add(e.d.row,true,a);if(a)g.hop(store);
   return 'Updating row '+(e.d.row+1)+' leaves its previous version behind.';
  }
  if(e.t==='cut'){
   held=false;reader.m.color.set(C.off);bins.flat().forEach(d=>d.m.color.set(C.mute));
   return r.unfinished?'The timeout interrupts a live export.':'The timeout releases the idle view.';
  }
  for(const d of e.gone)g.remove(bins[d.row].shift());
  bins.forEach(p=>p.forEach((d,i)=>d.position.y=.25+i*.32));update();
  return 'Cleanup removed '+e.gone.length+'. '+(held?'The open view protects newer copies.':'No reader needs the old versions.');
 });
 events.push(()=>r.unfinished?'The timeout cut the export short. '+r.left+' old copies remain.':
  r.left?'The open view still protects '+r.left+' old copies. Cleanup cannot free them.':
  'Cleanup freed every old copy. The peak was '+r.peak+' before cleanup.');
 return steps(r,!r.unfinished&&r.peak<=SMALL,'Two old copies predate this view. Watch which copies survive cleanup.',events,550);
}
