// A stocked market, a road and a village: food moves only if every link holds.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export function chain({open,means,official=true}){return {reaches:open&&means&&official}}
// problem: 0 no money, 1 road cut by fighting, 2 officials block relief. fix: 0 bigger harvest, 1 cash, 2 safe passage, 3 officials act.
export function mend({problem,fix}){return {reaches:fix===problem+1}}
export const tasks={
 reach:{
  make(r){const broken=pick(r,['road','money']);return broken==='road'
   ?{task:'reach',broken,open:false,means:true,harvest:false,show:['open','harvest']}
   :{task:'reach',broken,open:true,means:false,harvest:false,show:['means','harvest']}},
  q:s=>s.broken==='road'?'The market is full and families have money, but fighting has cut the road. Get food to the village.':'The road is open and the market is full, but drought has wiped out wages. Get food to the village.',
  solved:(s,c)=>chain(c).reaches,
  answer:s=>s.broken==='road'?{open:true}:{means:true},
  why:s=>s.broken==='road'?'Only a passable road gets food through. A bigger harvest does not clear it.':'Families need money or relief to get the food. A bigger harvest does not give them that.',
  real:'Food existing is different from people receiving it.'},
 mend:{
  make(r){return {task:'mend',problem:pick(r,[0,1,2]),fix:0,show:['fix']}},
  q:s=>['Food is near, but families have no money for it.','Relief food is ready, but fighting makes the road unsafe.','Relief is ready and the road is sound, but officials will not let it in.'][s.problem]+' What mends this break?',
  solved:(s,c)=>mend(c).reaches,
  answer:s=>({fix:s.problem+1}),
  why:s=>['Cash lets families buy food that is already there.','Safe passage lets relief reach them.','Those in power have to respond and let it through.'][s.problem],
  real:'Ask where the chain breaks before asking for more food.'},
};
export const figures={
 road:{open:false,means:true,harvest:false,show:['open']},
 wages:{open:true,means:false,harvest:false,show:['means']},
};
export const button='Send the food';
export const settings=s=>shown([
 toggle('open','Road','Cut','Open'),
 toggle('means','Family means','None','Cash or relief'),
 toggle('harvest','Harvest elsewhere','Normal','Bigger'),
 options('fix','Remedy',['Bigger harvest','Cash','Safe passage','Official action']),
],s);
export function timeline(g,c){
 const chaining=c.fix==null,r=chaining?chain(c):mend(c);
 const open=chaining?c.open:c.problem!==1||c.fix===2;
 g.slab(-3.7,0,3,3.6,C.mist,.1);g.slab(3.7,0,3,3.6,C.blush,.1);
 const road=g.slab(0,0,4.6,1,C.grey,.08);
 const sacks=Array.from({length:c.harvest||c.fix===0?9:5},(_,i)=>{const o=g.group(-4.5+(i%3)*.8,.1,-1+Math.floor(i/3)*.9);g.box(o,.65,.55,.65,.2,g.mat(C.wood),0,.28,0);return o});
 g.person(3.2,.2,C.cyan);g.person(4.3,-.3,C.pink);
 g.label('Full market',-3.7,0,-3);g.label('Village',3.7,0,-3);
 const note=g.label('',0,0,-1.8),below=g.label('',0,0,3.6);
 const blocked=!open||(!chaining&&c.problem===2&&c.fix!==3);
 const first=chaining?'Grain is stacked in the market. The village is hungry.':'The village is hungry although food exists.';
 return steps(r,c.task?tasks[c.task].solved(c,c):r.reaches,first,[
  a=>{if(blocked){cross(g,0,.9,0,1.3);note.set(!open?'Road cut':'Officials block','bad')}else note.set('Road passable');
   return blocked?'Something stops lorries on the way.':'The way to the village is clear.'},
  a=>{const means=chaining?c.means:c.problem!==0||c.fix===1;below.set(means?'Families can get food':'No means to get food',means?'':'bad');return means?'The families can pay for food or receive it.':'The families cannot pay, and nothing is given to them.'},
  a=>{if(r.reaches){const to=[2.3,.1,.9];if(a)g.move(sacks[0],to,800,1.2);else sacks[0].position.set(...to)}else if(a)g.shake(sacks[0]);
   return r.reaches?'Food reaches the village.':'The market stays full and the village stays hungry.'},
 ],950);
}
export const miss={
 reach:(s,c)=>s.broken==='road'?'The road is still cut, so food cannot reach the village, whatever was harvested elsewhere.':'The families still have no means to get food, so a stocked market does not feed them.',
 mend:(s,c)=>c.fix===0?'A bigger harvest adds food far away and leaves the break in the chain as it was.':['Cash does not help where the break is not money.','Safe passage does not help where the road is not the break.','Official action on entry does not give a family money or make fighting stop.'][c.fix-1],
};
