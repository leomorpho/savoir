import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Two families mind children. Only paid care is counted.
export function care({arrange,hours,fee=3}){
 const care=hours==='more'?3:2,gdp=arrange==='swap'?care*fee:0;
 return {care,gdp};
}
// The economy: satnav sales, other trade, and newer industries that only an updated base counts.
export function output({stats,app}){
 const sat=app==='free'?0:5,newer=stats==='updated'?30:0,shown=100+sat-5+newer;
 return {sat,newer,total:shown};
}
export const tasks={
 meter:{
  make(r){return {task:'meter',arrange:'own',hours:pick(r,['same','more']),fee:pick(r,[3,5]),show:['arrange','hours']}},
  q:()=>'Two neighbours each mind their own child. Raise measured output without giving any extra care.',
  solved:(s,c)=>care(c).gdp>0&&care(c).care===2,
  answer:()=>({arrange:'swap',hours:'same'}),
  why:()=>'Paying each other turns the same care into a market service, so it is counted.',
  real:'Unpaid care, leisure and much of what free services give are left out.'},
 revise:{
  make(r){const goal=pick(r,['up','down']);return {task:'revise',goal,stats:goal==='up'?'old':'updated',app:'bought',show:['stats','app']}},
  q:s=>s.goal==='up'?'Make measured output jump without any new work today.':'Make measured output fall although drivers are no worse off.',
  solved:(s,c)=>s.goal==='up'?c.stats==='updated':c.stats==='old'&&c.app==='free',
  answer:s=>s.goal==='up'?{stats:'updated'}:{stats:'old',app:'free'},
  why:s=>s.goal==='up'?'Updating the base adds industries that already existed. It corrects the measure.':'Satnav sales vanish from the count, though drivers now get the same help free.',
  real:'Check whether the method changed before reading a jump as progress.'},
};
export const miss={
 meter:(s,c)=>c.arrange==='own'?'Unpaid care is not counted, so measured output stays at zero however much care is given.':'Output rose, but because more care was given. The task was to leave the care unchanged.',
 revise:(s,c)=>s.goal==='up'?'The base is still the old one, so the newer industries are missing and output does not jump.':c.stats!=='old'?'The updated base adds newer industries, so total output rises instead of falling.':'Satnavs are still being bought, so their sales stay in the count.',
};
export const figures={minding:{arrange:'own',hours:'same',fee:3,show:['arrange']}};
export const button='Count the output';
export const settings=s=>shown([
 choices('arrange','Child care',{own:'Own child',swap:'Pay to swap'}),
 choices('hours','Care given',{same:'Same',more:'More'}),
 choices('stats','Statistics base',{old:'Old',updated:'Updated'}),
 choices('app','Drivers use',{bought:'A satnav',free:'A free app'}),
],s);

export function timeline(g,c){
 if(c.task==='revise'){
  const r=output(c);
  g.slab(0,0,10,3,C.mist);
  const column=(x,h,col)=>{const o=g.box(g.root,1.8,h,1.4,.1,g.mat(col),x,h/2+.2,0);return o};
  column(-3.4,2.6,C.steel);g.label('Other trade',-3.4,0,2.8);
  const sat=column(0,1,C.cyan),st=g.label('Satnav sales',0,0,2.8);
  const newer=column(3.4,2,C.purple);newer.visible=false;const nl=g.label('Newer firms',3.4,0,2.8);
  const total=g.label('Output 100',0,0,-4.6,'pill');
  return steps(r,tasks.revise.solved(c,c),'The columns are what the statistics count. Watch which of them change.',[
   a=>{if(c.app==='free'){sat.visible=false;st.set('Free app','pill gold')}return c.app==='free'?'Drivers stop buying. The free app adds nothing to the column.':'Drivers keep buying satnavs.'},
   a=>{if(r.newer){newer.visible=true;if(a)g.hop(newer)}return r.newer?'The new base counts firms that were there all along.':'The old base does not see the newer firms.'},
   ()=>{total.set('Output '+r.total,'pill');return r.total>100?'Output is higher. No new work happened today.':r.total<100?'Output is lower, though drivers still find their way.':'Output is unchanged.'},
  ],1200);
 }
 const r=care(c);
 const home=(x,col)=>{g.slab(x,-2.6,2.8,2.2,C.wood,.6);g.box(g.root,2.2,.35,1.8,.08,g.mat(col),x,.85,-2.6)};
 home(-3.4,C.brown);home(1,C.brown);
 const kid=(x,col)=>{const p=g.person(x,.3,col);p.scale.setScalar(.65);return p};
 const a1=kid(-3.4,C.pink),b1=kid(1,C.cyan);
 g.person(-3.4,2.6,C.blue);g.person(1,2.6,C.purple);
 const bar=g.group(4.3,0,.4);g.box(bar,1.2,.3,1.2,.05,g.mat(C.dark),0,.15,0);
 const meter=g.label('Output 0',4,0,3.1,'pill'),given=g.label('Care 2',-1.2,0,4.9,'pill');
 return steps(r,c.task?tasks.meter.solved(c,c):r.gdp===0,'Watch the children, then the output meter on the right.',[
  a=>{if(c.arrange==='swap'){place(g,a1,1,0,.3+.9,a);place(g,b1,-3.4,0,.3+.9,a)}return c.arrange==='swap'?'Each parent now minds the other’s child, for pay.':'Each parent minds their own child, unpaid.'},
  ()=>{if(c.hours==='more')kid(-1.2,C.gold);given.set('Care '+r.care);return c.hours==='more'?'More care is given than before.':'The amount of care is the same as before.'},
  a=>{const h=r.gdp/5;if(h){const o=g.box(bar,.9,h,.9,.05,g.mat(C.green),0,h/2+.3,0);if(a)g.hop(o)}meter.set('Output '+r.gdp,'pill');return r.gdp?'The meter counts the fees: '+r.gdp+'.':'The meter stays at zero: nothing was paid.'},
  ()=>r.gdp?(c.hours==='more'?'Output rose with more care.':'Same care, bigger measured economy.'):'Care was given, but none of it was counted.',
 ],1200);
}
