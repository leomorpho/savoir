// Population momentum. Pure rules first, then the board. All numbers are hypothetical, in millions.
import {C} from '../../../../cards/stage.js';
import {pick,bar} from '../../kit.js';
// [children, working age, old]
const SHAPES={young:[12,8,4],even:[8,8,8],old:[4,8,12]};
// One step is about 30 years: everyone moves up a group, the old die, and the new adults have the new children. Early deaths and migration are left out.
export function sim({shape,kids}){
 const path=[SHAPES[shape]];
 for(let i=0;i<3;i++){const [c,a]=path[i];path.push([c*kids/2,c,a])}
 return {path,totals:path.map(p=>p[0]+p[1]+p[2])};
}
const BIRTHS={level:'stay level',rise:'rise',fall:'fall'},SIGN={level:0,rise:1,fall:-1};
const GOAL={rise:t=>t[1]>t[0],fall:t=>t[1]<t[0],hold:t=>t[1]===t[0]&&t[2]===t[0]};
const TEXT={rise:'grow in the first step',fall:'shrink in the first step',hold:'stay the same size'};
export const tasks={
 shape:{
  make(r){const goal=pick(r,['rise','fall','hold']);return {task:'shape',goal,shape:goal==='hold'?'young':'even',kids:3,show:['shape','kids']}},
  q:s=>'Families have just enough children to replace the parents: two per two adults. Make the total '+TEXT[s.goal]+'.',
  goals:[{t:'two children per two adults',ok:c=>c.kids===2}],
  solved:(s,c)=>c.kids===2&&GOAL[s.goal](sim(c).totals),
  answer:s=>({kids:2,shape:{rise:'young',fall:'old',hold:'even'}[s.goal]}),
  why:s=>({rise:'Many children grow into a large group of parents, while the few old people are the ones dying.',fall:'Few children grow into a small group of parents, while a large old group is dying.',hold:'Groups of equal size replace each other exactly, so the total does not move.'})[s.goal],
  real:'The number of children per family says how large each new group is compared with its parents. The age mix says how many parents there are.'},
 births:{
  make(r){const shape=pick(r,['young','old']),way=pick(r,['level','rise','fall']);return {task:'births',shape,way,kids:way==='level'?pick(r,[1.5,3]):2,show:['kids']}},
  q:s=>'The starting ages are '+(s.shape==='young'?'young: many children, few old people':'old: few children, many old people')+'. Make the number of newborns '+BIRTHS[s.way]+' in the first step.',
  solved:(s,c)=>{const p=sim(c).path;return Math.sign(p[1][0]-p[0][0])===SIGN[s.way]},
  answer:s=>({kids:{level:2,rise:3,fall:1.5}[s.way]}),
  why:s=>({level:'At two per two adults, the newborns equal their parents’ group.',rise:'Above two, each group of newborns is larger than its parents’ group.',fall:'Below two, each group of newborns is smaller than its parents’ group.'})[s.way]+' The total also depends on the older groups leaving.',
  real:'A level number of births can go with a changing total, because the older age groups are still filling or emptying.'},
};
export const figures={
 peak:{shape:'young',kids:2,show:['kids']},
 ages:{shape:'even',kids:2,show:['shape']},
};
export const button='Advance time';
import {steps,shown,choices} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('shape','Starting ages',{young:'Young',even:'Even',old:'Old'}),
 ['kids','Children per two adults',[[1.5,'1.5'],[2,'2'],[3,'3']]],
],s);
// the longest bar any setting reaches is 40.5 million
const Z=[2.6,0,-2.6],X=-2.9,K=.17,f=n=>String(Math.round(n*10)/10);
export function timeline(g,c){
 const r=sim(c);
 ['Children','Adults','Old'].forEach((t,i)=>g.label(t,-4.4,0,Z[i]));
 const total=g.label('Total '+f(r.totals[0]),0,0,-4.1,'pill');
 const count=[0,1,2].map(i=>g.label('',0,0,Z[i],'num'));
 const set=(i,v)=>{count[i].set(f(v));count[i].at(X+v*K+.6,0,Z[i])};
 let bars=r.path[0].map((v,i)=>bar(g,X,Z[i],v*K,[C.cyan,C.purple,C.mute][i],{d:1.1}));
 r.path[0].forEach((v,i)=>set(i,v));
 const events=[1,2,3].map(n=>a=>{
  const p=r.path[n],[kid,adult,old]=bars;
  const born=bar(g,X,Z[0],0,C.cyan,{d:1.1});born.to(p[0]*K,a);
  // each group moves up one row and takes the colour of its new age
  [[kid,1,C.purple],[adult,2,C.mute]].forEach(([o,row,col])=>{
   if(a){g.move(o,[X,0,Z[row]],520,.6);g.tint(o.m,col,520)}else{o.position.set(X,0,Z[row]);o.m.color.set(col)}
  });
  g.remove(old);
  bars=[born,kid,adult];
  p.forEach((v,i)=>set(i,v));
  total.set('Total '+f(r.totals[n]),'pill');
  const d=r.totals[n]-r.totals[n-1];
  return 'Everyone moves up a row and the oldest die. '+f(p[0])+' million are born. The total '+(d>0?'rises.':d<0?'falls.':'holds.');
 });
 const task=tasks[c.task];
 const verdict=events.pop();
 events.push(a=>{verdict(a);
  const t=r.totals,way=t[3]>t[0]?'larger':t[3]<t[0]?'smaller':'the same size';
  return 'After three generations the population is '+way+': '+f(t[0])+' to '+f(t[3])+' million.'});
 return steps(r,task?task.solved(c,c):true,'Watch each age group move up one row per generation. Numbers are hypothetical, in millions.',events,1100);
}
