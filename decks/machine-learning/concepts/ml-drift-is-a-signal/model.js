// Payments by size. The model flags every payment to the right of its line. The truth is known only when labels arrive.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const usual=[1,2,3,4,4,3,2,1],moved={up:[0,1,1,2,3,5,5,3],down:[3,5,5,3,2,1,1,0]};
export const LINE=5;   // columns from this one on are flagged
export function run(c){
 const {change,dir='up'}={...c,...c.preset};
 const counts=change==='inputs'?moved[dir]:usual;
 const truth=change!=='rule'?LINE:dir==='up'?3:7;
 const wrong=counts.reduce((n,k,i)=>n+((i>=LINE)!==(i>=truth)?k:0),0);
 return {counts,truth,warned:counts!==usual,wrong,total:counts.reduce((a,b)=>a+b)};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const round=(task,r)=>{const preset={dir:pick(r,['up','down'])};return {...preset,preset,task,change:'none',show:['change']}};
export const tasks={
 hidden:{
  make:r=>round('hidden',r),
  q:()=>'Make the model get payments wrong while today’s payments look exactly like last month’s.',
  solved:(s,c)=>{const r=run(c);return !r.warned&&r.wrong>0},
  answer:()=>({change:'rule'}),
  why:()=>'The true rule moved, but the payment sizes did not. Watching inputs alone stays quiet until labels show the mistakes.',
  real:'Check real outcomes on recent data as soon as they arrive.'},
 harmless:{
  make:r=>round('harmless',r),
  q:()=>'Make the input monitor raise a warning although the model is still right.',
  solved:(s,c)=>{const r=run(c);return r.warned&&!r.wrong},
  answer:()=>({change:'inputs'}),
  why:()=>'The mix of payment sizes moved, but the rule did not. The warning is worth a look, but it is not proof of harm.',
  real:'A change in inputs can be seasonal, a broken pipeline or a real problem. Investigate it.'},
};
export const miss={
 hidden:(s,c)=>c.change==='inputs'?'The payments moved away from last month’s places, which an input monitor sees. The model was also still right.'
  :'Nothing changed, so the payments looked the same and the model still got every one right.',
 harmless:(s,c)=>c.change==='rule'?'The payments looked like last month, so no input warning was raised. The model was wrong without anyone seeing it.'
  :'The payments kept last month’s places, so the input monitor had nothing to warn about.',
};
export const figures={drift:{change:'rule',dir:'up',show:['change']}};
export const button='Wait for the labels';
export const settings=s=>shown([choices('change','What changes',{none:'Nothing',inputs:'Inputs',rule:'The rule'})],s);

// Each dot is one payment, stacked by size. Flat rings mark where last month's payments were.
export function timeline(g,c){
 c={...c,...c.preset};
 const r=run(c),X=i=>-3.71+i*1.06,Z=k=>2.9-k*1.25,edge=i=>X(i)-.53;
 const bar=(x,z,w,d,col,h=.12)=>{const o=g.group(x,h/2,z);o.m=g.mat(col);g.box(o,w,h,d,.04,o.m,0,0,0);return o};
 usual.forEach((n,i)=>{for(let k=0;k<n;k++)g.disc(X(i),0,Z(k),.5,.05,C.grey)});
 bar(0,3.7,8.8,.12,C.steel);
 g.label('Small',-3.5,0,4.6);
 g.label('Large payments',2.8,0,4.6);
 bar(edge(LINE),.6,.16,7,C.steel,.5);
 g.label('Model flags →',edge(LINE)+1.6,0,-4.3);
 const dots=[];
 usual.forEach((n,i)=>{for(let k=0;k<n;k++){const d=g.disc(X(i),.1,Z(k),.38,.26,C.white);d.col=i;dots.push(d)}});
 const today=r.counts.flatMap((n,i)=>Array.from({length:n},(_,k)=>[i,k]));
 const ok=c.task?tasks[c.task].solved(c,c):!r.wrong;
 return steps(r,ok,'Grey rings show last month’s payments. The upright line is the model: it flags all to its right.',[
  a=>{
   dots.forEach((d,j)=>{const [i,k]=today[j];d.col=i;if(r.warned)place(g,d,X(i),.1,Z(k),a);else if(a)g.hop(d)});
   return r.warned?'Today’s payments sit outside many rings. The input monitor warns, before any label.'
    :'Today’s payments fill the same rings. The input monitor sees no change.';
  },
  a=>{
   const line=bar(edge(LINE),.6,.2,7,C.purple,.3);place(g,line,edge(r.truth),.55,.6,a);
   g.label('Real fraud →',edge(r.truth)+(r.truth>LINE?.4:1.4),0,-5.8);
   return 'Weeks later the labels arrive and show where fraud really starts now.';
  },
  a=>{
   dots.forEach(d=>{const bad=(d.col>=LINE)!==(d.col>=r.truth);d.children[0].material.color.set(bad?C.red:C.green);if(a&&bad)g.shake(d)});
   if(!r.wrong)return r.warned?'The inputs moved, but every payment is still judged right. A warning is not a lost score.'
    :'Nothing moved and every payment is judged right. Only the labels could confirm that.';
   return 'Same payments as last month, yet the red ones are now judged wrong. No input monitor saw it.';
  },
 ],1500);
}
