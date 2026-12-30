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
function fixed(c){
 if(c.kind==='idle'||c.kind==='lunch')return {reader:'open',who:'analyst'};
 if(c.kind==='export'||c.kind==='busy')return {clean:'often',who:'job'};
 if(c.kind==='no-limit')return {limit:false,who:'analyst'};
 return {};
}
const run=c=>simulate({...c,...fixed(c)});
export const tasks={
 fix:{
  make(r){
   const kind=pick(r,['idle','no-limit','export']);
   const show={idle:['clean','limit'],'no-limit':['reader','clean'],export:['reader','limit']}[kind];
   const s={task:'fix',kind,limit:false,clean:'rare',reader:'open',show};
   return {...s,...fixed(s)};
  },
  q:s=>({
   idle:'An analyst goes to lunch and leaves the transaction open. The only way this round can end it is an idle timeout. Set it up so that:',
   'no-limit':'An analyst reads once and goes to lunch. There is no idle timeout. Set it up so that:',
   export:'An export waits for a slow service while holding a fixed view. Cleanup runs after each write. Set it up so that:'
  })[s.kind],
  goals:[
   {t:'there are never more than 3 old copies at once',ok:c=>run(c).peak<=SMALL},
   {t:'no work is left unfinished',ok:c=>!run(c).unfinished}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({idle:{limit:true,clean:'often'},'no-limit':{reader:'short',clean:'often'},export:{reader:'short',limit:false}})[s.kind],
  why:s=>({
   idle:'Turn <kbd>Idle timeout</kbd> <kbd>On</kbd> to end the idle transaction. Set <kbd>Cleanup</kbd> to <kbd>Each write</kbd> to keep the pile small.',
   'no-limit':'Set <kbd>Reader</kbd> to <kbd>Closes</kbd> to free the old view. Set <kbd>Cleanup</kbd> to <kbd>Each write</kbd> to keep the pile small.',
   export:'Set <kbd>Reader</kbd> to <kbd>Closes</kbd> so the export ends its transaction before waiting. Leaving it open with <kbd>Idle timeout</kbd> <kbd>On</kbd> would cut the export short.'
  })[s.kind],
  real:'Watch the oldest fixed view. An idle timeout can end a forgotten transaction. A live job may need to do its work in short transactions.'},
 break:{
  make(r){
   const lunch=r()<.5,kind=lunch?'lunch':'busy';
   const s={task:'break',kind,
    show:lunch?['clean','limit']:['reader','limit']};
   const start=lunch?pick(r,[{clean:'rare',limit:false},{clean:'often',limit:true}])
    :pick(r,[{reader:'short',limit:false},{reader:'open',limit:true}]);
   return {...s,...fixed(s),...start};
  },
  q:s=>s.kind==='lunch'
   ?'The analyst leaves the transaction open. Make more than 3 old copies remain even with Cleanup set to Each write.'
   :'The export waits for a slow service. Cleanup runs after each write. Make more than 3 old copies remain after the last cleanup.',
  solved:(s,c)=>({...c,...fixed(s)}).clean==='often'&&run(c).left>SMALL,
  answer:s=>s.kind==='lunch'?{clean:'often',limit:false}:{reader:'open',limit:false},
  why:s=>s.kind==='lunch'
   ?'Set <kbd>Cleanup</kbd> to <kbd>Each write</kbd> and <kbd>Idle timeout</kbd> to <kbd>Off</kbd>. Even repeated cleanup has to keep the copies the open view may need.'
   :'Set <kbd>Reader</kbd> to <kbd>Stays open</kbd> and <kbd>Idle timeout</kbd> to <kbd>Off</kbd>. The export keeps its old view, so the copies stay through the last cleanup.',
  real:'A forgotten session in a database console can hold an old view. Writes keep going and old copies pile up.'},
};
export const figures={
 lunch:{reader:'open',clean:'rare',limit:false,who:'analyst',show:['clean']},
 close:{reader:'open',clean:'often',limit:false,who:'analyst',show:['reader']}
};
export const button='Run the updates';
import {steps,choices,toggle,shown,place} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('reader','Reader',{open:'Stays open',short:'Closes'}),
 choices('clean','Cleanup',{rare:'At the end',often:'Each write'}),
 toggle('limit','Idle timeout','Off','On')
],s);
export function timeline(g,c){
 c={...c,...fixed(c)};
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
   return r.unfinished?'The timeout ends the export before it finishes.':'The timeout ends the idle transaction.';
  }
  for(const d of e.gone)g.remove(bins[d.row].shift());
  bins.forEach(p=>p.forEach((d,i)=>d.position.y=.25+i*.32));update();
  return 'Cleanup removed '+e.gone.length+' old '+(e.gone.length===1?'copy.':'copies.')+(held?' The open view still holds the rest.':'');
 });
 events.push(()=>{
  if(r.unfinished)return 'The timeout cut the export short. '+r.left+' old copies remain.';
  if(c.task==='break'&&c.clean!=='often')return r.left
   ?r.left+' old copies remain. Cleanup ran only at the end.'
   :'Cleanup ran only at the end and freed every old copy.';
  if(r.left)return 'The open view still holds '+r.left+' old copies. Cleanup cannot free them.';
  return c.task==='break'?'Cleanup freed every old copy, so the pile did not last.'
   :'Cleanup freed every old copy. The pile reached '+r.peak+' before cleanup.';
 });
 const first=c.show.length===2?'Two copies were already old when the view began. Watch what cleanup can take away.'
  :c.show.includes('clean')?'The reader stays open with no idle timeout. Can more cleanup free the old copies?'
   :c.show.includes('reader')?'Cleanup runs after each write and there is no idle timeout. What happens if the reader closes?'
    :'The reader is left open and cleanup runs after each write. Can an idle timeout free the old copies?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):!r.unfinished&&r.peak<=SMALL,first,events,550);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.clean==='rare'&&(c.reader==='short'||c.limit)?'The old view ended, but cleanup ran only after the last update. By then '+simulate(c).peak+' old copies had piled up, more than 3.':'',
 break:(s,c)=>s.kind==='busy'?c.reader==='short'?'The export closed its view before waiting, so nothing needed the old copies. Cleanup removed them after each write.':''
  :c.clean==='rare'?c.limit?'The timeout ended the idle transaction, so cleanup could remove every copy. It also ran only at the end, not after each write.'
   :'Copies did stay, but cleanup ran only once, at the end. The task is to make them stay even when cleanup runs after each write.'
  :'The idle timeout ended the analyst’s transaction. With the old view gone, the next cleanups could remove every old copy.',
};
