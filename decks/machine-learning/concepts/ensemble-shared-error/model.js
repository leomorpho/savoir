import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export function run({pick,flaw,col}){
 const n=pick==='three'?3:pick==='one'?1:9,shared=pick!=='data'&&flaw!=='none';
 const own=[0,2,4,1,3,5,7,0,2];
 const grid=Array.from({length:n},(_,i)=>Array.from({length:8},(_,j)=>(shared&&j===col)||j===own[i]));
 const vote=Array.from({length:8},(_,j)=>grid.filter(r=>r[j]).length>n/2);
 return {n,grid,vote,wrong:vote.filter(Boolean).length};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['pick'],col:r()<.5?6:4,flaw:'shared',pick:'three'}),
  q:s=>'All models miss one case. Make the vote right on all eight.',
  solved:(s,c)=>!run(c).wrong,
  answer:s=>({pick:'data'}),
  why:s=>'Only training that covers the missed case changes the column every model gets wrong.',
  real:'Look for blind spots on important slices, then add data that covers them.'},
 break:{
  make:r=>({task:'break',show:['flaw'],col:r()<.5?6:4,pick:'nine',flaw:'none'}),
  q:s=>'Nine models vote. Make the vote miss a case anyway.',
  solved:(s,c)=>run(c).wrong>0,
  answer:s=>({flaw:'shared'}),
  why:s=>'A mistake every model makes has no right answers to outvote it.',
  real:'Agreement between models trained alike is weak evidence.'}
};
export const figures={demo:{show:['pick'],col:6,flaw:'shared',pick:'three'}};
export const button='Hold the vote';
export const settings=s=>shown([choices('pick','Ensemble',s.task?{one:'1 model',three:'3 models',nine:'9 models',data:'9, new data'}:{one:'1 model',three:'3 models',nine:'9 models'}),
 choices('flaw','Blind spot',{none:'None',shared:'Shared'})],s);
export function timeline(g,c){
 const t=run(c),x=j=>-2.7+j*.86,z=i=>-4.9+i*.72;
 g.label('8 test cases',.3,1,-6.4);
 g.label('Models',-4.3,0,-4.9+(t.n-1)*.36);
 g.label('Vote',-4.3,0,3.4);
 const cells=t.grid.map((row,i)=>row.map((_,j)=>g.slab(x(j),z(i),.74,.6,C.mist,.24)));
 const votes=Array.from({length:8},(_,j)=>g.slab(x(j),3.4,.74,1,C.mist,.3));
 g.link([-3.4,2.2],[4,2.2],C.dark,.08);
 return steps(t,c.task?tasks[c.task].solved(c,c):!t.wrong,'Each row is a model, each square one case. Red is wrong.',[
  a=>{cells.forEach((row,i)=>row.forEach((o,j)=>o.m.color.set(t.grid[i][j]?C.red:C.green)));return 'Each model has its own mistakes. Look for a column.'},
  a=>{votes.forEach((o,j)=>{const col=t.vote[j]?C.red:C.green;
    cells.forEach(row=>{if(a){const m=g.slab(row[j].position.x,row[j].position.z,.3,.3,row[j].m.color.getStyle(),.3);const from=m.position.clone();g.tween(380,q=>{m.position.set(from.x+(x(j)-from.x)*q,from.y,from.z+(3.4-from.z)*q);if(q>=1)g.remove(m)})}});
    o.m.color.set(col)});
   return 'Each column is put to a vote. The majority wins.'},
  a=>t.wrong?(t.n===1?'One model has no one to outvote it. Its mistakes all pass.':'Scattered mistakes lost the vote. The shared column stays red.'):'No column has a wrong majority. Every case is right.'
 ],1100);
}
export const miss={
 fix:(s,c)=>'The column every model misses is still red. More models of the same kind repeat that mistake.',
 break:(s,c)=>'Every mistake here sits in a few rows only, so the other rows outvote it.'
};
