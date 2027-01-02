import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// A bounty on tails lets catchers release the rat to breed. A bounty on whole rats removes it.
export function rats({pay,n=6}){
 return {paid:pay==='tail'?n:n-2,left:pay==='tail'?n+2:2};
}
// Days a household drives in a five day week.
export function driving({ban,car}){
 const days=ban==='none'?5:car==='second'?5:4;
 return {days,dirtier:ban==='plate'&&car==='second'};
}
export const tasks={
 rats:{
  make(r){return {task:'rats',pay:'tail',n:pick(r,[5,6,7]),show:['pay']}},
  q:()=>'A city wants fewer rats. Choose what to pay for.',
  solved:(s,c)=>rats(c).left<c.n,
  answer:()=>({pay:'rat'}),
  why:()=>'A whole rat cannot be handed in and also breed. A tail can be taken while the rat lives on.',
  real:'Before paying for a stand-in, ask for the cheapest way to earn it.'},
 ban:{
  make(r){return {task:'ban',ban:'none',car:pick(r,['second','one']),n:pick(r,[1,2]),show:['ban','car']}},
  q:()=>'A city wants less driving. Set the rule and the household’s options so driving days actually fall.',
  solved:(s,c)=>driving(c).days<5,
  answer:()=>({ban:'plate',car:'one'}),
  why:()=>'A ban on one plate cuts a day only when no second car with another plate is available.',
  real:'An old second car may pollute more than the one it stands in for.'},
};
export const miss={
 rats:(s,c)=>'A tail can be collected while the rat goes free, so tails pile up and the field holds '+rats(c).left+' rats.',
 ban:(s,c)=>c.ban==='none'?'Without a ban nothing limits driving, whatever cars the household owns.':'The household buys a second plate and drives all five days, possibly in an older, dirtier car.',
};
export const figures={bounty:{pay:'tail',n:6,show:['pay']}};
export const button='Start the rule';
export const settings=s=>shown([
 choices('pay','City pays for',{tail:'A tail',rat:'A whole rat'}),
 choices('ban','Weekday ban',{none:'None',plate:'By plate'}),
 choices('car','Household',{one:'One car only',second:'Can buy another'}),
],s);

export function timeline(g,c){
 if(c.task==='ban'){
  const r=driving(c);
  g.link([-5,0],[5,0],C.steel,2);
  const car=(x,z,col)=>{const o=g.group(x,0,z);g.box(o,1.5,.5,.9,.1,g.mat(col),0,.5,0);g.box(o,.8,.4,.8,.1,g.mat(C.white),0,.9,0);for(const d of [-.5,.5])for(const e of [-.45,.45])g.box(o,.3,.3,.15,.05,g.mat(C.dark),d,.2,e);return o};
  const first=car(-3.4,-2.6,C.blue);
  g.label('Home',-3.4,0,-4.6);
  const days=['Mo','Tu','We','Th','Fr'].map((d,i)=>{const t=g.slab(-3.6+i*1.8,3,1.4,1.4,C.mist);g.label(d,-3.6+i*1.8,0,4.7);return t});
  const count=g.label('',2.5,0,-3,'pill');
  return steps(r,tasks.ban.solved(c,c),'Watch which weekdays the household still drives.',[
   a=>{if(c.car==='second'&&c.ban==='plate'){const o=car(3.4,-4.6,C.brown);if(a)g.hop(o)}return c.ban==='none'?'There is no ban.':c.car==='second'?'The household buys a cheap old car with another plate.':'The ban parks the only car on Wednesday.'},
   a=>{days.forEach((t,i)=>{const off=r.days<5&&i===2;t.m.color.set(off?C.green:i===2&&r.dirtier?C.red:C.gold);if(a&&!off)g.hop(t)});return r.days<5?'Wednesday stays empty.':r.dirtier?'On Wednesday the old car goes out instead.':'A car goes out all five days.'},
   ()=>{count.set(r.days+' driving days');return r.days<5?'Driving fell by a day.':'Driving did not fall. The aim is not met.'},
  ],1100);
 }
 const r=rats(c);
 g.slab(-1.2,0,6.8,6,C.mint);
 const field=[];
 const rat=(x,z,a)=>{const o=g.group(x,.3,z);g.box(o,.7,.4,.45,.2,g.mat(C.mute),0,0,0);const tail=g.box(o,.6,.1,.1,.04,g.mat(C.pink),-.65,0,0);o.tail=tail;if(a)g.hop(o);return o};
 for(let i=0;i<c.n;i++)field.push(rat(-3.5+(i%3)*2,-1.9+Math.floor(i/3)*1.6));
 g.slab(4,-2.6,2,2.2,C.wood,.9);g.label('City counter',3.8,0,-4.8);
 const paid=g.label('Paid for 0',3.9,0,.6,'pill'),count=g.label(c.n+' rats in field',-1.2,0,4.6,'pill');
 const events=[
  a=>{
   if(c.pay==='tail')field.forEach((o,i)=>{o.tail.visible=false;const t=g.box(g.root,.5,.12,.12,.04,g.mat(C.pink),3.5+(i%2)*.8,1,-3.2+Math.floor(i/2)*.4);if(a)g.hop(t)});
   else field.slice(2).forEach((o,i)=>place(g,o,3.4+(i%2)*.9,1.2,-3.2+Math.floor(i/2)*.7,a));
   return c.pay==='tail'?'Catchers cut off tails and let the rats go.':'Catchers bring in whole rats.';
  },
  ()=>{paid.set('Paid for '+r.paid);return 'The city’s count rises to '+r.paid+'.'},
  a=>{if(c.pay==='tail'){rat(-3.5,2,a);rat(-1.5,2,a)}count.set(r.left+' rats in field',"pill "+(r.left<c.n?'green':'bad'));return c.pay==='tail'?'The tailless rats breed. More tails to sell.':'Fewer rats remain to breed.'},
  ()=>r.left<c.n?'The count and the aim now move together.':'The count rose while the aim got worse.',
 ];
 return steps(r,c.task?tasks.rats.solved(c,c):r.left<c.n,'Watch two numbers: what the city pays for, and the rats left.',events,1100);
}
