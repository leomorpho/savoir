// A $100 interest-only home loan over five years, rates jumping in year three. Pure rules, then the columns.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const LOAN=100,YEARS=5;
export const rates=(start,later)=>[start,start,later,later,later];
// type: floating follows the market, fixed keeps the starting rate. funding: what the lender pays for its money, fixed for long or renewed yearly.
export function sim({type='floating',later=8,start=4,funding='short',owner='stays'}){
 const market=rates(start,later);
 const years=market.map((m,i)=>{
  const moved=owner!=='stays'&&i>=2;
  const rate=type==='floating'?m:moved&&owner==='moves'?later:start;
  const cost=funding==='long'?start-1:m-1;
  return {pay:LOAN*rate/100,lender:LOAN*(rate-cost)/100};
 });
 return {years,paid:years.reduce((s,y)=>s+y.pay,0),most:Math.max(...years.map(y=>y.pay)),lender:years.reduce((s,y)=>s+y.lender,0),worst:Math.min(...years.map(y=>y.lender))};
}
const best=later=>later>3?'keeps':'moves';
export const tasks={
 shield:{
  make:r=>{const later=pick(r,[8,10,2]);return later<4?{task:'shield',type:'fixed',funding:'long',later,show:['type','funding']}:{task:'shield',type:'floating',funding:'short',later,show:['type','funding']}},
  q:s=>'Rates '+(s.later>4?'jump':'drop')+' from 4% to '+s.later+'%. '+(s.later>4?'Keep the household’s payment steady':'Let the household’s payment fall')+', and keep the lender from losing money in any year.',
  goals:[
   {t:'the household gets the wanted payment',ok:c=>c.later>4?sim(c).most<=4:sim(c).years.at(-1).pay<4},
   {t:'the lender never loses in a year',ok:c=>sim(c).worst>=0}],
  solved:(s,c)=>tasks.shield.goals.every(g=>g.ok(c)),
  answer:s=>s.later>4?{type:'fixed',funding:'long'}:{type:'floating',funding:'short'},
  why:s=>s.later>4?'A fixed loan shields the household, and matching long funding covers the lender.':'A floating loan passes the drop on, and short funding gets cheaper with it. Long funding would stay expensive.',
  real:'A lender is exposed when what it earns and what it pays reprice at different speeds.'},
 move:{
  make:r=>{const later=pick(r,[7,9,2]);return {task:'move',type:'fixed',later,start:later<3?5:3,owner:best(later)==='keeps'?'moves':'keeps',show:['owner']}},
  q:s=>'An owner holds a '+(s.later<3?5:3)+'% fixed loan while new loans cost '+s.later+'%. They must relocate. Which way of moving keeps the yearly payment lowest?',
  solved:(s,c)=>c.owner===(c.later<c.start?'moves':'keeps'),
  answer:s=>({owner:s.later<s.start?'moves':'keeps'}),
  why:s=>s.later<s.start?'Rates have fallen, so repaying and borrowing again is cheaper than carrying the old rate along.':'The cheap rate is tied to the loan. Carrying it to the new home avoids borrowing again at a higher rate.',
  real:'When many owners stay put to keep cheap loans, fewer homes come up for sale.'},
};
export const figures={
 who:{type:'floating',later:8,funding:'short',show:['type']},
 lock:{type:'fixed',later:8,start:4,owner:'stays',show:['owner']},
};
export const button='Raise the rates';
export const settings=s=>shown([
 ['type','Loan',[['floating','Floating'],['fixed','Fixed']]],
 ['funding','Lender borrows',[['short','Short term'],['long','Long term']]],
 ['owner','Owner',s.task==='move'?[['moves','Repays, borrows'],['keeps','Loan moves too']]:[['stays','Stays'],['moves','Moves']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 const zero={parts:[],text:''};
 const house=[zero,...r.years.map(y=>({parts:[[y.pay,C.blue]],text:money(y.pay)}))];
 const lender=[zero,...r.years.map(y=>({parts:[[y.lender,y.lender<0?C.red:C.green]],text:money(y.lender)}))];
 const market=rates(c.start??4,c.later);
 const captions=market.map((m,i)=>'Year '+(i+1)+': market rate '+m+'%.'+(c.owner&&c.owner!=='stays'&&i===2?' The owner moves.':''));
 const ok=task?task.solved(c,c):c.owner==='stays'?r.most<=(c.start??4):c.owner?false:r.worst>=0&&r.most<=4;
 const verdict=c.owner&&c.owner!=='stays'?'After moving, the yearly payment is '+money(r.years.at(-1).pay)+'.':'Household paid '+money(r.paid)+' in all. Lender kept '+money(r.lender)+'.';
 return run(g,{
  panels:[{title:'Household pays',cols:house},{title:'Lender keeps',cols:lender}],max:14,
  first:'A $100 interest-only loan. Market rates go from '+market[0]+'% to '+c.later+'% in year three.',
  captions,verdict,ok,result:r,delay:700,
 });
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 shield:(s,c)=>{
  const r=sim(c),end=r.years.at(-1);
  if(c.later>4)return c.type==='floating'?'The floating loan passed the rise on, so the household’s yearly payment went from $4 to '+money(end.pay)+' instead of staying steady.'
   :'The payment stayed at $4, but the lender’s short money now costs '+money(c.later-1)+' a year. It loses money from year three.';
  return c.type==='fixed'?'The fixed loan kept the payment at $4, so the household got nothing from the drop in rates.'
   :'The payment fell to '+money(end.pay)+', but the lender still pays $3 a year for its long money. It loses money from year three.';
 },
 move:(s,c)=>c.later>c.start?'Repaying gives up the cheap '+c.start+'% loan. The new loan costs '+c.later+'%, so the yearly payment rises from $'+c.start+' to $'+c.later+'.'
  :'Taking the old loan along keeps paying '+c.start+'% when new loans cost '+c.later+'%. The payment stays $'+c.start+' and could be $'+c.later+'.',
};
