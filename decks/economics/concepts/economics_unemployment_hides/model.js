import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Of 20 adults, 12 work, 4 search and 4 are not looking. Rate = searching / (working + searching).
export function town({stop,hired}){
 const working=12+hired,searching=Math.max(0,4-hired-stop);
 return {working,searching,idle:20-working-searching,rate:Math.round(searching/(working+searching)*100)};
}
// A slump leaves work for fewer people. Laying off makes them jobless; a scheme keeps them on the books with no hours.
export function slump({scheme,demand,idle=4}){
 const lost=demand==='collapse'?idle:0;
 return {lost,jobless:scheme==='layoff'?lost:0,kept:scheme==='keep'?lost:0};
}
export const tasks={
 fall:{
  make(r){return {task:'fall',stop:0,hired:pick(r,[0,2]),show:['stop','hired']}},
  q:()=>'Twelve adults work and four search. Lower the unemployment rate without anyone finding a job.',
  solved:(s,c)=>c.hired===0&&town(c).rate<25,
  answer:()=>({stop:2,hired:0}),
  why:()=>'People who stop searching leave the unemployment count, so the rate falls while the jobs stay the same.',
  real:'Check the share of adults in work as well.'},
 scheme:{
  make(r){return {task:'scheme',scheme:'layoff',demand:pick(r,['normal','collapse']),idle:pick(r,[4,6]),show:['scheme','demand']}},
  q:()=>'Demand collapses. Show a large loss of work that barely appears in the unemployment count.',
  solved:(s,c)=>c.scheme==='keep'&&c.demand==='collapse',
  answer:()=>({scheme:'keep',demand:'collapse'}),
  why:()=>'Workers kept on the books with no hours are not counted as unemployed, though their work is lost.',
  real:'Hours worked would show what the rate misses.'},
};
export const miss={
 fall:(s,c)=>c.hired?'Some people found jobs. The question was to lower the rate without that.':'Nobody stopped searching, so the rate stays at '+town(c).rate+' percent.',
 scheme:(s,c)=>c.demand==='normal'?'Demand is normal, so no work is lost for either approach to hide.':'Laying people off sends them to the unemployment count, so the loss shows up in the rate.',
};
export const figures={crowd:{stop:0,hired:0,show:['stop']}};
export const button='Wait a year';
export const settings=s=>shown([
 ['stop','Stop searching',[[0,'0'],[2,'2'],[4,'4']]],
 ['hired','Newly hired',[[0,'0'],[2,'2']]],
 choices('scheme','Firms',{layoff:'Lay off',keep:'Keep on books'}),
 choices('demand','Demand',{normal:'Normal',collapse:'Collapses'}),
],s);

export function timeline(g,c){
 const guy=(x,z,col)=>{const p=g.person(x,z,col);p.scale.setScalar(.62);return p};
 if(c.task==='scheme'){
  const r=slump(c);
  g.slab(-2.6,-1.4,4.8,5,C.mist);g.label('On the books',-2.6,0,-5);
  g.slab(3,-1.4,3.6,5,C.blush);g.label('Unemployed',3,0,-5);
  const p=[];for(let i=0;i<12;i++)p.push(guy(-4.2+(i%4)*1.05,-3+Math.floor(i/4)*1.5,C.green));
  const count=g.label('Jobless 0',3,0,3.2,'pill'),hours=g.label('Hours lost 0',-2.6,0,3.2,'pill');
  return steps(r,tasks.scheme.solved(c,c),'Twelve workers. Watch where they stand, and what the jobless count sees.',[
   ()=>c.demand==='collapse'?'Orders vanish: there is work for fewer people.':'Orders hold.',
   a=>{p.slice(12-r.lost).forEach((o,i)=>{o.m.color.set(C.mute);if(r.jobless)place(g,o,2+(i%3)*.9,.2,-2.4+Math.floor(i/3)*1.3,a)});return r.jobless?'Firms lay people off and they move to the jobless area.':r.kept?'Firms keep them on the books with no hours.':'Everyone keeps working.'},
   ()=>{count.set('Jobless '+r.jobless);hours.set('Idle '+r.lost);return r.jobless?'The loss shows up as unemployment.':r.kept?'Work is gone, yet the jobless count barely moves.':'No work was lost.'},
  ],1200);
 }
 const r=town(c);
 g.slab(-3.5,-.6,3.4,5.6,C.mint);g.slab(0,-.6,3.1,5.6,C.mist);g.slab(3.5,-.6,3.4,5.6,C.blush);
 g.label('Working',-3.5,0,-5);g.label('Searching',0,0,-5);g.label('Not looking',3.5,0,-5);
 const spot=(zone,i)=>[(zone===0?-3.5:zone===1?0:3.5)-.9+(i%3)*.9,-2.4+Math.floor(i/3)*1.2];
 const all=[];
 for(let i=0;i<12;i++){const [x,z]=spot(0,i);all.push(guy(x,z,C.green))}
 const look=[];for(let i=0;i<4;i++){const [x,z]=spot(1,i);look.push(guy(x,z,C.gold))}
 for(let i=0;i<4;i++){const [x,z]=spot(2,i);guy(x,z,C.mute)}
 const rate=g.label('Unemployment 25%',0,0,4.6,'pill');
 const move=(p,zone,i,col,a)=>{const [x,z]=spot(zone,i);p.m.color.set(col);place(g,p,x,0,z,a)};
 return steps(r,c.task?tasks.fall.solved(c,c):r.rate>=25,'The rate compares the searchers with the searchers and workers only.',[
  a=>{look.slice(0,c.hired).forEach((p,i)=>move(p,0,12+i,C.green,a));return c.hired?c.hired+' searchers get jobs.':'Nobody is hired.'},
  a=>{look.slice(c.hired,c.hired+c.stop).forEach((p,i)=>move(p,2,4+i,C.mute,a));return c.stop?'Some searchers give up. They leave the count entirely.':'Everyone still out of work keeps looking.'},
  ()=>{rate.set('Unemployment '+r.rate+'%','pill');return 'The rate reads '+r.rate+'%. Adults in work: '+r.working+' of 20.'},
  ()=>c.stop&&!c.hired?'The rate fell but no one found work.':c.hired?'The rate fell and more adults are working.':'Nothing changed.',
 ],1100);
}
