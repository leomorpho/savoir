// Sales beside a debt that stretches when the currency falls, then a jar of dollars against a rush out.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Figures are in local money. The currency halves, so a dollar costs twice as much.
export function ledger({home,dollars}){
 const sales=home?100:200,debt=dollars?160:80;
 return {sales,debt,short:debt>sales};
}
// due: dollar loans that will not be renewed. stock: dollars held by the central bank.
export function rush({due,stock}){return {paid:Math.min(due,stock),gap:Math.max(0,due-stock),idle:Math.max(0,stock-due)}}
export const tasks={
 loan:{
  make(r){const home=pick(r,[true,false]);return {task:'loan',home,dollars:home,show:['dollars']}},
  q:s=>'A firm '+(s.home?'sells only at home':'sells abroad for dollars')+'. Its currency may halve. Pick the loan currency that matches its income.',
  solved:(s,c)=>c.dollars===!c.home,
  answer:s=>({dollars:!s.home}),
  why:s=>s.home?'Local debt does not swell when the currency falls, because sales and debt use the same money.':'Dollar sales are worth more local money after the fall, just as the dollar debt is.',
  real:'Check who owes, in which currency and how soon.'},
 reserves:{
  make(r){const due=pick(r,[1,2,3]);return {task:'reserves',due,stock:0,show:['stock']}},
  q:s=>'Lenders may refuse to renew '+s.due+' block'+(s.due>1?'s':'')+' of short dollar loans. Holding dollars costs money. What is the smallest stock that meets the rush?',
  solved:(s,c)=>c.stock===c.due,
  answer:s=>({stock:s.due}),
  why:s=>'The stock has to meet all '+s.due+' that fall due. Anything beyond it costs money to hold.',
  real:'Reserves buy time without outside terms, but they are not free.'},
};
export const figures={
 debt:{home:true,dollars:true,show:['dollars']},
 jar:{due:2,stock:0,show:['stock']},
};
export const button='The currency falls';
export const settings=s=>shown([
 toggle('dollars','Loan in','Local money','Dollars'),
 options('stock','Dollar stock',['None','1','2','3']),
],s);
export function timeline(g,c){return c.due?jar(g,c):firm(g,c)}
function firm(g,c){
 const r=ledger(c),H=v=>v*.017;
 const col=(x,v,colour)=>{g.slab(x,0,3,2,C.floor,.1);const o=g.group(x,.1,0);g.box(o,1.5,1,1.2,.05,g.mat(colour),0,.5,0);o.scale.y=H(v);return o};
 const s0=100,d0=80;
 const sales=col(-2.4,s0,C.green),debt=col(2.4,d0,c.dollars?C.purple:C.blue);
 const left=g.label('Sales '+s0,-2.4,0,2.7),right=g.label('Debt '+d0,2.4,0,2.7);
 g.label(c.home?'Sells at home':'Sells abroad',0,0,4.3);
 const grow=(o,from,to,a)=>{if(a)g.tween(600,q=>o.scale.y=H(from+(to-from)*q));else o.scale.y=H(to)};
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.short,'Both columns are counted in local money. Watch which one moves.',[
  a=>{grow(sales,s0,r.sales,a);left.set('Sales '+r.sales);return c.home?'The currency halves. Home sales stay the same.':'The currency halves. Dollar sales are now worth twice as much here.'},
  a=>{grow(debt,d0,r.debt,a);right.set('Debt '+r.debt,r.short?'bad':'');return c.dollars?'Each dollar costs twice as much, so the debt doubles.':'A local-money debt does not change.'},
  ()=>r.short?'The debt now stands above a whole round of sales.':'Sales still stand above the debt.',
 ],950);
}
function jar(g,c){
 const r=rush(c);
 g.slab(-2.9,0,3,3,C.mist,.1);
 const block=(x,y,col)=>{const o=g.group(x,y,0);g.box(o,2,.7,1.6,.06,g.mat(col),0,0,0);return o};
 const have=Array.from({length:c.stock},(_,i)=>block(-2.9,.5+i*.78,C.green));
 g.slab(2.9,0,3,3,C.floor,.1);
 const owed=Array.from({length:c.due},(_,i)=>{g.box(g.group(2.9,.5+i*.78,0),2.1,.06,1.7,.02,g.mat(C.mute),0,-.38,0);return g.person(2.9,2.2,C.purple)});
 owed.forEach((o,i)=>o.position.x=1.9+i);
 const stock=g.label('Reserves '+c.stock,-2.9,0,3.8),due=g.label('Due '+c.due,2.9,0,3.8);
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.gap,'Green blocks are the central bank’s dollars. Lenders may all ask for theirs.',[
  ()=>{due.set(c.due+' loans not renewed','bad');return 'Lenders stop renewing at the same time.'},
  a=>{have.slice(0,r.paid).forEach((o,i)=>{const to=[2.9,.5+i*.78,0];if(a)g.move(o,to,600,1.5);else o.position.set(...to)});
   stock.set('Left '+r.idle);return r.paid?'The stored dollars go out to meet the rush.':'There are no stored dollars to send.'},
  a=>{if(r.gap&&a)owed.slice(r.paid).forEach(o=>g.hop(o));
   return r.gap?r.gap+' still unpaid. Dollars must come from outside lenders.':r.idle?'All are met, with dollars left idle and costing money.':'All are met, with nothing held in excess.'},
 ],950);
}
export const miss={
 loan:(s,c)=>c.home?'A dollar debt doubles in local money while home sales stay put.':'A local loan cannot double, but it does not match the dollar sales asked about here.',
 reserves:(s,c)=>c.stock<c.due?'The stock is short by '+(c.due-c.stock)+', so the rush still needs outside lenders.':'This meets the rush but holds more than needed, and dollars cost money to keep.',
};
