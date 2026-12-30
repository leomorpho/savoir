// The same average, two paths. Pure rules first, then the two rows of money.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const YEARS=4;
// swing: how far each year lands above or below the average, in percent. avg: the average yearly return. down: the bad year comes first.
export function sim({swing,avg=0,down=false}){
 const path=[100],steady=[100];
 for(let y=0;y<YEARS;y++){
  const up=(y%2===0)!==down;
  path.push(path[y]*(1+(avg+(up?swing:-swing))/100));
  steady.push(steady[y]*(1+avg/100));
 }
 return {path,steady,end:path[YEARS],flat:steady[YEARS]};
}
const swings=[[10,'10%'],[20,'20%'],[30,'30%'],[40,'40%']];
// The smallest offered average that still gets the money back.
const lowest=swing=>[0,2,4,6,8].find(avg=>sim({swing,avg}).end>=100);
export const tasks={
 lift:{
  make:r=>({task:'lift',swing:pick(r,[20,30,40]),avg:0,down:r()<.5,show:['avg']}),
  q:s=>'Money swings '+s.swing+'% above and below its average each year, for four years. Find the smallest offered average that gets back the starting $100.',
  solved:(s,c)=>c.avg===lowest(s.swing),
  answer:s=>({avg:lowest(s.swing)}),
  why:()=>'The swing drags the compound rate below the average. A wider swing needs a larger average to cover that gap.',
  real:'Two records with the same average can end far apart when one of them swings much more.'},
 keep:{
  make:r=>({task:'keep',swing:40,avg:0,down:r()<.5,keep:pick(r,[95,90,80]),show:['down','swing']}),
  q:s=>'The average return is zero. Find the widest swing that still keeps at least $'+s.keep+' of $100 after four years.',
  solved:(s,c)=>sim(c).end>=c.keep&&(c.swing===40||sim({...c,swing:c.swing+10}).end<c.keep),
  answer:s=>({swing:{95:10,90:20,80:30}[s.keep]}),
  why:()=>'Each wider swing widens the drag. Which year comes first changes nothing, because the growth factors give the same product.',
  real:'With no money moving in or out, the order of the same returns cannot change the final amount.'},
};
export const figures={
 drag:{swing:30,avg:0,down:false,show:['swing']},
};
export const button='Run four years';
export const settings=s=>shown([
 ['swing','Swing',swings],
 ['avg','Average',[[0,'0%'],[2,'2%'],[4,'4%'],[6,'6%'],[8,'8%']]],
 ['down','First year',[[false,'Gain'],[true,'Loss']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 const cols=(values,colour)=>values.map(v=>({parts:[[v,colour]],text:money(v)}));
 const ok=task?task.solved(c,c):r.end>=r.flat-.5;
 const captions=r.path.slice(1).map((v,i)=>{
  const move=Math.round((v/r.path[i]-1)*100);
  return 'Year '+(i+1)+': '+(move<0?'down ':'up ')+Math.abs(move)+'%, applied to '+(i?money(r.path[i])+', not to $100.':'the $100 start.');
 });
 return run(g,{
  panels:[{title:'Steady average',cols:cols(r.steady,C.mute),mark:100},{title:'Swinging',cols:cols(r.path,C.blue),mark:100}],
  max:Math.max(150,...r.path,...r.steady),
  first:'Both average <b>'+c.avg+'%</b> a year. Guess which row ends higher, then watch.',
  captions,
  verdict:'Swinging ends at '+money(r.end)+', steady at '+money(r.flat)+'. The same average did not give the same money.',
  ok,result:r,
 });
}
