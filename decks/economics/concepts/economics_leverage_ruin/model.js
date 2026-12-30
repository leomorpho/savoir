// A borrowed investment on a path of prices. The lender sells when the owner's share gets too small. Pure rules, then the columns.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
// The lender sells once your own money is under a fifth of what the asset is worth.
const MINIMUM=.2,END=110;
// In steps, no fall is bigger than 18%, so the lender can always sell for more than the loan.
export function prices(trough,gap){
 const path=[100];
 if(!gap)while(path.at(-1)*.82>trough)path.push(path.at(-1)*.82);
 return [...path,trough,END];
}
// debt: borrowed money out of the $100 bought. gap: the price drops to the bottom in one jump, so no sale can happen earlier.
export function sim({debt,trough,gap=false}){
 const path=prices(trough,gap),steps=[];
 let sold=null;
 path.forEach((price,i)=>{
  if(sold===null&&i&&debt&&(price-debt)/price<MINIMUM)sold={step:i,left:price-debt};
  steps.push({price,own:sold?sold.left:price-debt});
 });
 const own=100-debt,end=steps.at(-1).own;
 return {steps,path,sold,own,end,change:(end-own)/own,owes:Math.max(0,-end)};
}
const AMOUNTS=[0,40,50,75];
const most=trough=>AMOUNTS.filter(debt=>!sim({debt,trough}).sold).at(-1);
const least=trough=>AMOUNTS.find(debt=>sim({debt,trough,gap:true}).owes>0);
export const tasks={
 boost:{
  make:r=>({task:'boost',trough:pick(r,[55,65,95]),gap:false,debt:0,show:['debt']}),
  q:s=>'The lender sells if your share drops below a fifth of the price. The price dips to $'+s.trough+' and ends at $'+END+'. Which is the largest loan that survives?',
  solved:(s,c)=>c.debt===most(c.trough),
  answer:s=>({debt:most(s.trough)}),
  why:()=>'More debt magnifies the gain, but the lowest point sets the limit. Beyond it, a temporary dip forces a sale before the recovery.',
  real:'The final price says nothing about whether you still owned the asset when it got there.'},
 owe:{
  make:r=>({task:'owe',trough:pick(r,[35,45,65]),gap:false,debt:0,show:['debt','gap']}),
  q:s=>'The lender sells if your share drops below a fifth of the price, and the price falls to $'+s.trough+'. Find the smallest loan, and kind of fall, that leaves you owing money.',
  solved:(s,c)=>sim(c).owes>0&&c.debt===least(c.trough),
  answer:s=>({debt:least(s.trough),gap:true}),
  why:()=>'A sudden jump skips the levels where a sale would have covered the loan. Any loan larger than the sale price leaves a shortfall.',
  real:'Whether you owe the shortfall depends on the loan agreement.'},
};
export const figures={
 squeeze:{debt:75,trough:65,gap:false,show:['debt']},
};
export const button='Follow the price';
export const settings=s=>shown([
 ['debt','Borrowed',[[0,'$0'],[40,'$40'],[50,'$50'],[75,'$75']]],
 ['gap','Price falls',[[false,'In steps'],[true,'All at once']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 const asset=r.path.map(p=>({parts:[[p,C.mute]],text:money(p)}));
 const mine=r.steps.map(x=>{
  const sold=r.sold&&r.steps.indexOf(x)>=r.sold.step;
  if(sold)return {parts:x.own>=0?[[x.own,C.green]]:[[x.own,C.red]],text:x.own>=0?'Sold '+money(x.own):'Owe '+money(-x.own)};
  return {parts:[[Math.min(c.debt,x.price),C.gold],[Math.max(0,x.own),C.green],[Math.min(0,x.own),C.red]],text:money(x.own)};
 });
 const captions=r.path.slice(1).map((p,i)=>{
  if(r.sold&&r.sold.step===i+1)return 'Price '+money(p)+'. Your share is too small, so the lender sells now.';
  if(r.sold&&i+1>r.sold.step)return 'Price '+money(p)+'. You no longer own the asset.';
  return 'Price '+money(p)+'. The loan stays '+money(c.debt)+'.';
 });
 const ok=task?task.solved(c,c):!r.sold;
 const verdict=r.sold?(r.owes?'The price recovered, but you were sold out and still owe '+money(r.owes)+'.':'The price recovered to '+money(END)+', but you were sold out with '+money(r.end)+'.')
  :'You kept the asset. Your '+money(r.own)+' became '+money(r.end)+'.';
 return run(g,{
  panels:[{title:'Asset price',cols:asset},{title:'Your money + loan',cols:mine}],max:120,
  first:'Gold is the loan, green is yours. Guess whether you keep the asset.',
  captions,verdict,ok,result:r,
 });
}
