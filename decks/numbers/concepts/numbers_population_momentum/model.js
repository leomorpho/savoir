// Population momentum. Pure rules first, then the board. All numbers are hypothetical, in millions.
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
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
// Three terraces, one for each stage of life. One small figure is one million people.
// Each generation everybody climbs one step, the oldest step off, and each pair of new adults gets its children.
const ROWS=[{z:3.1,y:0,col:()=>C.cyan,name:'Children'},{z:0,y:.55,col:()=>C.purple,name:'Adults'},{z:-3.1,y:1.1,col:()=>C.mute,name:'Old'}];
const MID=.75,GAP=.48,f=n=>String(Math.round(n*10)/10);
// places for a crowd of n (parts of a million become a smaller figure), three deep, centred on the step
function crowd(n){
 const k=Math.ceil(n-.001),cols=Math.ceil(k/3);
 return Array.from({length:k},(_,i)=>({x:MID+(Math.floor(i/3)-(cols-1)/2)*GAP,dz:(i%3-1)*.65,size:i===k-1&&n%1>.01?.45+.4*(n%1):1}));
}
export function timeline(g,c){
 const r=sim(c);
 ROWS.forEach(({z,y,name})=>{
  g.slab(MID,z,7,2.15,C.floor,y+.1);
  g.label(name,-4.35,y+.9,z);
 });
 const person=(row,p)=>{
  const o=g.group(p.x,ROWS[row].y+.1,ROWS[row].z+p.dz),m=g.mat(ROWS[row].col()),body=g.disc(0,0,0,.115,.34,C.white);
  body.children[0].material=m;o.add(body);o.add(g.ball(0,.46,0,C.skin,.12));o.m=m;o.size=p.size;
  o.scale.setScalar(p.size*(row===0?.85:1));return o;
 };
 const count=ROWS.map(({z,y})=>g.label('',4.75,y+.5,z,'num'));
 const total=g.label('Total '+f(r.totals[0]),MID,0,-7.1,'pill');
 const tally=p=>p.forEach((v,i)=>count[i].set(f(v)));
 let steps3=r.path[0].map((v,row)=>crowd(v).map(p=>person(row,p)));
 tally(r.path[0]);
 const events=[1,2,3].map(n=>a=>{
  const p=r.path[n],[kids,adults,old]=steps3;
  old.forEach(o=>{if(!a)g.remove(o);else g.move(o,[o.position.x+5.5,o.position.y,o.position.z-1],600,.6).then(()=>g.remove(o)).catch(()=>{})});
  // everybody else climbs one step and takes the colour of the new age
  const climb=(list,row,values)=>{
   const spots=crowd(values);
   return list.map((o,i)=>{
    const q=spots[i],to=[q.x,ROWS[row].y+.1,ROWS[row].z+q.dz];
    o.scale.setScalar(o.size);
    if(a){g.move(o,to,600,1);g.tint(o.m,ROWS[row].col(),600)}else{o.position.set(...to);o.m.color.set(ROWS[row].col())}
    return o;
   });
  };
  const up=climb(kids,1,p[1]),top=climb(adults,2,p[2]);
  // the newborns come out of the new adults
  const born=crowd(p[0]).map((q,i)=>{
   const o=person(0,q);
   if(a){
    const from=crowd(p[1])[Math.floor(i*up.length/Math.ceil(p[0]-.001))]||{x:MID,dz:0};
    const to=o.position.clone().toArray();o.position.set(from.x,ROWS[1].y+.1,ROWS[1].z+from.dz);o.visible=false;
    g.wait(550).then(()=>{o.visible=true;return g.move(o,to,450,.8)}).catch(()=>{});
   }
   return o;
  });
  steps3=[born,up,top];
  tally(p);
  total.set('Total '+f(r.totals[n]),'pill');
  const d=r.totals[n]-r.totals[n-1];
  return 'Everyone climbs a step and the oldest leave. The new adults have '+f(p[0])+' million babies. The total '+(d>0?'rises.':d<0?'falls.':'holds.');
 });
 const task=tasks[c.task];
 const verdict=events.pop();
 events.push(a=>{verdict(a);
  const t=r.totals,way=t[3]>t[0]?'larger':t[3]<t[0]?'smaller':'the same size';
  return 'After three generations the population is '+way+': '+f(t[0])+' to '+f(t[3])+' million.'});
 return steps(r,task?task.solved(c,c):true,'Each full figure is a million people. Watch every generation climb one step. Numbers are hypothetical.',events,1600);
}
