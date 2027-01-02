import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Working adults and dependants in three periods. With births staying high the crowd of children persists.
export function support({births,time='middle'}){
 const at={now:[6,6],middle:births==='fallen'?[8,4]:[6,6],later:births==='fallen'?[5,4]:[6,6]}[time];
 return {workers:at[0],dependants:at[1],ratio:at[0]/at[1]};
}
export const gain=({births,jobs})=>births==='fallen'&&jobs==='good';
export const tasks={
 window:{
  make(r){return {task:'window',births:'high',jobs:pick(r,['poor','good']),show:['births','jobs']}},
  q:()=>'Open an age window and turn it into an economic gain.',
  solved:(s,c)=>gain(c),
  answer:()=>({births:'fallen',jobs:'good'}),
  why:()=>'Falling births leave more workers per dependant, and schooling and jobs let them make use of it.',
  real:'The size of the economic effect remains disputed.'},
 time:{
  make(r){const goal=pick(r,['easy','hard']);return {task:'time',goal,time:'later',births:'fallen',show:['time']}},
  q:s=>'Births fell. Find the period when each worker supports the '+(s.goal==='easy'?'fewest':'most')+' people.',
  solved:(s,c)=>c.time===(s.goal==='easy'?'middle':'now'),
  answer:s=>({time:s.goal==='easy'?'middle':'now'}),
  why:s=>s.goal==='easy'?'In the middle period, many workers have few children and few retirees to support.':'At the start there are still many children to care for and school.',
  real:'The window closes as the large working group retires.'},
};
export const miss={
 window:(s,c)=>c.births==='high'?'Births stay high, so there are still as many dependants as workers and no window opens.':'The window opens, but without good schooling and jobs the extra workers add little.',
 time:(s,c)=>'In this period '+support(c).workers+' workers support '+support(c).dependants+' people. That is not the '+(s.goal==='easy'?'lightest':'heaviest')+' load.',
};
export const figures={balance:{births:'fallen',show:['births']}};
export const button='Let time pass';
export const settings=s=>shown([
 choices('births','Births',{high:'Stay high',fallen:'Fall'}),
 choices('jobs','Schooling and jobs',{poor:'Poor',good:'Good'}),
 choices('time','Period',{now:'Start',middle:'Middle',later:'Later'}),
],s);

export function timeline(g,c){
 g.slab(-2.8,0,4.6,5,C.mist);g.slab(2.8,0,4.6,5,C.blush);
 g.label('Workers',-2.8,0,-4);g.label('Dependants',2.8,0,-4);
 const make=(x,col)=>Array.from({length:9},(_,i)=>{const p=g.person(x-1.2+(i%3)*1.2,-1.5+Math.floor(i/3)*1.5,col);p.scale.setScalar(.75);p.visible=false;return p});
 const workers=make(-2.8,C.blue),deps=make(2.8,C.gold);
 const tag=g.label('',0,0,4.2);
 const put=(r,a)=>{workers.forEach((p,i)=>{const was=p.visible;p.visible=i<r.workers;if(a&&p.visible&&!was)g.hop(p)});deps.forEach((p,i)=>p.visible=i<r.dependants);tag.set(r.workers+' support '+r.dependants,'pill')};
 const names={now:'Start',middle:'Middle',later:'Later'};
 if(c.task==='time'){
  put(support({births:'fallen',time:'now'}));
  return steps({},tasks.time.solved(c,c),'Births fell. Watch how many workers stand for each dependant.',[
   a=>{put(support(c),a);return names[c.time]+' period: '+support(c).workers+' workers, '+support(c).dependants+' dependants.'},
   ()=>c.time==='middle'?'The lightest load: the window is open.':c.time==='now'?'A heavy load of children today.':'The large group has retired, and the load is rising again.',
  ],1200);
 }
 const births=c.births;
 put(support({births,time:'now'}));
 const events=['middle','later'].map(time=>a=>{put(support({births,time}),a);return names[time]+' period: '+support({births,time}).workers+' workers, '+support({births,time}).dependants+' dependants.'});
 if(c.task==='window'){
  events.push(a=>{if(gain(c))for(let i=0;i<4;i++){const o=g.disc(-4+i*.8,0,3.2,.32,.5,C.green);if(a)g.hop(o)}return c.jobs==='good'?'Schooling and jobs let workers produce and save.':'Many adults lack schooling or work.'});
  events.push(()=>gain(c)?'The window opened and was put to use.':births==='high'?'No window opened.':'The window passed with little gain.');
 }else events.push(()=>births==='fallen'?'Support eases for a while, then the burden rises again.':'With births staying high, the load never eases.');
 return steps({},c.task?tasks.window.solved(c,c):true,'Blue people work, gold people depend on them. Three periods pass.',events,1100);
}
