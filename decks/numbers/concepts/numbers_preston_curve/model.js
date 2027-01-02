// Moving along the curve is getting richer. The curve itself also moves over time.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

// A sketch: life at an income level, rising steeply and then flattening.
export const life=(year,x)=>(year==='later'?3:0)+[1,3,4.2,4.8,5.1][x];
export const tasks={
 longer:{
  make:r=>({task:'longer',name:pick(r,['one country','a district']),year:'earlier',income:1,show:['year','income']}),
  q:s=>'Show how '+s.name+' could live much longer without earning any more.',
  solved:(s,c)=>c.year==='later'&&c.income===1,
  answer:()=>({year:'later',income:1}),
  why:()=>'Health knowledge spreads over time, so the same income can buy longer lives.',
  real:'How much of past gains came from growth is still debated.'},
 compare:{
  make:r=>({task:'compare',who:pick(r,['A student','A reporter']),pair:'rich',show:['pair']}),
  q:s=>s.who+' asks whether health improved at the same income over time. Which comparison answers it?',
  solved:(s,c)=>c.pair==='time',
  answer:()=>({pair:'time'}),
  why:()=>'Holding income alike and changing the period shows whether the whole relationship moved.',
  real:'A shift shows change, though not every cause of it.'},
};
export const miss={
 longer:(s,c)=>c.income!==1?'Income changed, so this does not show a gain without earning more.':'Same income in the same period gives the same life on this sketch. Move to a later period.',
 compare:(s,c)=>c.pair==='rich'?'Rich and poor in one year show the slope at that moment, not how the curve moved.':'Changing the units of income redraws the same facts. Nothing is compared across time.',
};
export const figures={curve:{year:'earlier',income:1,show:['year']}};
export const button='Draw the curve';
export const settings=s=>shown([
 choices('year','Period',{earlier:'Long ago',later:'Later'}),
 ['income','Income',[[1,'Same'],[3,'Higher']]],
 choices('pair','Compare',{rich:'Rich and poor',time:'Two periods',units:'New units'}),
],s);
const X=i=>-4.4+i*2.2,Z=v=>3.6-v*.9;
const curve=(g,year,col)=>{for(let i=0;i<4;i++)g.link([X(i),Z(life(year,i))],[X(i+1),Z(life(year,i+1))],col,.22)};
function axes(g){g.slab(0,4.1,10,.14,C.grey,.1);g.label('Income →',3.4,0,5.2);g.label('Longer lives ↑',-3.4,0,-5.4)}
export function timeline(g,c){
 axes(g);
 if(c.task==='compare'){
  const ok=c.pair==='time';
  return steps({},ok,'One curve shows countries in a single year.',[
   a=>{curve(g,'later',C.blue);return 'Within that year, richer places tend to live longer.'},
   a=>{
    if(ok){curve(g,'earlier',C.mute);for(const y of ['earlier','later']){const d=g.disc(X(1),.25,Z(life(y,1)),.38,.3,C.green);if(a)g.hop(d)}g.link([X(1),Z(life('earlier',1))],[X(1),Z(life('later',1))],C.gold,.18);return 'At the same income, the later period sits higher. The curve moved.'}
    for(const i of c.pair==='rich'?[0,4]:[1]){const d=g.disc(X(i),.25,Z(life('later',i)),.38,.3,C.red);if(a)g.hop(d)}
    return c.pair==='rich'?'Two points on one curve show its slope, not its movement.':'New units change the numbers on the axis, not the history.';
   },
  ],1400);
 }
 const task=c.task==='longer',ok=task?c.year==='later'&&c.income===1:true;
 const dot=g.disc(X(1),.25,Z(life('earlier',1)),.4,.4,C.purple);
 return steps({},ok,'The purple disc starts long ago, on a low income.',[
  a=>{curve(g,'earlier',C.mute);return 'The old curve rises steeply at low incomes, then flattens.'},
  a=>{if(c.year==='later')curve(g,'later',C.blue);return c.year==='later'?'Later, the whole curve sits higher at every income.':'The period stays the same, so there is only one curve.'},
  a=>{place(g,dot,X(c.income),.25,Z(life(c.year,c.income)),a);
   if(task)return ok?'Same income, longer lives: the gain came from the curve moving.':c.income!==1?'The disc moved to a higher income, which the case rules out.':'The disc has not moved, so lives are no longer.';
   return c.year==='later'?'At the same income, the disc rises with the curve.':'Without a shift, the same income gives the same length of life.'},
 ],1300);
}
