// A report adds up two accounts while a transfer of 2 coins, one all-or-nothing transaction, moves between them.
// when: the transfer commits 'before' the report, 'between' its reads or 'after'. reads: 'two' queries or 'one'.
// view: 'each' read sees the newest, 'one' view for the whole report, or the report 'lock's both accounts first.
import {C} from '../../../../cards/stage.js';
export const START=5,AMT=2;
export function report({when,view,reads,from}){
 const after=[START,START];after[from==='A'?0:1]-=AMT;after[from==='A'?1:0]+=AMT;
 const before=[START,START],during=when==='between';
 // only two separate queries that each take the newest data can straddle the commit
 const seen=when==='before'?after:during&&view==='each'&&reads==='two'?[before[0],after[1]]:before;
 return {seen,after,total:seen[0]+seen[1],waits:during&&view==='lock'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const wrong=c=>report(c).total!==2*START;
export const tasks={
 fix:{
  make(r){const from=pick(r,['A','B']);return {when:'between',from,...pick(r,[{view:'each',reads:'two',fixed:['when','from','reads']},{view:'each',reads:'two',fixed:['when','from','view']},{view:'lock',reads:'two',fixed:['when','from']}])}},
  q:()=>'The transfer commits while the report is running. Set it up so that:',
  goals:[
   {t:'the report adds up money that really existed',ok:c=>!wrong(c)},
   {t:'the transfer never has to wait',ok:c=>!report(c).waits}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.fixed.includes('view')?{reads:'one'}:{view:'one'},
  why:s=>s.fixed.includes('view')?'Each query still takes the newest data, so read both accounts in one query. One query sees one moment, and a commit cannot fall between its two halves.'
   :s.view==='lock'?'Locks give a right total by making the transfer wait. One view for the whole report gives it too, and holds nobody up.'
   :'Two queries in one transaction can see two moments. One view for the whole transaction makes both see the same one.',
  real:'Reports, exports and balance checks read many rows while others write. Ask for one view of the data, or fetch it in one query.'},
 break:{
  make(r){const more=r()<.5;return {want:more?'more':'less',when:'before',view:pick(r,['one','lock']),reads:'two',from:more?'B':'A',fixed:[]}},
  q:s=>'Make the report show '+(s.want==='more'?'more money than there is.':'less money than there is.'),
  solved:(s,c)=>s.want==='more'?report(c).total>2*START:report(c).total<2*START,
  answer:s=>({when:'between',view:'each',reads:'two',from:s.want==='more'?'A':'B'}),
  why:s=>'The commit has to fall between two queries that each take the newest data. Money moving '+(s.want==='more'?'from the account read first to the one read later is counted twice.':'from the account read later to the one read first is missed twice.'),
  real:'Such a report is wrong only now and then, when a change lands in the gap. That is why it is so hard to reproduce.'},
};
export const figures={twice:{when:'between',view:'each',reads:'two',from:'A'}};
export const button='Run the report';
import {steps,choices,editable,place} from '../../../../cards/steps.js';
export const settings=(s,o)=>editable([
 choices('when','Transfer',{before:'Before',between:'Between',after:'After'}),
 choices('from','Sender',{A:'Account A',B:'Account B'}),
 choices('view','View',{each:'Newest',one:'Snapshot',lock:'Lock both'}),
 choices('reads','Queries',{two:'Two',one:'One'})
],s.fixed,o);
export function timeline(g,c){
 const r=report(c),x=i=>i?2.6:-2.6,events=[];
 const accounts=[0,1].map(i=>{
  g.label(i?'B':'A',x(i),0,-.35,i?'id b':'id a');
  g.slab(x(i),-2,3.7,2,i?C.lilac:C.pale);
  g.slab(x(i),3.3,3.7,2,C.mist);
  return Array.from({length:START},(_,j)=>g.disc(x(i),.24+j*.19,-2,.76,.17,C.gold));
 });
 g.label('Report',0,0,3.3);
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
 if(c.reads==='one')events.push(a=>{read(0,a);read(1,a);return 'One query captures both balances at once.'});
 else events.push(a=>read(0,a));
 if(c.when==='between'&&!r.waits)events.push(transfer);
 if(c.reads==='two')events.push(a=>read(1,a));
 if(c.when==='after'||r.waits)events.push(transfer);
 events.push(()=>r.waits?'The transfer waited for the report. The total is 10.':
  r.total===10?'The report saw one consistent pair of balances. Total 10.':
  'The report shows '+r.total+'. It '+(r.total>10?'counted the same two coins twice.':'missed two coins in transit between reads.'));
 return steps(r,r.total===10,'The top row holds 10 coins. Will the report below agree?',events);
}
