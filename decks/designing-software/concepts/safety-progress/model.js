// A single desk takes one person at a time. Each line is replenished before the next turn.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {clock} from '../../../../cards/parts.js';
const other=line=>line==='A'?'B':'A';
export function service({rule,first}){
 const cycle=rule==='turns'?[first,other(first)]:[rule];
 return {cycle,starved:cycle.length===1?other(rule):null,turns:[0,1,2].map(i=>cycle[i%cycle.length])};
}
const pick=r=>r()<.5?'A':'B';
export const tasks={
 fix:{
  make:r=>({task:'fix',first:pick(r),rule:pick(r),show:['rule']}),
  q:s=>'Both lines stay busy. If they take turns, '+s.first+' goes first. Make sure every person eventually reaches the desk.',
  solved:(s,c)=>!service(c).starved,
  answer:()=>({rule:'turns'}),
  why:s=>'<kbd>Take turns</kbd> gives each line a turn every other time, starting with '+s.first+'. New arrivals join at the back.',
  real:'A queue can keep moving while a particular request waits forever.'},
 break:{
  make:r=>({task:'break',first:pick(r),stuck:pick(r),rule:'turns',show:['rule']}),
  q:s=>'Both lines stay busy. Keep serving one person at a time but make line '+s.stuck+' wait forever.',
  solved:(s,c)=>service(c).starved===s.stuck,
  answer:s=>({rule:other(s.stuck)}),
  why:s=>'<kbd>Always '+other(s.stuck)+'</kbd> serves a fresh person each time. Line '+s.stuck+' never gets a turn.',
  real:'High throughput alone cannot tell you how long the oldest request has waited.'},
};
export const figures={desk:{first:'A',rule:'A',show:['rule']}};
export const button='Serve three people';
export const settings=s=>shown([choices('rule','When both wait',{A:'Always A',B:'Always B',turns:'Take turns'})],s);
export function timeline(g,c){
 const r=service(c),lines={},x={A:-2.8,B:2.8};
 g.slab(0,-4,3.3,1.4,C.wood,.75);
 g.label('One desk',0,0,-6.4);
 const watch=clock(g,0,3.8,{r:.84});
 for(const line of ['A','B']){
  g.label('Line '+line,x[line],0,6.4);
  lines[line]=[0,1,2].map(i=>g.person(x[line],-1+2.9*i,line==='A'?C.purple:C.sky));
 }
 let atDesk;
 const ok=c.task?tasks[c.task].solved(c,c):!r.starved;
 return steps(r,ok,'Both lines refill from the back. Watch who gets a turn at the desk.',r.turns.map((line,i)=>a=>{
  if(atDesk)g.remove(atDesk);
  const queue=lines[line];
  atDesk=queue.shift();place(g,atDesk,0,0,-2.3,a);
  queue.push(g.person(x[line],5.65,line==='A'?C.purple:C.sky));
  queue.forEach((p,j)=>place(g,p,x[line],0,-1+2.9*j,a));
  if(a)watch.turn(650);
  if(i===0)return 'One person from '+line+' reaches the desk. Another joins the back of that line.';
  if(i===1)return r.starved?'Another person from '+line+' goes next. The front of '+r.starved+' has not moved.':'Now the other line gets a turn. Nobody shares the desk.';
  if(r.starved){
   const left=lines[r.starved][0];left.m.color.set(C.red);if(a)g.shake(left);
   return 'Only one at the desk, but '+line+' always wins. With both lines full, '+r.starved+' waits forever.';
  }
  return 'The lines keep taking turns. Each person gets the desk alone and eventually leaves.';
 }),1500);
}
export const miss={
 fix:(s,c)=>'Line '+c.rule+' never runs out, so the desk never takes anyone from '+other(c.rule)+'. One person at a time is only half the promise.',
 break:(s,c)=>c.rule==='turns'?'The desk alternates between the lines, so '+s.stuck+' gets a turn at least once every two calls.'
  :'The desk always takes someone from '+s.stuck+'. That leaves the other line waiting forever.',
};
