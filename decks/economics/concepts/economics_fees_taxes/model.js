// Recurring charges and taxes over thirty years, in steps of ten. Pure rules, then the columns.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const RETURN=.07,CHEAP=.002,YEARS=[0,10,20,30];
// A fund earns gross and charges fee every year. paid adds up the fees actually charged; lost is growth they would have earned.
export function funds({extra,edge=0}){
 return YEARS.map(n=>{
  let v=100,paid=0;
  for(let y=0;y<n;y++){v*=1+RETURN+edge;const f=v*(CHEAP+extra);v-=f;paid+=f}
  const cheap=100*((1+RETURN)*(1-CHEAP))**n;
  let cheapPaid=0,w=100;for(let y=0;y<n;y++){w*=1+RETURN;cheapPaid+=w*CHEAP;w*=1-CHEAP}
  const more=Math.max(0,paid-cheapPaid);
  return {years:n,cheap,dear:v,more,lost:Math.max(0,cheap-v-more)};
 });
}
// Taxed every year at rate, or only once at the end at exit. Both start with $100.
export function accounts({rate=.25,exit=.25,years}){
 const yearly=100*(1+RETURN*(1-rate))**years,balance=100*(1+RETURN)**years;
 const owed=(balance-100)*exit;
 return {yearly,balance,owed,spend:balance-owed};
}
const FEES=[.005,.01,.02];
const highest=edge=>FEES.filter(extra=>funds({extra,edge}).at(-1).dear>funds({extra:0}).at(-1).cheap).at(-1);
export const tasks={
 fee:{
  make:r=>{const edge=pick(r,[.006,.011,.022]);return {task:'fee',edge,extra:edge>.02?.005:.02,show:['extra']}},
  q:s=>'A costlier fund earns '+(s.edge*100).toFixed(1)+'% more a year before fees than a cheap one. Find the largest extra fee that still leaves you with more after 30 years.',
  solved:(s,c)=>c.extra===highest(c.edge),
  answer:s=>({extra:highest(s.edge)}),
  why:()=>'The higher return helps only while it beats the extra fee, which is charged every year and compounds too.',
  real:'A better record before costs can still leave less to the saver.'},
 defer:{
  make:r=>({task:'defer',rate:.2,exit:.2,years:pick(r,[5,35]),want:pick(r,['defer','yearly']),show:['exit','years']}),
  q:s=>'Yearly tax is 20%. With a higher tax at the end, find a case where '+(s.want==='defer'?'deferring still leaves more to spend.':'paying each year leaves more to spend.'),
  solved:(s,c)=>c.exit>c.rate&&(accounts(c).spend>accounts(c).yearly)===(c.want==='defer'),
  answer:s=>({exit:.3,years:s.want==='defer'?35:5}),
  why:s=>s.want==='defer'?'Money not yet taxed keeps earning. Over a long span that outweighs a somewhat higher final rate.':'Over a short span the untaxed money earns too little to repay the higher final rate.',
  real:'Real accounts may tax withdrawals or give deductions, so this simple example cannot rank every account.'},
};
export const figures={
 fee:{extra:.01,show:['extra']},
 tax:{tax:true,rate:.25,exit:.25,years:30,when:'yearly',show:['when']},
};
export const button='Let it grow';
export const settings=s=>shown([
 ['extra','Extra fee',[[.005,'0.5% a year'],[.01,'1% a year'],[.02,'2% a year']]],
 ['when','Tax taken',[['yearly','Each year'],['end','At the end']]],
 ['exit','Tax at end',[[.2,'20%'],[.3,'30%'],[.4,'40%']]],
 ['years','Years',[[5,'5'],[35,'35']]],
],s);
export function timeline(g,c){
 const task=tasks[c.task];
 let panels,max,first,captions,verdict,ok;
 if(c.tax){
  const rows=YEARS.map(years=>({years,...accounts({...c,years})})),last=rows.at(-1);
  const end=c.when==='end';
  panels=[{title:'You can spend',cols:rows.map(x=>({parts:[[end?x.spend:x.yearly,C.green]],text:money(end?x.spend:x.yearly)}))},
   {title:'Balance shown',cols:rows.map(x=>({parts:end?[[x.spend,C.green],[x.owed,C.gold]]:[[x.yearly,C.green]],text:money(end?x.balance:x.yearly)}))}];
  max=accounts({...c,years:30}).balance;
  first='$100 earns 7% a year, taxed at 25%. Guess what is yours to spend.';
  captions=rows.slice(1).map(x=>'After '+x.years+' years: '+(end?'a tax bill of '+money(x.owed)+' is still waiting.':'tax has already left each year.'));
  verdict=end?'You can spend '+money(last.spend)+'. Part of the '+money(last.balance)+' balance was never yours.':'You can spend '+money(last.yearly)+'. Deferring would have left '+money(last.spend)+'.';
  ok=end?last.spend>=last.yearly:false;
 }else if(c.task==='defer'){
  const rows=[0,1,2,3].map(i=>({years:Math.round(c.years*i/3),...accounts({...c,years:Math.round(c.years*i/3)})})),last=rows.at(-1);
  panels=[{title:'Taxed yearly',cols:rows.map(x=>({parts:[[x.yearly,C.mute]],text:money(x.yearly)}))},
   {title:'Deferred, after tax',cols:rows.map(x=>({parts:[[x.spend,C.green],[x.owed,C.gold]],text:money(x.spend)}))}];
  max=last.balance;
  first='Gold is tax still owed. Both start with $100 and earn 7%.';
  captions=rows.slice(1).map(x=>'Year '+x.years+': yearly '+money(x.yearly)+', deferred '+money(x.spend)+' after tax.');
  verdict=last.spend>last.yearly?'Deferring leaves more to spend.':'Paying each year leaves more to spend.';
  ok=task.solved(c,c);
 }else{
  const rows=funds(c),last=rows.at(-1);
  panels=[{title:'Cheap fund',cols:rows.map(x=>({parts:[[x.cheap,C.green]],text:money(x.cheap)}))},
   // The gap splits into fees and lost growth only when both earn the same before fees.
   {title:'Costlier fund',cols:rows.map(x=>({parts:c.edge?[[x.dear,C.blue]]:[[x.dear,C.blue],[x.more,C.gold],[x.lost,C.red]],text:money(x.dear)}))}];
  max=Math.max(last.cheap,last.dear,c.edge?0:last.dear+last.more+last.lost);
  first=c.edge?'The costlier fund earns more before fees. Guess which one keeps more.':'Same return before fees. Gold is extra fees, red is lost growth.';
  captions=rows.slice(1).map(x=>'Year '+x.years+(c.edge?': cheap '+money(x.cheap)+', costlier '+money(x.dear)+'.':': extra fees '+money(x.more)+', lost growth on them '+money(x.lost)+'.'));
  verdict='The costlier fund has '+money(last.dear)+', the cheap one '+money(last.cheap)+'.';
  ok=task?task.solved(c,c):last.dear>=last.cheap;
 }
 return run(g,{panels,max,first,captions,verdict,ok,result:{}});
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fee:(s,c)=>{
  const {dear,cheap}=funds(c).at(-1);
  return dear<cheap?'This extra fee costs more than the higher return brings. After 30 years you have '+money(dear)+', not the '+money(cheap)+' of the cheap fund.'
   :'You still end ahead with '+money(dear)+', but a larger extra fee would leave you ahead too. The question asks for the largest one.';
 },
 defer:(s,c)=>c.exit<=c.rate?'The tax at the end is 20%, the same as the yearly tax. The question asks for a case with a higher tax at the end.'
  :c.want==='defer'?'Over only '+c.years+' years the untaxed money earns too little to repay the higher tax at the end, so paying each year leaves more.'
  :'Over '+c.years+' years the untaxed money earns so much that deferring still leaves more, even after the higher tax at the end.',
};
