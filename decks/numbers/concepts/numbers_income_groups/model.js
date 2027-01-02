// A street of households as columns, a national average line, then a fixed bar against a ranking.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const BASE=[1,1,2,2,3,4,5,6],LINE=4;
// who: 0 nobody gains, 1 the two richest, 2 the two poorest.
export function street({who}){
 const h=BASE.map((v,i)=>who===1&&i>5?v+7:who===2&&i<2?v+1:v),average=h.reduce((a,b)=>a+b)/h.length;
 return {h,average,middle:average>=LINE};
}
export function group({rank,double}){
 const h=BASE.map(v=>double?v*2:v),members=h.map((v,i)=>rank?i<2:v<1.5);
 return {h,members,count:members.filter(Boolean).length};
}
export const tasks={
 label:{
  make(r){const want=pick(r,['label','poor']);return {task:'label',want,who:0,show:['who']}},
  q:s=>s.want==='label'?'Move the country into middle-income status while its poorest households gain nothing.':'Raise the poorest households’ incomes without changing the country’s label.',
  solved:(s,c)=>c.who===(c.want==='label'?1:2),
  answer:s=>({who:s.want==='label'?1:2}),
  why:s=>s.want==='label'?'Gains at the top lift the average over the line with no change in the poorest homes.':'A small rise in the poorest incomes helps them but moves the average too little.',
  real:'A label describes an average, not each household.'},
 bar:{
  make(r){const want=pick(r,['empty','same']);return {task:'bar',want,rank:want==='empty',double:false,show:['rank','double']}},
  q:s=>'Incomes double. '+(s.want==='empty'?'Choose a group that empties when that happens.':'Choose a group that keeps as many members when that happens.'),
  solved:(s,c)=>c.double&&c.rank===(c.want==='same'),
  answer:s=>({double:true,rank:s.want==='same'}),
  why:s=>s.want==='empty'?'A fixed bar stays put, so households can all rise above it.':'A poorest quarter is a position, so someone is always in it.',
  real:'The two groups answer different questions.'},
};
export const figures={
 average:{who:0,show:['who']},
 groups:{rank:false,double:true,show:['rank']},
};
export const button='Change the incomes';
export const settings=s=>shown([
 options('who','Who gains',['Nobody','Richest','Poorest']),
 toggle('rank','Group','Fixed bar','Poorest quarter'),
 toggle('double','Incomes','Same','Double'),
],s);
export function timeline(g,c){
 const line=c.who!=null,r=line?street(c):group(c),H=v=>v*.22;
 const start=BASE;
 g.slab(0,0,10.4,2,C.floor,.1);
 const homes=start.map((v,i)=>{const o=g.group(-4.4+i*1.25,.1,0);const m=g.mat(i<2?C.gold:C.sky);g.box(o,.85,1,1,.04,m,0,.5,0);o.scale.y=H(v);o.m=m;return o});
 const rail=g.group(0,.1+H(line?LINE:1.5),.72);
 g.box(rail,10.2,.08,.08,.02,g.mat(C.dark),0,0,0);
 const avg=g.group(0,.1+H(3),.9);
 g.box(avg,10.2,.08,.08,.02,g.mat(C.purple),0,0,0);
 avg.visible=line;
 g.label('Poorest',-3.8,0,2.5);g.label('Richest',3.8,0,2.5);
 const note=g.label('',0,0,4.5),head=g.label(line?'Dark: line. Purple: average':c.rank?'Poorest quarter':'Below the bar',0,0,-4.6);
 const grow=a=>homes.forEach((o,i)=>{const from=H(start[i]),to=H(r.h[i]);if(a&&to!==from)g.tween(550,q=>o.scale.y=from+(to-from)*q);else o.scale.y=to});
 const ok=c.task?tasks[c.task].solved(c,c):line?r.middle:r.count>0;
 if(line)return steps(r,ok,'Columns are household incomes in one country.',[
  a=>{grow(a);return ['No income changes.','The two richest households gain a lot.','The two poorest households gain a little.'][c.who]},
  a=>{const y=.1+H(r.average);if(a)g.move(avg,[0,y,.9],550);else avg.position.y=y;return 'The purple average is worked out again.'},
  ()=>{note.set(r.middle?'Middle-income':'Low-income',r.middle?'blue':'');return r.middle?'The average crossed the line. The poorest columns did not grow.':'The average stays under the line, so the label stays.'},
 ],950);
 return steps(r,ok,'Columns are household incomes. Red ones will be in the group.',[
  a=>{grow(a);return c.double?'Every income doubles.':'Incomes stay as they are.'},
  a=>{homes.forEach((o,i)=>{o.m.color.set(r.members[i]?C.red:C.sky);if(a&&r.members[i])g.hop(o)});return c.rank?'The two lowest are picked, whatever their level.':'Those under the fixed bar are picked.'},
  ()=>{note.set('Members: '+r.count,r.count?'':'green');return r.count?'The group still has members.':'Nobody is below the bar now.'},
 ],950);
}
export const miss={
 label:(s,c)=>c.who===0?'Nobody gains, so neither the incomes nor the label changes.':c.want==='label'?'The poorest gained here, and the average stayed under the line. The label did not change.':'The richest gained: the label changed and the poorest households stayed as they were.',
 bar:(s,c)=>!c.double?'Incomes did not double, so this does not test what happens when everyone rises.':c.want==='empty'?'A poorest quarter always has two of these eight households, however rich they become.':'A fixed bar empties once every income is above it.',
};
