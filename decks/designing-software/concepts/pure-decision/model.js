// A discount rule runs at checkout and again later, for the same order. def: where its day comes from.
// 'clock': it reads the clock itself | 'today': the caller passes today in | 'order': the caller passes the order's day.
// placed: the day of the order, Tue (2 coins off) or Fri. again: the rule runs again on the same day or the other day.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,page} from '../../../../cards/parts.js';
export const FULL=5,OFF=2;
const price=day=>day==='Tue'?FULL-OFF:FULL;
const other=day=>day==='Tue'?'Fri':'Tue';
export function run({def,placed,again='other'}){
 const later=again==='same'?placed:other(placed),first=price(placed),second=price(def==='order'?placed:later);
 return {later,first,second,same:first===second,testable:def!=='clock'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const day=d=>d==='Tue'?'Tuesday':'Friday';
export const tasks={
 fix:{
  make:r=>({task:'fix',placed:pick(r,['Tue','Fri']),def:pick(r,['clock','today']),show:['def']}),
  q:s=>'Tuesday orders get '+OFF+' coins off. A '+day(s.placed)+' order is checked again on '+day(other(s.placed))+'. Set up the rule so that:',
  goals:[
   {t:'the second run gives the same price',ok:c=>run(c).same},
   {t:'a test can choose the day without changing a clock',ok:c=>run(c).testable}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'order'}),
  why:()=>'The rule is about the day of the order, so that day is its input. Then every run of the same order decides the same, on any day, and a test can pass any day it likes.',
  real:'Pass the facts the rule is about as values: the order, the price list, the moment that counts.'},
 break:{
  make:r=>({task:'break',placed:pick(r,['Tue','Fri']),def:'order',again:'same',show:['def','again']}),
  q:s=>'Tuesday orders get '+OFF+' coins off. Make two runs for one '+day(s.placed)+' order give different prices.',
  solved:(s,c)=>!run(c).same,
  answer:()=>({def:'clock',again:'other'}),
  why:()=>'A rule that takes today’s date, from a clock or from its caller, decides differently once the day changes. Run it again the same day and the fault stays hidden.',
  real:'Such a fault passes every test on the day it is written and shows up later.'},
};
export const figures={shop:{def:'clock',placed:'Tue',show:['def']}};
export const button='Run it twice';
export const settings=s=>shown([
 choices('def','The rule’s day',{clock:'Reads the clock',today:'Caller passes today',order:'Caller passes order day'}),
 choices('again','Run again',{same:'Same day',other:'3 or 4 days later'})
],s);

// Back: today's calendar on the left, the order on the right. Middle: the rule. Front: the two prices it gave.
export function timeline(g,c){
 const r=run(c),CAL=[-3,-2.6],ORD=[3,-2.6],RULE=[0,-1];
 const cal=page(g,CAL[0],1,CAL[1],C.white,{w:1.7,h:1.8});
 brick(g,CAL[0],1.82,CAL[1]+.05,1.72,.34,.2,C.brown);
 const today=g.label('Today: '+c.placed,CAL[0],0,CAL[1]+1.7);
 brick(g,ORD[0],.6,ORD[1],1.7,1.2,1.4,C.wood);
 brick(g,ORD[0],1.22,ORD[1],.34,.06,1.42,C.brown);
 g.label('Order: '+c.placed,ORD[0],0,ORD[1]+1.7);
 const rule=brick(g,RULE[0],.7,RULE[1],2.2,1.4,1.6,C.sky);
 brick(g,RULE[0],1.44,RULE[1],1.2,.1,.3,C.dark);
 g.label('Discount rule',0,0,RULE[1]-3.2);
 const day=(from,col,a)=>{
  const p=page(g,from[0],1,from[1]+.3,col,{w:.8,h:.9});
  place(g,p,RULE[0],.75,RULE[1]+1.05,a);
  return p;
 };
 let slip;
 const feed=a=>{
  if(slip)g.remove(slip);
  if(c.def==='clock'){g.link(CAL,RULE,C.blue,.26);cal.m.color.set(C.sky);if(a)g.hop(cal)}
  else slip=day(c.def==='today'?CAL:ORD,c.def==='today'?C.white:C.wood,a);
  if(a)g.hop(rule);
 };
 const stack=(x,n,col,a)=>{
  for(let i=0;i<n;i++){const d=g.disc(RULE[0],1.6,RULE[1],.8,.24,col);place(g,d,x,.02+i*.42,3.6,a)}
 };
 const got=c.def==='clock'?'reads the clock':c.def==='today'?'is handed today':'is handed the order’s day';
 const ok=c.task?tasks[c.task].solved(c,c):r.same&&r.testable;
 return steps(r,ok,'Tuesday orders get '+OFF+' coins off. Watch which day reaches the rule.',[
  a=>{
   feed(a);stack(-2.4,r.first,C.gold,a);
   g.label('Checkout: '+r.first,-2.4,0,5.7);
   return 'At checkout on '+day_(c.placed)+', the rule '+got+'. The price is '+r.first+' coins.';
  },
  a=>{
   today.set('Today: '+r.later);if(a)g.hop(cal);
   if(slip){g.remove(slip);slip=null}
   return r.later===c.placed?'Later the same day, support checks the price with the same rule.'
    :'Days pass. It is '+day_(r.later)+', and support checks this order with the same rule.';
  },
  a=>{
   feed(a);stack(2.4,r.second,r.same?C.green:C.red,a);
   g.label('Again: '+r.second,2.4,0,5.7);
   if(!r.same)return 'It now says '+r.second+', not '+r.first+'. '+(c.def==='clock'?'The rule took its day from the clock, not from the order.':'Passing a value in was not enough: it was the wrong day.');
   if(c.def==='order')return 'Same order, same day passed in, same price: '+r.second+'. A test can pass any day too.';
   return 'Same price today, but only because the day did not change. '+(c.def==='clock'?'A test cannot set this day.':'');
  },
 ],1200);
}
function day_(d){return d==='Tue'?'Tuesday':'Friday'}
export const miss={
 fix:(s,c)=>{const r=run(c);
  if(r.same)return '';
  return c.def==='clock'?'The rule read the clock, so the check used '+day(r.later)+' instead of the day of the order. A test cannot choose that day either.'
   :'The day was passed in, but it was today, not the day of the order. The second run used '+day(r.later)+' and gave another price.';
 },
 break:(s,c)=>{const r=run(c);
  if(r.same)return c.def==='order'?'The rule was handed the day of the order, which never changes. Both runs gave the same price.'
   :'Both runs happened on the same day, so today was the same day both times. The fault stayed hidden.';
  return '';
 },
};
