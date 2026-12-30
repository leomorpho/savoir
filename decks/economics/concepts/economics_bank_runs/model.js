// A bank with $100 of deposits, some kept in cash and the rest lent out. Depositors arrive one at a time. Pure rules, then the columns.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
import {pick,money,run} from '../../kit.js';
const DEPOSIT=20,PEOPLE=5,FIRE=.5,NEED=1;
// cash: held ready. loans: what the loans are truly worth. insured: depositors are repaid by an insurer, so only those who need money come.
// lender: a central bank lends up to the true value of the loans. The bank keeps them, but they are pledged to the lender.
export function sim({cash=20,loans=80,insured=false,lender=false}){
 let till=cash,free=loans,pledged=0,paid=0,short=0;
 const lost=100-cash-loans,arrivals=insured?NEED:PEOPLE,rows=[{till,free,pledged,short}];
 for(let i=0;i<arrivals;i++){
  let want=DEPOSIT;
  const fromTill=Math.min(till,want);till-=fromTill;want-=fromTill;
  if(lender){const got=Math.min(want,free);free-=got;pledged+=got;want-=got}
  else{const got=Math.min(want,free*FIRE);free-=got/FIRE;want-=got}
  paid+=DEPOSIT-want;short+=want;
  rows.push({till,free,pledged,short});
 }
 return {rows,arrivals,paid,short,lost};
}
// keep: pay everyone and leave the loans whole. open: the same money, with no insurer on offer.
export const tasks={
 calm:{
  make:r=>{const cash=pick(r,[20,40]);return {task:'calm',cash,loans:100-cash,want:pick(r,['keep','open']),insured:false,lender:false,show:['insured','lender']}},
  q:s=>'The loans are sound and the bank keeps $'+s.cash+' in cash. Fear starts a run. Use exactly one of insurance and emergency lending. '+(s.want==='keep'?'Pay everyone who needs money, without selling or borrowing against any loan.':'No insurer is available. Still pay every depositor who lines up.'),
  solved:(s,c)=>c.want==='keep'?c.insured&&!c.lender:!c.insured&&!sim(c).short,
  answer:s=>s.want==='keep'?{insured:true,lender:false}:{insured:false,lender:true},
  why:s=>s.want==='keep'?'Insurance removes the reason to rush, so the loans are never touched.':'Lending against sound loans supplies the cash a run demands, without a cheap sale.',
  real:'Emergency lending works when the loans are good and only cash is missing.'},
 broken:{
  make:r=>({task:'broken',cash:20,loans:pick(r,[80,50,40]),insured:false,lender:false,show:['lender','insured']}),
  q:s=>'The bank’s $80 of loans are truly worth $'+s.loans+'. Protect every depositor with exactly one tool. Use insurance only if lending against the loans cannot pay them all.',
  solved:(s,c)=>c.loans===80?c.lender&&!c.insured:c.insured&&!c.lender,
  answer:s=>s.loans===80?{lender:true,insured:false}:{insured:true,lender:false},
  why:s=>s.loans===80?'The loans are sound, so a loan against them is enough. Only cash was missing.':'Lending against bad loans cannot create the missing value. Insurance protects depositors, and the loss falls on someone else.',
  real:'A bank short of cash differs from one that is truly broken, and the difference is hard to see in a panic.'},
};
export const figures={
 run:{cash:20,loans:80,insured:false,lender:false,show:['insured']},
 lend:{cash:20,loans:80,insured:false,lender:false,show:['lender']},
 // A firm with no depositors, funded by loans that must be renewed every day, after a small loss that nobody can locate.
 night:{cash:20,loans:75,insured:false,lender:false,night:true,show:['lender']},
};
export const button='Open the doors';
export const settings=s=>shown([
 ['insured','Deposits',[[false,'Not insured'],[true,'Insured']]],
 ['lender','Emergency loan',[[false,'None'],[true,'On good value']]],
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 const cols=(key,colour)=>r.rows.map(x=>({parts:[[x[key],colour]],text:money(x[key])}));
 // Gold is free to sell or borrow against. Purple is still held, but pledged.
 const held=r.rows.map(x=>({parts:[[x.pledged,C.purple],[x.free,C.gold]],text:money(x.pledged+x.free)}));
 const {cash=20,loans=80}=c,face=100-cash;
 const captions=r.rows.slice(1).map((x,i)=>{
  const was=r.rows[i],who=c.night?'Lender '+(i+1):'Depositor '+(i+1);
  if(x.short>was.short)return who+' cannot be paid in full.';
  const how=x.pledged>was.pledged?' Assets are pledged, not sold.':x.free<was.free?' Assets are sold at half price.':'';
  return who+(c.night?' does not renew $20.':' withdraws $20.')+how;
 });
 const ok=task?task.solved(c,c):!r.short;
 const verdict=c.insured?money(r.paid)+' was paid out. The other '+money(100-r.paid)+' stays in the bank, protected but not paid out.'
  :r.short?money(r.short)+' could not be paid.'+(c.night&&c.lender?' Only the real loss is left.':' The first to leave got theirs.')
  :'Everyone was paid'+(c.lender?'. Purple loans are still held, but pledged.':'.');
 return run(g,{
  panels:[{title:'Cash',cols:cols('till',C.green)},{title:c.night?'Assets held':'Loans held',cols:held},{title:'Unpaid',cols:cols('short',C.red)}],max:100,
  first:c.night?'No queue. $100 is borrowed overnight: '+money(cash)+' is cash, and '+money(face)+' of assets are now worth '+money(loans)+'.'
   :'$100 of deposits: '+money(cash)+' in cash and '+money(face)+' lent'+(loans<face?', now worth '+money(loans):'')+'. Guess who gets paid.',
  captions,verdict,ok,result:r,
 });
}
