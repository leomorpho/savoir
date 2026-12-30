import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick} from '../../../../cards/parts.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,cost=[3,2,1][a]*4+(b===0?4:b===1?1:0),search=a<2&&b<2,ok=search&&a===1;
 return {ok,text:!search?'A required search lost its index':!ok?'One index serves nobody':b===0?cost+' index writes, finished jobs stored too':cost+' index writes',cost,search};
}
const spec={"controls": [["Keep indexes", ["all three", "unique and active", "unique only"]], ["Waiting-job index", ["full table", "waiting only", "absent"]]], "button": "Run", "real": "Measure index use across rare reports as well as daily traffic. Preserve indexes that enforce uniqueness."};
spec.tasks={fix:{q:s=>`Keep uniqueness, the active searches and a search for waiting jobs. Drop the unused index, and do not let the waiting-job search store finished jobs.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===1},why:s=>`Keep indexes that enforce rules or serve real searches. A partial waiting-job index avoids finished rows.`},break:{q:s=>`The waiting-job index must cover the full table for a required report. Keep uniqueness and active lookups, but remove the unused regular index.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===0},why:s=>`A useful index is still worth its write cost. Remove unused indexes while retaining both rule enforcement and needed lookup paths.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
// ---scene
// Four inserted jobs: one waiting (white), three finished (grey). Every index that keeps a job gets a copy of it.
const HELD=C.mute,JOB=i=>i?C.off:C.white,SX=[-3.6,-1.2,1.2,3.6],SZ=-2.8,TZ=1.6;
const slot=(s,i)=>[SX[s],.34+i*.3,SZ];
function draw(k,c){
 const kept=[c.a<3,c.a<2,c.a===0,c.b<2];             // unique, active, unused, waiting
 brick(k,0,.1,TZ,4.4,.2,1.3,C.pale);
 const shelves=SX.map((x,s)=>kept[s]?brick(k,x,.08,SZ,1.7,.16,1.2,HELD):null);
 SX.forEach((x,s)=>{if(!kept[s])for(const d of [-.8,.8])brick(k,x+d,.05,SZ,.1,.1,1.2,C.grey)});
 if(c.b<2)brick(k,SX[3],.6,SZ-.75,1.7,c.b===0?1.2:.4,.12,HELD);
 ['unique','active',c.a===0?'unused':'dropped',c.b===2?'dropped':c.b===1?'waiting only':'all jobs'].forEach((t,s)=>k.label(s===1&&!kept[1]?'dropped':t,SX[s],0,SZ+1.2,''));
 k.label('table',-3,.2,TZ,'');
 const count=k.label('index writes: 0',4.1,.2,TZ,'pill');
 return {kept,shelves,count};
}
async function act(k,c,{kept,count}){
 const r=simulate(c),stored=[0,0,0,0];
 let writes=0;
 for(let j=0;j<4;j++){
  const row=brick(k,-1.5+j,2.6,TZ,.75,.35,.8,JOB(j));
  await k.move(row,[-1.5+j,.38,TZ],160);
  const copies=[0,1,2,3].filter(s=>kept[s]&&(s<3||c.b===0||j===0));
  await Promise.all(copies.map(async s=>{
   const o=brick(k,row.position.x,.38,TZ,.7,.24,.7,JOB(j));
   await k.move(o,slot(s,stored[s]++),300,1.2);
   count.set('index writes: '+(++writes),'pill');
   k.tint(o.m,s===2?C.gold:C.green);                  // amber: nobody ever reads this one
  }));
 }
 // the searches: an index that was dropped cannot answer
 for(const s of [1,3]){
  const ask=k.ball(0,1.6,TZ,C.white,.3);
  await k.move(ask,[SX[s],kept[s]?1.7:.45,SZ],320,1);
  k.tint(ask.m,kept[s]?C.green:C.red);
  if(!kept[s])await k.shake(ask);
 }
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.a===2?'The search for active rows lost its index. Fewer index writes do not help if a search that people still run can no longer use one.'
  :c.b===2?'The search for waiting jobs has no index left. Writes got cheaper, but a search you had to keep was lost.'
  :c.a===1?'The unused index is gone. But the waiting-job index still takes the three finished jobs, 3 writes that no search needs.'
  :c.b===1?'Finished jobs now stay out of the waiting-job index. But the unused index is still there and takes 4 writes for the four new jobs.'
  :'Nothing was saved: the unused index takes a write for every new job, and the waiting-job index also takes the finished ones.',
 break:(s,c)=>c.a===2?'The index for active lookups was removed too, so that search lost its index. Only the unused one should go.'
  :c.b===2?'The required report has no waiting-job index at all. It needs one that covers the full table.'
  :c.b===1?(c.a===1?'The unused index is gone, but the waiting-job index now skips finished jobs. The report needs every row of the table in it.':'The waiting-job index skips finished jobs, which the report needs. The unused index is also still taking writes.')
  :'The report got its full index, but the unused index is still there. It adds 4 writes for the four new jobs and serves no search.',
};
