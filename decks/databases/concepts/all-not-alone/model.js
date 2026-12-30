// A report adds up two accounts while a transfer of 2 coins, one all-or-nothing transaction, moves between them.
// when: the transfer commits 'before' the report, 'between' its reads or 'after'. reads: 'two' queries or 'one'.
// view: 'each' read sees the newest, 'one' view for the whole report, or the report 'lock's both accounts first.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export const START=5,AMT=2;
export function report({when,view,reads,from}){
 const after=[START,START];after[from==='A'?0:1]-=AMT;after[from==='A'?1:0]+=AMT;
 const before=[START,START],during=when==='between';
 // only two separate queries that each take the newest data can straddle the commit
 const seen=when==='before'?after:during&&view==='each'&&reads==='two'?[before[0],after[1]]:before;
 return {seen,after,total:seen[0]+seen[1],waits:during&&view==='lock'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function round(c){
 if(c.task==='fix')return {...c,when:'between',reads:'two'};
 if(c.task==='break')return {...c,reads:'two',from:c.want==='more'?'A':'B'};
 return c;
}
const direction=c=>'Two coins move from '+c.from+' to '+(c.from==='A'?'B':'A');
export const tasks={
 fix:{
  make:r=>({task:'fix',when:'between',from:pick(r,['A','B']),view:pick(r,['each','lock']),reads:'two',show:['view']}),
  q:s=>'The report reads A, then B, in two queries. '+direction(s)+' between reads unless the transfer has to wait. Choose a View so that:',
  goals:[
   {t:'the report adds up money that really existed',ok:c=>report(round(c)).total===2*START},
   {t:'the transfer never has to wait',ok:c=>!report(round(c)).waits}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({view:'one'}),
  why:()=>'<kbd>Snapshot</kbd> gives both queries the same view and lets the transfer go ahead. <kbd>Lock both</kbd> also gives the right total, but the transfer has to wait.',
  real:'Reports, exports and balance checks read many rows while others write. Ask for one view of the data, or fetch it in one query.'},
 break:{
  make(r){const more=r()<.5;return {task:'break',want:more?'more':'less',when:'before',view:pick(r,['one','lock']),reads:'two',from:more?'A':'B',show:['when','view']}},
  q:s=>'The report reads A, then B. '+direction(s)+'. Make the report show '+(s.want==='more'?'too much money.':'too little money.'),
  solved:(s,c)=>{const {total}=report(round(c));return s.want==='more'?total>2*START:total<2*START},
  answer:()=>({when:'between',view:'each'}),
  why:s=>'Set <kbd>Transfer</kbd> to <kbd>Between</kbd> and <kbd>View</kbd> to <kbd>Newest</kbd>. The report '+(s.want==='more'?'sees the coins in A before they leave and in B after they arrive.':'reads A before the coins arrive and B after they leave.'),
  real:'Such a report is wrong only now and then, when a change lands in the gap. That is why it is so hard to reproduce.'},
};
export const figures={twice:{when:'between',view:'each',reads:'two',from:'A',show:['view']}};
export const button='Run the report';
export const settings=s=>shown([
 choices('when','Transfer',{before:'Before',between:'Between',after:'After'}),
 choices('from','Sender',{A:'Account A',B:'Account B'}),
 choices('view','View',{each:'Newest',one:'Snapshot',lock:'Lock both'}),
 choices('reads','Queries',{two:'Two',one:'One'})
],s);
export function timeline(g,c){
 c=round(c);
 const r=report(c),x=i=>i?2.6:-2.6,events=[];
 const accounts=[0,1].map(i=>{
  g.label(i?'B':'A',x(i),0,-.35,i?'id b':'id a');
  g.slab(x(i),-2,3.7,2,i?C.lilac:C.pale);
  g.slab(x(i),3.3,3.7,2,C.mist);
  return Array.from({length:START},(_,j)=>g.disc(x(i),.24+j*.19,-2,.76,.17,C.gold));
 });
 g.label('Report',0,0,5.2);
 const transfer=animate=>{
  const a=+(c.from==='B');
  for(let j=0;j<AMT;j++)place(g,accounts[a].pop(),x(1-a),.24+(START+j)*.19,-2,animate);
  return 'Both balances change together. The bank still holds 10 coins.';
 };
 const read=(i,animate)=>{
  for(let j=0;j<r.seen[i];j++){
   const disc=g.disc(x(i),1,-2,.76,.17,C.sky);
   place(g,disc,x(i),.24+j*.19,3.3,animate);
  }
  g.label(String(r.seen[i]),x(i),0,5.2,'id');
  return 'The report reads '+r.seen[i]+' coins in account <b>'+('AB'[i])+'</b>.';
 };
 if(c.when==='before')events.push(transfer);
 if(c.view==='one')events.push(()=>'The report takes one snapshot before it reads a balance.');
 if(c.view==='lock')events.push(()=>'The report locks both accounts before reading.');
 if(c.reads==='one')events.push(a=>{read(0,a);read(1,a);return 'One query captures both balances at once.'});
 else events.push(a=>read(0,a));
 if(c.when==='between')events.push(r.waits?()=>'The transfer has to wait for the report’s locks.':transfer);
 if(c.reads==='two')events.push(a=>read(1,a));
 if(c.when==='after'||r.waits)events.push(transfer);
 events.push(()=>r.waits?'The transfer waited for the report. The total is 10.':
  r.total===10?(c.view==='one'?'Both reads use the same snapshot.':'The report saw balances from the same moment.')+' The total is 10.':
  'The report shows '+r.total+'. It '+(r.total>10?'counted the same two coins twice.':'missed both coins because they moved between its reads.'));
 const timing=c.show.includes('when')?'':' between reads unless the transfer has to wait';
 const first='The report reads A, then B. '+direction(c)+timing+'.';
 const ok=c.task==='fix'?tasks.fix.solved(c,c):!c.task&&r.total===10;
 return steps(r,ok,first,events);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.view==='lock'?'The total is right, but the report locked both accounts, so the transfer had to stop and wait for the report.':'',
 break:(s,c)=>{
  const goal=' The total is 10, not '+(s.want==='more'?'too much.':'too little.');
  return c.when==='before'?'The transfer was over before the report read anything, so both reads saw the new balances.'+goal
   :c.when==='after'?'The transfer ran only after both accounts were read, so both reads saw the old balances.'+goal
   :c.view==='one'?'The transfer ran between the reads, but both reads used one view from before it.'+goal
   :'The report locked both accounts, so the transfer had to wait and could not slip between the reads.'+goal;
 },
};
