import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Rent and food are paid in local money. The loan is in dollars, so its local cost follows the exchange rate.
export function ledger({rate}){
 return {rent:4,food:3,loan:rate==='halved'?4:2};
}
// A haircut's price follows wages, which follow what the country's factories can produce.
export function barber({factory,speed,base=2}){
 const wage=factory==='high'?2:1;
 return {price:base*wage,faster:speed==='faster'};
}
export const tasks={
 convert:{
  make(r){const goal=pick(r,['debt','living']);return {task:'convert',goal,measure:goal==='debt'?'parity':'market',rate:'held',show:['measure','rate']}},
  q:s=>s.goal==='debt'?'A government owes dollars and its currency halves. Pick the conversion that shows the repayment problem.':'Compare living standards between two countries. Pick the conversion that fits the question.',
  solved:(s,c)=>s.goal==='debt'?c.measure==='market'&&c.rate==='halved':c.measure==='parity',
  answer:s=>s.goal==='debt'?{measure:'market',rate:'halved'}:{measure:'parity'},
  why:s=>s.goal==='debt'?'Dollars are bought at the market rate, and a halved currency doubles the local cost.':'Parity compares what money buys at home, which is what living standards turn on.',
  real:'Parity rests on price surveys that get revised.'},
 haircut:{
  make(r){return {task:'haircut',factory:'low',speed:pick(r,['same','faster']),base:pick(r,[2,3]),show:['factory','speed']}},
  q:()=>'Make haircuts dearer in this country without the barber cutting any faster.',
  solved:(s,c)=>c.factory==='high'&&c.speed==='same',
  answer:()=>({factory:'high',speed:'same'}),
  why:()=>'More productive factories raise wages across the country, so the barber’s pay and price rise too.',
  real:'A haircut cannot be imported to even out the price.'},
};
export const miss={
 convert:(s,c)=>s.goal==='debt'?c.measure==='parity'?'Parity shows what money buys at home. It does not show how many dollars that money buys.':'The currency has not moved yet, so the dollar bill costs what it did. Let it fall and look again.':'A market rate swings with currency trading, so it can misstate what people buy at home.',
 haircut:(s,c)=>c.speed==='faster'?'The barber now cuts faster, but the question asks for dearer haircuts without that.':'Factories are no more productive, so wages and the haircut price stay low.',
};
export const figures={book:{rate:'held',measure:'market',show:['rate']}};
export const button='Update the ledger';
export const settings=s=>shown([
 choices('rate','Currency value',{held:'Holds',halved:'Halves'}),
 choices('measure','Convert by',{market:'Market rate',parity:'Parity'}),
 choices('factory','Factories make',{low:'Little',high:'Much'}),
 choices('speed','Barber speed',{same:'Same',faster:'Faster'}),
],s);

export function timeline(g,c){
 if(c.task==='haircut'){
  const r=barber(c);
  const machine=g.slab(-3,-2.6,3.4,2,C.steel,1.1);g.label('Factories',-3,0,-5.2);
  for(let i=0;i<2;i++)g.disc(-3.8+i*1.4,1.1,-2.6,.4,.3,C.dark);
  g.person(3,-2.6,C.purple);g.slab(3,-1,1.4,.6,C.white,.5);g.label('Barber',3,0,-5.2);
  const wageL=g.label('Wage '+1,-3,0,4.6,'pill'),price=g.label('Haircut '+c.base,3,0,4.6,'pill');
  const coin=(x,n,a)=>{for(let i=0;i<n;i++){const o=g.disc(x,i*.2,1.8,.7,.16,C.gold);if(a)g.hop(o)}};
  coin(-3,1);coin(3,c.base);
  return steps(r,tasks.haircut.solved(c,c),'Watch factory output, then wages, then the barber’s price.',[
   a=>{if(c.factory==='high'){for(let i=0;i<4;i++){const o=g.slab(-1.2+i*.6,-1.2,.45,.45,C.cyan,.4);if(a)g.hop(o)}}return c.factory==='high'?'Factories become far more productive.':'Factories produce little per worker.'},
   a=>{if(c.factory==='high')coin(-3,2,a);wageL.set('Wage '+(c.factory==='high'?2:1));return c.factory==='high'?'Wages across the country rise.':'Wages stay low across the country.'},
   a=>{if(c.factory==='high'){for(let i=c.base;i<r.price;i++){const o=g.disc(3,i*.2,1.8,.7,.16,C.gold);if(a)g.hop(o)}}price.set('Haircut '+r.price);return c.speed==='faster'?'The barber cuts faster, but wages still set the price.':c.factory==='high'?'The barber must be paid more, so a haircut costs more.':'A haircut stays cheap.'},
  ],1200);
 }
 const r=ledger(c);
 const rows=[['Rent',r.rent,C.blue,-2.4],['Food',r.food,C.cyan,.4],['Loan in $',2,C.red,3.2]];
 const blocks=rows.map(([name,n,col,z])=>{g.label(name,-4.2,0,z);const a=[];for(let i=0;i<n;i++)a.push(g.slab(-2+i*1.1,z,.9,1.1,col,.4));return a});
 const rate=g.label('Rate holds',2.6,0,-5,'pill');
 const use=g.label('',3.2,0,.4);
 return steps(r,c.task?tasks.convert.solved(c,c):c.rate==='held','Each block is a local money cost. Watch which rows change with the currency.',[
  ()=>{rate.set(c.rate==='halved'?'Currency halves':'Currency holds','pill '+(c.rate==='halved'?'bad':''));return c.rate==='halved'?'The currency loses half its market value.':'The currency holds its value.'},
  a=>{if(c.rate==='halved')for(let i=2;i<4;i++){const o=g.slab(-2+i*1.1,3.2,.9,1.1,C.red,.4);if(a)g.hop(o)}return c.rate==='halved'?'The dollar loan now takes twice the local money. Rent and food barely move.':'All three rows stay as they were.'},
  ()=>{if(c.task){use.set(c.measure==='market'?'Market rate':'Parity','pill blue')}return c.measure==='parity'?'Parity compares what money buys at home.':'The market rate says what the money buys abroad.'},
 ],1200);
}
