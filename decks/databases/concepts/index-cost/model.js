import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,cost=[3,2,1][a]*4+(b===0?4:b===1?1:0),search=a<2&&b<2,ok=search&&a===1;
 return {ok,text:!search?'A required search lost its index':!ok?'One index serves nobody':b===0?cost+' index writes, all needed':cost+' index writes',cost,search};
}
const spec={"controls": [["Keep indexes", ["all three", "unique and active", "unique only"]], ["Waiting-job index", ["full table", "waiting only", "absent"]]], "button": "Run the sequence", "real": "Measure index use across rare reports as well as daily traffic. Preserve indexes that enforce uniqueness."};
spec.tasks={fix:{q:s=>`Keep uniqueness and the active searches, while dropping the unused index and avoiding finished-job entries.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===1},why:s=>`Keep indexes that enforce rules or serve real searches. A partial waiting-job index avoids finished rows.`},break:{q:s=>`The waiting-job index must cover the full table for a required report. Keep uniqueness and active lookups, but remove the unused regular index.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===0},why:s=>`A useful index is still worth its write cost. Remove unused indexes while retaining both rule enforcement and needed lookup paths.`}};
export const {tasks,figures,button,result}=experiment(spec,simulate);
// ---scene
const controls=spec.controls.map(([name,values],i)=>({key:i?'b':'a',name,values,at:[i?2.6:-2.6,0,4.9]}));
const box=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// Four inserted jobs: one waiting (white), three finished (grey). Every index that keeps a job gets a copy of it.
const HELD='#8a94a6',JOB=i=>i?'#59606c':C.white,SX=[-3.6,-1.2,1.2,3.6],SZ=-2.8,TZ=1.6;
const slot=(s,i)=>[SX[s],.34+i*.3,SZ];
function draw(k,c){
 const kept=[c.a<3,c.a<2,c.a===0,c.b<2];             // unique, active, unused, waiting
 box(k,0,.1,TZ,4.4,.2,1.3,'#aebfe8');
 const shelves=SX.map((x,s)=>kept[s]?box(k,x,.08,SZ,1.7,.16,1.2,HELD):null);
 SX.forEach((x,s)=>{if(!kept[s])for(const d of [-.8,.8])box(k,x+d,.05,SZ,.1,.1,1.2,C.grey)});
 if(c.b<2)box(k,SX[3],.6,SZ-.75,1.7,c.b===0?1.2:.4,.12,HELD);
 ['unique','active',c.a===0?'unused':'dropped',c.b===2?'dropped':c.b===1?'waiting only':'all jobs'].forEach((t,s)=>k.label(s===1&&!kept[1]?'dropped':t,SX[s],0,SZ+1.2,''));
 k.label('table',-3,.2,TZ,'');
 const count=k.label('index writes: 0',4.1,.2,TZ,'pill');
 return {kept,shelves,count};
}
async function act(k,c,{kept,count}){
 const r=simulate(c),stored=[0,0,0,0];
 let writes=0;
 for(let j=0;j<4;j++){
  const row=box(k,-1.5+j,2.6,TZ,.75,.35,.8,JOB(j));
  await k.move(row,[-1.5+j,.38,TZ],160);
  const copies=[0,1,2,3].filter(s=>kept[s]&&(s<3||c.b===0||j===0));
  await Promise.all(copies.map(async s=>{
   const o=box(k,row.position.x,.38,TZ,.7,.24,.7,JOB(j));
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
