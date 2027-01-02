// A condition withdraws money from those who miss it. Cash in a town with spare capacity raises sales.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';

export const meets=(goal,c)=>goal==='protect'?c.terms==='none':c.terms==='school';
export const sales=c=>c.shops==='spare'&&c.spent==='local';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 design:{
  make:r=>{const goal=pick(r,['protect','attend']);return {task:'design',goal,terms:goal==='protect'?'school':'none',show:['terms']}},
  q:s=>s.goal==='protect'?'The main goal is to keep protecting a girl even if she leaves school. Set the payment terms.':'The main goal is to give families a direct reason to keep girls attending. Set the payment terms.',
  solved:(s,c)=>meets(s.goal,c),
  answer:s=>({terms:s.goal==='protect'?'none':'school'}),
  why:s=>s.goal==='protect'?'A payment with no condition still reaches a family after the girl leaves school.':'A condition ties the money to attendance, which may encourage it, at a cost to those who leave.',
  real:'How much a condition adds over a clear message varies by setting.'},
 town:{
  make:r=>({task:'town',town:pick(r,['A market town','A fishing town']),shops:'full',spent:'away',show:['shops','spent']}),
  q:s=>s.town+' receives cash. Set up a case where neighbours’ sales and income rise with little pressure on prices.',
  solved:(s,c)=>sales(c),
  answer:()=>({shops:'spare',spent:'local'}),
  why:()=>'Money spent locally reaches neighbours, and firms with spare capacity can answer with more goods.',
  real:'Where producers are already flat out, the same money is more likely to push prices up.'},
};
export const miss={
 design:(s,c)=>s.goal==='protect'?'With the condition, the payment stops when the girl leaves school, just when she may need it.':'With no condition, the money arrives whether she attends or not, so it gives no direct reason to stay.',
 town:(s,c)=>c.spent==='away'?'The money is spent elsewhere, so neighbouring shops see little of it.':'Local shops are already full, so extra demand mainly bids up prices.',
};
export const figures={ledger:{terms:'school',show:['terms']}};
export const button='Send the payment';
export const settings=s=>shown([
 choices('terms','Payment needs',{school:'Attendance',none:'No condition'}),
 choices('shops','Local shops',{full:'Flat out',spare:'Room to grow'}),
 choices('spent','Spent',{away:'Elsewhere',local:'Locally'}),
],s);
const coin=(g,x,y,z)=>g.disc(x,y,z,.45,.24,C.gold);
export function timeline(g,c){
 if(c.task==='town'){
  const ok=sales(c);
  g.slab(-3.6,-.5,2.6,2.6,C.mint);g.person(-3.6,-.5,C.purple);g.label('Family',-3.6,0,-2.8);
  g.slab(.8,-.5,3,2.6,C.pale);g.person(1.8,-.5,C.cyan);g.label('Neighbour shop',.8,0,-2.8);
  const k=coin(g,-2.8,.3,.4);
  const tag=g.label('Price: 2',2.8,0,3.4);
  const stock=i=>g.box(g.group(-.2+(i%3)*.8,.22,2+Math.floor(i/3)*.9),.55,.55,.55,.06,g.mat(C.wood),0,.28,0);
  for(let i=0;i<3;i++)stock(i);
  g.label('Goods',0,0,4.9);
  return steps({},ok,'A family gets cash. Watch where it goes and what the shop can supply.',[
   a=>{place(g,k,c.spent==='local'?.4:5,.3,c.spent==='local'?-.2:3.2,a);return c.spent==='local'?'The family spends the money at a neighbour’s shop.':'The money is spent far from the town.'},
   a=>{
    if(c.spent!=='local'){return 'The shop sells no more, and prices stay put.'}
    if(c.shops==='spare'){for(let i=3;i<6;i++){stock(i);}return 'The shop makes and sells more. Its income rises and prices barely move.'}
    tag.set('Price: 3');if(a)g.shake(k);
    return 'The shop cannot supply more, so the extra money mostly raises the price.';
   },
  ],1300);
 }
 const task=!!c.task,ok=task?meets(c.goal,c):c.terms==='none';
 const book=page(g,2.6,1.4,-1,C.white,{w:3,h:2.6,lines:4});g.label('Household ledger',2.6,0,1);
 const girl=g.person(-3,-1,C.purple);
 g.slab(-3,-1,2.6,2.4,C.pale);g.label('School',-3,0,-3.4);
 const k=coin(g,-1,.2,3.4);g.label('Next payment',-1,0,5);
 return steps({},ok,'A payment is due. Then the girl leaves school.',[
  a=>{place(g,girl,-3.6,.22,2.8,a);return 'She leaves school. This may be when the family most needs help.'},
  a=>{
   if(c.terms==='none'){place(g,k,2.6,.2,1.9,a);return task&&c.goal==='attend'?'The money still arrives, so leaving school cost the family nothing.':'With no condition, the next payment still reaches the household.'}
   const x=cross(g,.4,.9,3.4,1.3);if(a)g.shake(x);
   return task&&c.goal==='attend'?'The money stops, which is the reason the family was given to keep her in school.':'The condition is broken, so the payment stops just when she leaves.';
  },
 ],1400);
}
