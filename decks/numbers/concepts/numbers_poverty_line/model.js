// Poverty counts. Ten hypothetical households, income per person per day in a common money.
import {C} from '../../../../cards/stage.js';
import {pick,bar} from '../../kit.js';
const BEFORE=[2,2.5,3.2,3.6,4.5,4.6,5,6,7,8],AFTER=[2,3.2,3.5,3.8,3.8,3.9,5,6,7,8];
// A new price survey can judge that the same local earnings buy 20% more.
const under=(incomes,line)=>incomes.filter(v=>v<line-1e-9).length;
export function sim({kind,line,prices,was,now}){
 if(kind==='trend'){
  const a=under(BEFORE,was),b=under(AFTER,now);
  return {values:AFTER,old:BEFORE,a,b,dir:b>a?'rise':b<a?'fall':'same'};
 }
 const values=BEFORE.map(v=>prices?v*1.2:v);
 return {values,count:under(values,line)};
}
const DIR={rise:'more',fall:'fewer'};
export const tasks={
 report:{
  make(r){const want=pick(r,[1,3,4]);return {task:'report',kind:'count',line:3,prices:false,want,show:['line','prices']}},
  q:s=>'No household’s life changes. Make the published count of poor households '+s.want+'.',
  solved:(s,c)=>sim(c).count===s.want,
  answer:s=>({1:{line:3,prices:true},3:{line:4,prices:true},4:{line:4,prices:false}})[s.want],
  why:()=>'The count depends on where the line is and on how local money is converted. Either can change it while nobody’s life changes.',
  real:'Read a jump in a poverty figure by first asking whether the line or the price data changed.'},
 trend:{
  make(r){const want=pick(r,['rise','fall']);return {task:'trend',kind:'trend',want,was:want==='rise'?3:4,now:want==='rise'?4:3,show:['was','now']}},
  q:s=>'Make a fair comparison, with one line for both years, that shows '+DIR[s.want]+' poor households this year.',
  goals:[{t:'both years use the same line',ok:c=>c.was===c.now}],
  solved:(s,c)=>c.was===c.now&&sim(c).dir===s.want,
  answer:s=>s.want==='rise'?{was:4,now:4}:{was:3,now:3},
  why:s=>s.want==='rise'?'Several households slid from just above the higher line to just below it, so that line shows a rise.':'The poorest household that gained crossed the lower line, so that line shows a fall.',
  real:'One change in incomes can look like progress at a low line and like a setback at a higher one.'},
};
export const figures={
 line:{kind:'count',line:3,prices:false,show:['line']},
 trend:{kind:'trend',was:3,now:3,line2:3,show:['line2']},
};
export const button='Count the poor';
import {steps,shown,toggle} from '../../../../cards/steps.js';
const lines=[[3,'3'],[4,'4']];
export const settings=s=>shown([
 ['line','Poverty line',lines],toggle('prices','Price data','Old','New'),
 ['was','Line last year',lines],['now','Line this year',lines],
 ['line2','Poverty line',lines],
],s);
const X=-4.3,K=.98,z=i=>-3.3+i*.7;
export function timeline(g,c){
 // the lesson's trend model moves both years' lines at once
 const d=c.show[0]==='line2'?{...c,was:c.line2||c.was,now:c.line2||c.now}:c,r=sim(d),trend=d.kind==='trend';
 const start=trend?r.old:BEFORE;
 const bars=start.map((v,i)=>bar(g,X,z(i),v*K,C.sky,{d:.48}));
 const first=trend?d.was:d.line;
 const wall=g.slab(X+first*K,-.15,.09,7.4,C.gold,.7);
 const tag=g.label('Line '+first,X+first*K,0,-4.6,'pill gold');
 const tally=g.label('',3,0,4.5,'num');
 const mark=(values,line)=>values.forEach((v,i)=>bars[i].m.color.set(v<line-1e-9?C.red:C.sky));
 const count=(values,line,text)=>{mark(values,line);tally.set(text+under(values,line)+' poor')};
 const move=(line,a)=>{const x=X+line*K;tag.set('Line '+line,'pill gold');tag.at(x,0,-4.6);if(a)g.move(wall,[x,0,-.15],450);else wall.position.x=x};
 const events=[];
 if(trend){
  events.push(()=>{count(r.old,d.was,'Last year: ');return 'Last year, '+r.a+' households were below '+d.was+'.'});
  events.push(a=>{bars.forEach((o,i)=>{o.to(r.values[i]*K,a,600);o.m.color.set(C.sky)});move(d.now,a);tally.set('');return 'A year passes. Some incomes rise and others slip.'});
  events.push(()=>{count(r.values,d.now,'This year: ');
   const change=r.a+' to '+r.b+' households';
   return d.was!==d.now?'The count went from '+change+', but the line changed too, so the two cannot be compared.':'Same line both years: '+change+'.'});
 }else{
  events.push(a=>{bars.forEach((o,i)=>o.to(r.values[i]*K,a,600));return d.prices?'New price data judges the same earnings to buy more. Every bar lengthens.':'Old price data: the earnings are converted as before.'});
  events.push(()=>{count(r.values,d.line,'');return r.count+' of the 10 households are below the line.'});
 }
 const task=tasks[d.task];
 return steps(r,task?task.solved(d,d):true,trend?'Bars are daily income per person, in money units. Watch who is below the line, then a year later.':'Bars are daily income per person, in money units. No household’s life changes here.',events,1100);
}
