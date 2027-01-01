import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export function run({used,report}){
 const scores=[[true,true,false,false,true],[true,true,true,true,true],[true,false,true,true,false]];
 const counts=scores.map(row=>row.filter(Boolean).length);
 const winner=counts.indexOf(Math.max(...counts));
 const reused=used===report,marks=reused?scores[winner]:[true,false,true,false,true];
 return {winner,counts,reused,marks,total:marks.filter(Boolean).length};
}
const label={a:'Set A',b:'Set B'};
function round(r,task){
 const used=r()<.5?'a':'b';
 return {task,used,report:task==='fix'?used:other(used),show:['report']};
}
const other=k=>k==='a'?'b':'a';
export const tasks={
 fix:{
  make:r=>round(r,'fix'),
  q:s=>label[s.used]+' picked the winner. Report a score independent of that choice.',
  solved:(s,c)=>!run(c).reused,answer:s=>({report:other(s.used)}),
  why:s=>'<kbd>'+label[other(s.used)]+'</kbd> played no part in picking the winner.',
  real:'Keep a set of cases sealed until you have finished all tuning.'},
 break:{
  make:r=>round(r,'break'),
  q:s=>label[s.used]+' picked the winner. Make its lucky run count twice, once for selection and once for reporting.',
  solved:(s,c)=>run(c).reused,answer:s=>({report:s.used}),
  why:s=>'Using <kbd>'+label[s.used]+'</kbd> again carries the same lucky guesses into the report.',
  real:'Even picking a prompt by its test score makes that test part of development.'}
};
export const figures={demo:{used:'a',report:'a',show:['report']}};
export const button='Pick a winner';
export const settings=s=>shown([choices('report','Report from',label)],s);
export function timeline(g,c){
 const t=run(c),x=(set,j)=>(set==='a'?-4.1:.5)+j*.9,z=i=>-3.4+i*1.5;
 // each model's answers, one square per case: left block Set A, right block Set B
 const rows=[[true,true,false,false,true],[true,true,true,true,true],[true,false,true,true,false]];
 const fresh=[[false,true,true,false,true],[true,false,true,false,true],[true,true,false,false,true]];
 const cells={a:[],b:[]};
 for(const set of ['a','b'])for(let i=0;i<3;i++)cells[set][i]=Array.from({length:5},(_,j)=>g.slab(x(set,j),z(i),.78,.9,C.mist,.3));
 g.label('Set A',x('a',2),0,-5.3);g.label('Set B',x('b',2),0,-5.3);
 const paint=(set,i)=>cells[set][i].forEach((o,j)=>o.m.color.set((set===c.used?rows:fresh)[i][j]?C.green:C.red));
 const frame=(set,i0,i1,col)=>{const l=x(set,0)-.53,r=x(set,4)+.53,t0=z(i0)-.64,t1=z(i1)+.64;
  return [g.link([l,t0],[r,t0],col,.14),g.link([l,t1],[r,t1],col,.14),g.link([l,t0],[l,t1],col,.14),g.link([r,t0],[r,t1],col,.14)]};
 const out=g.label('Report',0,0,5.9);
 return steps(t,c.task?tasks[c.task].solved(c,c):!t.reused,'Three equally good models. Each square is one case: right or wrong.',[
  a=>{for(let i=0;i<3;i++)paint(c.used,i);return 'Test all three on <kbd>'+label[c.used]+'</kbd> only.'},
  a=>{frame(c.used,t.winner,t.winner,C.dark);return 'The middle model has a lucky run, 5 of 5, so it is picked.'},
  a=>{paint(c.report,t.winner);const f=frame(c.report,t.winner,t.winner,C.blue);
   t.marks.forEach((ok,j)=>{const o=g.slab(x(c.report,j),z(t.winner),.78,.9,ok?C.green:C.red,.55);place(g,o,(j-2)*.9,0,4.1,a)});
   out.set('Report: '+t.total+' of 5');
   return t.reused?'The report repeats the very squares that made it win.':'Fresh cases give 3 of 5. The lucky run does not follow the model.'}
 ],1200);
}
export const miss={
 fix:(s,c)=>label[c.report]+' already helped pick the winner. Reporting that score repeats the luck that made it win.',
 break:(s,c)=>label[c.report]+' had no say in the choice. This score cannot reuse the winning guesses.'
};
