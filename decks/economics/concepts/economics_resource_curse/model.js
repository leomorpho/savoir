// A boom can hurt through three channels: the currency, the budget, and the need for taxpayers.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {meter,cross,page} from '../../../../cards/parts.js';

// A boom year brings 4 coins of gas income and a bad year 1. Services cost 2.
export const fund=c=>{const saved=c.save==='save'?2:0,back=c.save==='save'&&c.rule?1:0;return {saved,paid:1+back}};
const CASES={currency:'Foreign buyers rush for gas and a local factory loses its orders abroad.',swing:'The gas price falls and a school budget is cut overnight.',tax:'The state barely needs taxes and its rulers ignore complaints.'};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fund:{
  make:r=>({task:'fund',school:pick(r,['schools','clinics']),save:'spend',rule:false,show:['save','rule']}),
  q:s=>'A gas boom pays for '+s.school+', which cost 2 coins a year. Keep them fully funded when the price falls.',
  solved:(s,c)=>fund(c).paid>=2,
  answer:()=>({save:'save',rule:true}),
  why:()=>'Saving part of the boom income helps only if the money is still there and paid out by the rule in a bad year.',
  real:'Urgent needs can justify investing more now. A fund is one way to limit exposure to price falls.'},
 channel:{
  make:r=>{const kase=pick(r,Object.keys(CASES));return {task:'channel',kase,channel:kase==='currency'?'swing':'currency',show:['channel']}},
  q:s=>CASES[s.kase]+' Which channel produces this?',
  solved:(s,c)=>c.channel===s.kase,
  answer:s=>({channel:s.kase}),
  why:s=>s.kase==='currency'?'Demand for gas raises demand for the currency. A dearer currency makes local goods cost more abroad.':s.kase==='swing'?'Spending tied to boom receipts cannot be kept up when those receipts drop.':'Rulers who need little tax from citizens have less reason to listen to them.',
  real:'These are risks, not a rule. Institutions in place before a find may block them.'},
};
export const miss={
 fund:(s,c)=>c.save==='spend'?'Each boom year is spent at once, so nothing is left when receipts fall and only 1 of the 2 coins is paid.':'Money was set aside, but officials ignored the rule and it was gone before the bad year.',
 channel:(s,c)=>c.channel===s.kase?'':c.channel==='currency'?'A stronger currency hits firms that sell abroad or compete with imports. It is not what this case describes.':c.channel==='swing'?'Price swings shake budgets from year to year. That is not the link this case describes.':'Needing fewer taxes changes how rulers answer to citizens. That is not what this case describes.',
};
export const figures={currency:{demand:'low',show:['demand']}};
export const button='Strike gas';
export const settings=s=>shown([
 choices('demand','Gas demand',{low:'Low',high:'High'}),
 choices('save','Boom income',{spend:'Spend all',save:'Save part'}),
 toggle('rule','Fund rule','Ignored','Followed'),
 choices('channel','Channel',{currency:'Strong currency',swing:'Price swing',tax:'Less need for tax'}),
],s);
const coin=(g,x,y,z)=>g.disc(x,y,z,.48,.24,C.gold);
export function timeline(g,c){
 if(c.task==='fund'){
  const v=fund(c),ok=v.paid>=2;
  const jar=g.slab(-3.2,-.5,2.6,2.6,C.pale);g.label('Fund',-3.2,0,-2.9);
  g.slab(2.9,-.5,3.4,2.6,C.mist);g.label(c.school==='schools'?'School':'Clinic',2.9,0,-2.9);
  const coins=[0,1,2,3].map(i=>coin(g,-1.2+i*.8,.2,3.4));
  const year=g.label('Boom year',0,0,5.2);
  return steps(v,ok,'Four coins arrive in a boom year. The services need two.',[
   a=>{
    coins.forEach((k,i)=>{const kept=i<v.saved;place(g,k,kept?-3.2:2.2+(i%2)*1.2,kept?.22+i*.26:.22+Math.floor(i/2)*.26,-.5,a)});
    return v.saved?'Two coins pay the services and two go into the fund.':'All four coins are spent, and services grow to match.';
   },
   a=>{
    year.set('Bad year');coins.forEach(k=>k.visible=false);
    coin(g,2.3,.22,-.5);
    if(v.saved&&!c.rule){cross(g,-3.2,1,-.5,1.4);return 'The price falls to one coin. The fund was already raided.'}
    return 'The price falls, and the gas brings only one coin.';
   },
   a=>{
    if(ok){const k=coin(g,-3.2,.5,-.5);place(g,k,3.5,.22,-.5,a);return 'One saved coin joins the income. The services stay paid.'}
    const x=cross(g,3.6,.8,-.5);if(a)g.shake(x);
    return 'Only one of the two coins is there, so services are cut.';
   },
  ],1300);
 }
 if(c.task==='channel'){
  const ok=c.channel===c.kase,xs={currency:-3.5,swing:0,tax:3.5};
  g.slab(0,-3,3,2.2,C.off,.3);g.label('Gas field',0,0,-4.9);
  for(const [k,n] of [['currency','Currency'],['swing','Price'],['tax','Taxes']]){g.slab(xs[k],1,2.7,2.4,C.mist);g.label(n,xs[k],0,3.1)}
  meter(g,-3.5,1,c.kase==='currency'?2:.6,C.purple,2.2);
  for(let i=0;i<4;i++){const h=i%2?.4:1.7;g.slab(-.75+i*.5,1,.35,.7,C.gold,c.kase==='swing'?h:.5)}
  g.person(3.5,1,c.kase==='tax'?C.off:C.green);
  return steps({},ok,'Read the case, then watch which route the chosen channel takes.',[
   a=>{g.link([0,-2],[xs[c.channel],-.1],C.blue,.28);return 'The chosen route leads from the gas field to one effect.'},
   a=>{const f=g.disc(xs[c.kase],2.4,1,.35,.25,ok?C.green:C.red);if(a)g.hop(f);return ok?'The route matches the harm in the case.':'The harm in the case sits elsewhere, at the red marker.'},
  ],1300);
 }
 const high=c.demand==='high';
 g.slab(-3.5,-2.4,2.6,2.4,C.off,.3);g.label('Gas',-3.5,0,-4.6);
 const money=meter(g,0,-2.4,.7,C.purple,2.4);g.label('Currency',0,0,-4.6);
 g.slab(3.3,2,2.8,2.4,C.mist);g.label('Buyer abroad',3.3,0,4.1);
 const crate=g.group(-3,0,2);g.box(crate,1.4,1.1,1.2,.08,g.mat(C.wood),0,.55,0);g.label('Factory goods',-3.2,0,4.1);
 return steps({},!high,'Watch the currency, then the price a foreign buyer sees.',[
  a=>{for(let i=0;i<(high?5:1);i++){const k=coin(g,-1.8,.2+i*.26,-2.4);if(a)g.hop(k)}if(a)money.to(high?2.2:.8,500);else money.to(high?2.2:.8,0);return high?'Buyers need the local money to pay for gas, so it gets dearer.':'Few buyers want gas, so the currency barely moves.'},
  a=>{
   if(high){cross(g,1.2,.9,2,1.2);if(a)g.shake(crate);return 'The same goods now cost more abroad. The buyer turns away and the factory loses the order.'}
   place(g,crate,3.3,.22,2,a);return 'The goods still look affordable abroad, so the buyer takes them.';
  },
 ],1400);
}
