import {C} from '../../../../cards/stage.js';
import {steps,options,place,shown} from '../../../../cards/steps.js';
const reports=[[0,0,1],[0,1,2],[2,2,0]],names='ABC';
const reportText=sent=>sent.map(n=>names[n]).join(', ');
export function simulate(c){
 const sent=reports[c.b],seen=new Set(),named=c.a===1;
 let opensAt=-1,early=false;
 for(const [i,n] of sent.entries()){
  seen.add(n);
  if(opensAt<0&&(named?seen.size===3:c.a===0?i===2:true)){
   opensAt=i;early=seen.size<3;
  }
 }
 return {ready:opensAt>=0,complete:seen.size===3,named,opensAt,early};
}
const duplicate=s=>s.v?2:0;
export const tasks={
 repair:{
  make:r=>{const s={task:'repair',mode:0,v:Math.floor(r()*2),a:0,show:['a']};return {...s,b:duplicate(s)}},
  q:s=>'The join should wait for A, B and C before starting the next step. Reports arrive as '+reportText(reports[duplicate(s)])+'. Keep it waiting for '+(s.v?'B.':'C.'),
  solved(s,c){const r=simulate({...c,b:duplicate(s)});return r.named&&!r.complete&&!r.ready},
  answer:()=>({a:1}),
  why:s=>(s.v?'C':'A')+' reports twice. <kbd>Finished names</kbd> counts that branch once, so the join still waits for '+(s.v?'B.':'C.'),
  real:'When reports can repeat, keep a mark for each branch that finished.'
 },
 adapt:{
  make:r=>{const v=Math.floor(r()*2);return {task:'adapt',mode:1,v,a:v?2:0,b:duplicate({v}),show:['a','b']}},
  q:()=>'The next step needs A, B and C. Choose reports that let it start, and make sure a repeated report can never stand in for a branch.',
  solved(s,c){const r=simulate(c);return r.named&&r.complete&&r.ready},
  answer:()=>({a:1,b:1}),
  why:()=>'Choose a report from each branch. <kbd>Finished names</kbd> lets the join start when all three names are marked and ignores any repeat.',
  real:'A join needs to know which steps have finished before it can start the next one.'
 }
};
export const figures={flow:{a:0,b:0,v:0,mode:0,show:['a']}};
export const button='Run';
export const settings=s=>shown([
 options('a','The join keeps',['Report count','Finished names','Latest report']),options('b','Reports',reports.map(reportText))
],s);
export function timeline(g,c){
 if(c.task==='repair')c={...c,b:duplicate(c)};
 const r=simulate(c),X=[-3.7,-1.3,1.1],BZ=-3,JZ=.8,sent=reports[c.b],COL=[C.blue,C.purple,C.cyan];
 const branches=X.map((x,i)=>{g.label(names[i],x,0,-1.4,'id');return g.rack(x,BZ,COL[i],{w:1.5,n:1})});
 const spots=c.a===2?[X[1]]:X;spots.forEach((x,i)=>{g.slab(x,JZ,1.7,1.5,C.mist);if(c.a===1)g.label(names[i],x,0,2.2,'id')});
 g.label(['Counts reports','Ticks off names','Keeps the last one'][c.a],X[1],0,3.4);
 const next=g.slab(4.1,JZ,1.9,1.5,C.mist,.3),gate=g.label('Next step',4.1,0,2.3);
 const filled=[];let last;
 const events=sent.map((n,k)=>a=>{
  const at=c.a===0?k:c.a===1?n:0,again=r.named&&filled[n],o=g.ball(X[n],1,BZ+.8,COL[n],.42);if(a)g.hop(branches[n]);
  if(again){o.m.color.set(C.mute);place(g,o,spots[at]+.5,.5,JZ-.5,a);return names[n]+' reports again. It is already ticked off, so nothing changes.'}
  if(c.a===2&&last)g.remove(last);last=o;filled[at]=o;place(g,o,spots[at],.6,JZ,a);
  const twice=sent.indexOf(n)<k;
  return names[n]+(twice?' reports again. ':' reports. ')+(c.a===0?'The count is now '+(k+1)+'.':c.a===1?'It is ticked off.':'Only this report is kept.');
 });
 const missing=[0,1,2].filter(n=>!sent.includes(n)).map(n=>names[n]).join('');
 if(r.ready)events.splice(r.opensAt+1,0,a=>{
  next.m.color.set(r.early?C.red:r.named?C.green:C.gold);if(a)g.hop(next);gate.set('Started');
  return c.a===0?'Three reports are in, so the next step starts.':r.named?'All three names are marked, so the next step starts.':'One report came in, so the next step starts.';
 });
 events.push(()=>{
  if(!r.ready){gate.set('Waits');return missing+' is still running. The next step waits.'}
  if(r.early){
   const pending=[...names].filter((_,n)=>!sent.slice(0,r.opensAt+1).includes(n)).join(' and ');
   return 'The next step started before '+pending+' finished.';
  }
  if(!r.named)return 'All three finished before the next step started. A repeat could still start it too early.';
  return 'All three branches finished. The next step started safely.';
 });
 const first=c.task==='adapt'?'The next step needs A, B and C. Watch when it starts.'
  :'Reports arrive as '+reportText(sent)+'. Will the next step wait for '+missing+'?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.named,first,events,1100);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 repair:(s,c)=>{
  const miss=s.v?'B':'C';
  return c.a===0?'The repeated report counted as a new one, so the count reached three and the next step started while '+miss+' was still running.'
   :'Only the latest report is kept, so the join could not tell who was done. It started the next step at the very first report.';
 },
 adapt:(s,c)=>{
  const r=simulate(c);
  if(c.a===1)return 'The names are ticked off correctly, but these reports never include one of the three, so the next step can never start.';
  if(c.a===2)return 'Only the latest report is kept, so a single report started the next step while the other two branches were not yet done.';
  return r.early?'The join only counts, so a repeated report stood in for the missing branch and the next step started too early.':'';
 },
};
