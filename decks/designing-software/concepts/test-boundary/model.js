// A test runs the code against a stand-in or against the real database.
// bug: 'query' (the code still sends the column "email", the database now calls it "mail") or 'sum' (the price is added up wrong).
// with: 'stub' answers every query with a canned yes and takes 1 s. 'real' is a real database and takes 30 s.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,database,clock,cross,flag} from '../../../../cards/parts.js';
export function run(c){
 const k={...c,...c.preset};
 const caught=k.bug==='sum'||k.with==='real',secs=k.with==='real'?30:1;
 return {caught,secs,green:!caught};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const bug=pick(r,['query','sum']),preset={bug};return {task:'fix',bug,preset,with:bug==='query'?'stub':'real',show:['with']}},
  q:s=>s.bug==='query'?'The database renamed the column "email" to "mail", but the code did not. Choose a test that goes red.'
   :'The code adds up a price wrongly. Choose a test that goes red and takes only a few seconds.',
  solved:(s,c)=>{const k={...c,...s.preset},r=run(k);return r.caught&&(k.bug==='query'||r.secs<5)},
  answer:s=>({with:s.bug==='query'?'real':'stub'}),
  why:s=>s.bug==='query'?'Only the real database knows its column names. A <kbd>Stub</kbd> says yes to any query.':'The mistake is in the sum itself, so a stub is enough to catch it, and it runs 30 times faster.',
  real:'Put each test where the mistake can happen: sums in quick isolated tests, queries against a real compatible database.'},
 break:{
  make(r){const want=pick(r,['pass','slow']),preset={want};
   return {task:'break',want,preset,bug:want==='pass'?'sum':'query',with:want==='pass'?'real':'stub',show:['bug','with']}},
  q:s=>s.want==='pass'?'Make a test stay green although the code is broken.':'Make a test spend 30 seconds catching a bug that a 1 second test would catch too.',
  solved:(s,c)=>{const r=run(c);return s.want==='pass'?r.green&&c.bug==='query':c.bug==='sum'&&c.with==='real'},
  answer:s=>s.want==='pass'?{bug:'query',with:'stub'}:{bug:'sum',with:'real'},
  why:s=>s.want==='pass'?'The stub answers yes without looking at the query, so a wrong column name goes unnoticed.':'A wrong sum does not need a database. The real one only makes the same answer slower.',
  real:'A green test only speaks for the parts it really ran.'},
};
export const figures={stubbed:{bug:'query',with:'stub',show:['with']}};
export const button='Run the test';
export const settings=s=>shown([
 choices('bug','Mistake in',{query:'The query',sum:'The sum'}),
 choices('with','Test uses',{stub:'Stub',real:'Real database'}),
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=run(c),real=c.with==='real',query=c.bug==='query';
 const CX=-2.9,DX=2.4,Z=-.5;
 // the code: a person with a parcel
 g.slab(CX,Z,2.2,2.4,C.pale,.2);
 g.person(CX-.4,Z-.3,C.purple).position.y=.2;
 g.label('Code',CX,0,1.6);
 if(real){database(g,DX,Z,C.sky,{r:1.3,step:.42});g.label('Real database',DX,0,1.6);}
 else{const card=brick(g,DX,1,Z,2.4,2,.2,C.wood);g.label('Stub: always yes',DX,0,1.6);}
 const watch=clock(g,-.6,-6,{r:.8});
 const time=g.label('0 s',1.2,0,-6);
 const mark=g.label(query?'Sends "email"':'Total should be 4',CX,0,-4.4);
 const needs=query?(real?'Column is "mail"':''):'';
 if(needs)g.label(needs,DX+.3,0,-4.4);
 let parcel;
 const task=tasks[c.task],ok=task?task.solved(c,c):r.caught;
 return steps(r,ok,query?'The code still uses a column name that the database no longer has. Watch the test.':'The code adds 2 and 2 and gets 5. Watch the test.',[
  a=>{
   if(query){parcel=brick(g,CX+.6,1,Z+.4,.8,.8,.8,C.gold);place(g,parcel,DX-1.4,1,Z+.4,a);return 'The code sends its query to '+(real?'the database.':'the stub.')}
   mark.set('Code says 5');return 'The code adds the price and gets 5 instead of 4.';
  },
  a=>{
   if(a)watch.turn(real?1500:250,real?3:1);time.set(r.secs+' s');
   if(!query){return real?'The test checks the total. Starting the real database made it take 30 s.':'The test checks the total in 1 s. The stub gives the prices.'}
   if(real){place(g,parcel,CX+1.7,1,.7,a);const x=cross(g,DX-1.2,1.6,Z+.4,1.4);if(a)g.shake(x);return 'The database finds no column "email" and rejects the query.'}
   place(g,parcel,DX,1,Z+.4,a);g.remove(parcel);return 'The stub never reads the query. It just answers yes.';
  },
  a=>{
   const f=flag(g,0,4,r.caught?C.red:C.green);if(a)g.hop(f);
   g.label(r.caught?'Test fails':'Test passes',0,0,6);
   return r.caught?(query?'The test goes red. It ran the query on the thing that can reject it.':'The test goes red after '+r.secs+' s: the wrong total is caught.')
    :'The test is green, yet the program will fail for real users.';
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>{const k={...c,...s.preset},r=run(k);
  if(!r.caught)return 'The stub says yes to any query, so the test stays green while the real database would reject it.';
  return k.bug==='sum'&&r.secs>5?'The test does catch the wrong sum, but it takes 30 s. No database is needed to check an addition.':''},
 break:(s,c)=>{const r=run(c);if(tasks.break.solved(s,c))return '';
  if(s.want==='pass')return c.bug==='sum'?'A wrong sum is caught whatever the database is, because the test checks the total itself.':'The real database rejects the unknown column, so the test goes red.';
  return c.with==='stub'?'This test ran in 1 second, so no time is wasted here.':'The wrong query needs the real database. A 1 second stub test would not catch it.'},
};
