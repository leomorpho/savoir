import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const real=({rate,inflation})=>rate-inflation;
export const tasks={
 account:{
  make(r){const goal=pick(r,['more','less']);return {task:'account',goal,rate:goal==='more'?2:5,inflation:goal==='more'?7:0,show:['rate','inflation']}},
  q:s=>s.goal==='more'?'Find an account and price rise where your savings buy more than before.':'Find a case where the balance grows but buys less than before.',
  solved:(s,c)=>s.goal==='more'?real(c)>0:real(c)<0,
  answer:s=>s.goal==='more'?{rate:5,inflation:0}:{rate:2,inflation:7},
  why:s=>s.goal==='more'?'The interest must be above the price rise. Then the extra money buys more than before.':'Prices rising faster than the interest beat the bigger balance.',
  real:'Subtracting inflation is a quick guide. Large rates and tax widen the gap.'},
 loan:{
  make(r){return {task:'loan',rate:pick(r,[5,6,8]),inflation:2,show:['inflation']}},
  q:s=>'You borrow at '+s.rate+'% and your pay follows prices. Choose the price rise that makes this cheap borrowing.',
  solved:(s,c)=>real(c)<0,
  answer:()=>({inflation:10}),
  why:s=>'Prices rising 10% beat the '+s.rate+'% rate, so the money you repay buys less than what you borrowed.',
  real:'A high stated rate can still be a negative real rate.'},
};
export const miss={
 account:(s,c)=>'At '+c.rate+'% interest and '+c.inflation+'% price rise, buying power changes by about '+real(c)+'%. Judge the result after prices.',
 loan:(s,c)=>'Prices rise '+c.inflation+'%, not above the '+c.rate+'% rate, so what you repay buys at least as much as what you borrowed.',
};
export const figures={jar:{rate:5,inflation:7,show:['inflation']}};
export const button='Wait a year';
export const settings=s=>shown([
 ['rate','Account pays',[[2,'2%'],[5,'5%']]],
 ['inflation','Prices rise',s.task==='loan'?[[2,'2%'],[5,'5%'],[10,'10%']]:s.task==='account'?[[0,'0%'],[3,'3%'],[7,'7%']]:[[0,'0%'],[5,'5%'],[7,'7%']]],
],s);

export function timeline(g,c){
 const r=real(c),loan=c.task==='loan';
 const basket=(x,n,col)=>{for(let i=0;i<n;i++){g.box(g.root,.55,.55,.55,.14,g.mat(col),x-1.2+(i%4)*.8,.4,.8+Math.floor(i/4)*.8)}};
 if(loan){
  g.slab(-2.9,2,4,3,C.mist);g.slab(2.9,2,4,3,C.mist);
  g.label('Borrowed buys',-2.9,0,4.8);
  const after=g.label('Repaid buys ?',2.9,0,4.8);
  g.person(-2.9,-3,C.blue);g.person(2.9,-3,C.purple);g.label('Borrower',-2.9,0,-5.2);g.label('Lender',2.9,0,-5.2);
  basket(-2.9,10,C.sky);
  const coin=g.ball(2.9,2,-3,C.gold,.45);
  const n=Math.max(1,10+Math.round(r));
  return steps({real:r},tasks.loan.solved(c,c),'Count what the money buys when borrowed, then when it is paid back.',[
   a=>{place(g,coin,-2.9,2,-3,a);return 'The lender hands over money that buys 10 goods today.'},
   a=>{place(g,coin,2.9,2,-3,a);return 'A year later the borrower repays with '+c.rate+'% added.'},
   ()=>{basket(2.9,Math.min(n,16),C.gold);after.set('Repaid buys '+n);return 'Prices rose '+c.inflation+'%, so the repayment buys about '+n+' goods.'},
   ()=>r<0?'The lender gets back less buying power. This loan was cheap.':'The lender gets back as much or more. This loan was not cheap.',
  ],1100);
 }
 // A jar holds coins. A basket holds the goods that money can buy.
 g.disc(-3,0,-2.4,1.5,.3,C.sky);
 const coin=i=>g.disc(-3,.3+i*.17,-2.4,.8,.14,C.gold);
 for(let i=0;i<10;i++)coin(i);
 const money=g.label('Balance 100',-3,0,-5.4,'pill');
 g.slab(2.4,1.4,4.4,3.4,C.wood,.3);
 const buys=g.label('Buys 10',2.4,0,4.6,'pill');
 const prices=g.label('Prices',2.4,0,-2.6);
 const now=Math.max(0,10+r);
 const goods=[];
 for(let i=0;i<16;i++){const o=g.box(g.root,.6,.6,.6,.15,g.mat(C.sky),1+(i%4)*.9,.65,.2+Math.floor(i/4)*.85);o.visible=i<10;goods.push(o)}
 return steps({real:r},c.task?tasks.account.solved(c,c):r>0,'The balance and the goods it can buy may move in opposite directions.',[
  a=>{for(let i=0;i<Math.round(c.rate/2);i++){const o=coin(10+i);if(a)g.hop(o)}money.set('Balance '+(100+c.rate));return 'The account adds '+c.rate+'. The balance grows.'},
  ()=>{prices.set('Prices +'+c.inflation+'%','pill gold');return 'Meanwhile prices rise by '+c.inflation+'%.'},
  a=>{goods.forEach((o,i)=>{o.visible=i<now;if(a&&i>=10&&i<now)g.hop(o)});buys.set('Buys about '+now,'pill '+(r>0?'green':'bad'));return 'Each block is a share of your shopping. Now about '+now+' of them, shown to scale of 1% each.'},
  ()=>r>0?'You can buy more: about '+r+'% after prices.':r<0?'You can buy less: about '+(-r)+'% after prices, despite the bigger balance.':'You can buy about the same.',
 ],1100);
}
