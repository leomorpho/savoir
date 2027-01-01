// Poverty counts. Ten hypothetical households, income per person per day in a common money.
import {ConeGeometry} from 'three';
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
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
// Income is position, not area: each little home stays on its own lane.
// The blue gate is a definition; only homes to its left enter the count.
const X=v=>-4.5+v*.9,Z=i=>-3+i*.66;
function home(g,v,i){
 const o=g.group(X(v),0,Z(i)),roof=g.mat(C.purple);
 g.box(o,.48,.5,.5,.025,g.mat(C.white),0,.25,0);
 const top=g.put(o,new ConeGeometry(.39,.35,4),roof,0,.67,0);top.rotation.y=Math.PI/4;
 g.box(o,.13,.28,.03,.01,g.mat(C.dark),0,.14,.265);
 o.roof=roof;return o;
}
export function timeline(g,c){
 // The lesson's trend setting moves both years' cutoffs together.
 const d=c.show[0]==='line2'?{...c,was:c.line2||c.was,now:c.line2||c.now}:c,r=sim(d),trend=d.kind==='trend';
 const start=trend?r.old:BEFORE,homes=start.map((v,i)=>home(g,v,i));
 g.link([X(0),4],[X(10),4],C.steel,.07);
 [0,5,10].forEach(v=>{g.link([X(v),3.85],[X(v),4.15],C.steel,.06);g.label(String(v),X(v),0,4.8)});
 g.label('daily income per person →',0,0,6.1);
 const first=trend?d.was:d.line,gate=g.group(X(first),0,0),ink=g.mat(C.blue);
 g.box(gate,.06,.06,7.6,.01,ink,0,.04,0);
 [-3.8,3.8].forEach(z=>g.box(gate,.08,.95,.08,.01,ink,0,.475,z));
 const tag=g.label('Line '+first,X(first),0,-5.1,'pill');
 const tally=g.label('10 households',2.6,0,-5.1,'pill');
 const mark=(values,line)=>values.forEach((v,i)=>homes[i].roof.color.set(v<line-1e-9?C.red:C.purple));
 const count=(values,line,text)=>{mark(values,line);tally.set(text+under(values,line)+' poor')};
 const move=(line,a)=>{const x=X(line);tag.set('Line '+line,'pill');tag.at(x,0,-5.1);if(a)g.move(gate,[x,0,0],450);else gate.position.x=x};
 const incomes=(values,a)=>homes.forEach((o,i)=>{
  // A footprint and trail keep the same household traceable across years or price rounds.
  if(Math.abs(start[i]-values[i])>.001){
   g.disc(X(start[i]),.02,Z(i),.12,.025,C.mute);
   g.link([X(start[i]),Z(i)],[X(values[i]),Z(i)],C.mute,.035);
  }
  o.roof.color.set(C.purple);
  if(a)g.move(o,[X(values[i]),0,Z(i)],650);else o.position.x=X(values[i]);
 });
 const events=[];
 if(trend){
  events.push(()=>{count(r.old,d.was,'Last year: ');return 'Last year, '+r.a+' households were left of the cutoff at '+d.was+'.'});
  events.push(a=>{incomes(r.values,a);move(d.now,a);tally.set('This year');return 'A year passes. Follow the same homes: some incomes rise and others slip.'});
  events.push(()=>{count(r.values,d.now,'This year: ');
   const change=r.a+' to '+r.b+' households';
   return d.was!==d.now?'The count went from '+change+', but the line changed too, so the two cannot be compared.':'Same line both years: '+change+'.'});
 }else{
  events.push(a=>{incomes(r.values,a);return d.prices?'New price data judges the same earnings to buy more. The homes shift right; nobody’s life changed.':'Old price data: the earnings are converted as before. The homes stay put.'});
  events.push(()=>{count(r.values,d.line,'');return r.count+' of the 10 households are below the line. Their roofs turn red.'});
 }
 const task=tasks[d.task];
 return steps(r,task?task.solved(d,d):true,trend?'Each home is a household; farther right means more daily income. Count left of the blue gate, then compare a year later.':'Each home is a household; farther right means more daily income. The blue gate sets who counts as poor.',events,1100);
}
