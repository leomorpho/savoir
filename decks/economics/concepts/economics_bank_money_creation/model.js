// A bank's page and a baker's page. A loan writes a line on both, repayment erases both. Pure rules, then the ledgers.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
// Illustrative. action 0: move a saver's money. 1: make a new loan. 2: repay a loan.
export function sim({action=1,amount=30,start=100}){
 const total=action===1?start+amount:action===2?start-amount:start;
 return {total,saver:action===0?-amount:0,baker:action===2?-amount:amount};
}
// missing 0: willing borrowers. 1: bank capital. Extra reserves (choice 0) supply neither.
export const lends=({add,missing})=>add===missing+1;
export const tasks={
 source:{
  make:r=>({task:'source',amount:pick(r,[20,30,50]),action:0,show:['action']}),
  q:s=>'A baker needs $'+s.amount+' to spend, and no saver’s balance may fall. Which action gives the baker new money?',
  solved:(s,c)=>c.action===1,
  answer:()=>({action:1}),
  why:()=>'A new loan writes a deposit and a loan at once. Moving a saver’s money takes it from someone, and repaying erases money.',
  real:'Central banks set the price of reserves and regulators set capital rules, so the limit is real.'},
 reserves:{
  make:r=>({task:'reserves',missing:pick(r,[0,1]),add:0,show:['add']}),
  q:s=>s.missing?'Firms want loans, but the bank has too little capital to take on more risk. What would let lending rise?':'The bank has ample capital and reserves, but firms see no projects worth borrowing for. What would let lending rise?',
  solved:(s,c)=>lends(c),
  answer:s=>({add:s.missing+1}),
  why:s=>s.missing?'Reserves are not capital. The bank needs more capital, or less risk, before it can lend more.':'Lending needs a borrower with a use for the money. More reserves or capital cannot create one.',
  real:'Reserves have risen a lot without lending rising much.'},
};
export const figures={loan:{action:1,amount:30,start:100,show:['action']}};
export const button='Write the entries';
export const settings=s=>shown([
 options('action','Bank does',['Move savings','Make a loan','Take repayment']),
 options('add','Supply more',['Reserves','Borrowers','Bank capital']),
],s);
// A ledger line: a strip that can be written on and struck off.
const line=(g,x,z,col,w=2.6)=>{const o=g.group(x,.3,z);g.box(o,w,.18,.55,.04,g.mat(col),0,0,0);return o};
const book=(g,x)=>{g.slab(x,0,4.4,5,C.white,.2);g.slab(x,-2.2,4.4,.6,C.pale,.25)};
const write=(g,o,a)=>{if(a){o.scale.x=.01;g.tween(450,q=>o.scale.x=Math.max(.01,q))}};
const strike=(g,o,a)=>{if(a)g.tween(450,q=>o.scale.x=Math.max(.01,1-q));else o.visible=false};
export function timeline(g,c){
 if(c.task==='reserves')return loans(g,c);
 const r=sim(c),amount=c.amount||30;
 book(g,-2.5);book(g,2.5);
 g.label('Bank',-2.5,0,-3.3);g.label('Baker',2.5,0,-3.3);
 const total=g.label('Money '+money(r.total-(c.action===1?amount:c.action===2?-amount:0)),0,0,3.8,'num');
 const savings=line(g,-2.5,-.9,C.sky);g.label('Saver',-2.5,.6,-.9);
 let loan,dep;
 if(c.action===2){loan=line(g,-2.5,.5,C.gold);dep=line(g,2.5,.5,C.green)}
 const events=[
  a=>{
   if(c.action===0){if(a)g.tween(450,q=>savings.scale.x=1-.5*q);else savings.scale.x=.5;return 'The bank takes the money out of the saver’s balance.'}
   if(c.action===1){loan=line(g,-2.5,.5,C.gold);write(g,loan,a);return 'The loan appears on the bank’s page as an asset.'}
   strike(g,loan,a);return 'The baker pays back the loan. The loan line goes.';
  },
  a=>{
   if(c.action===0){dep=line(g,2.5,.5,C.green,1.3);write(g,dep,a);return 'The same money moves across to the baker.'}
   if(c.action===1){dep=line(g,2.5,.5,C.green);write(g,dep,a);return 'A matching deposit appears in the baker’s account.'}
   strike(g,dep,a);return 'The baker’s deposit is cancelled with it.';
  },
  ()=>{total.set('Money '+money(r.total),'num');
   return c.action===0?'Total money is unchanged. One balance fell.':c.action===1?'Total money rose. No saver’s balance fell.':'That money is gone from the total.'},
 ];
 const ok=c.task?tasks.source.solved(c,c):true;
 events.push(()=>c.action===1?'Lending made new money.':c.action===2?'Repaying destroyed money.':'Nothing new was made: money only moved.');
 return steps(r,ok,'Follow the entries on the two pages.',events,1200);
}
// A loan gate with two parts: a borrower and the bank's capital. Reserves pile up beside it.
function loans(g,c){
 const ok=lends(c);
 g.slab(0,0,3.6,2,C.mist,.15);
 const bank=g.group(-3.6,0,0);g.box(bank,2,1.6,1.4,.1,g.mat(C.cyan),0,.8,0);
 const gate=g.box(g.group(0,0,0),.2,1.6,1.8,.05,g.mat(C.red),0,.8,0);
 const person=c.missing===0&&c.add!==1?null:g.person(3.4,.2,C.purple);
 g.label('Bank',-3.6,0,-2.2);g.label('Borrower',3.4,0,-2.2);
 const cap=g.group(-1.6,0,2.3);for(let i=0;i<(c.missing===1&&c.add!==2?1:3);i++)g.box(cap,.55,.3,.55,.04,g.mat(C.gold),0,.15+i*.34,0);
 g.label('Capital',-1.6,0,3.8);g.label('Reserves',-4.4,0,3.8);
 const pile=g.group(-4.4,0,2.3);
 for(let i=0;i<3;i++)g.box(pile,.55,.3,.55,.04,g.mat(C.green),0,.15+i*.34,0);
 const events=[
  a=>{
   if(c.add===0){for(let i=3;i<8;i++){const o=g.group(-4.4+(i>4?.7:0),a?4:0,2.3);g.box(o,.55,.3,.55,.04,g.mat(C.green),0,.15+(i%5)*.34,0);if(a)g.move(o,[o.position.x,0,2.3],500)}return 'The central bank adds reserves, and they pile up.'}
   if(c.add===1){if(a)g.hop(person);return 'A firm with a worthwhile project comes to borrow.'}
   if(a)g.hop(cap);return 'The bank raises more capital.';
  },
  a=>{
   if(ok){if(a)g.tween(500,q=>gate.position.y=.8+1.8*q);else gate.position.y=2.6;
    const o=g.group(-2.2,.4,0);g.box(o,.6,.35,.6,.05,g.mat(C.green),0,0,0);if(a)g.move(o,[2.5,.4,0],700,.8);else o.position.x=2.5;return 'A loan goes through: the missing piece is there.'}
   if(a)g.shake(gate.parent);
   return c.missing?'The bank still lacks capital, so no loan is made.':'Nobody wants to borrow, so no loan is made.';
  },
 ];
 events.push(()=>ok?'Lending rises once the real limit is lifted.':'More supply of the wrong thing leaves lending where it was.');
 return steps(c,ok,'The red gate blocks a loan. What is missing?',events,1200);
}
export const miss={
 source:(s,c)=>c.action===0?'Moving savings takes money from a saver. The total does not grow, and the saver’s balance falls.'
  :'Repaying a loan cancels a deposit, so it removes money instead of giving the baker new money.',
 reserves:(s,c)=>c.add===0?'Reserves rise, but the real limit here is '+(c.missing?'capital':'borrowers')+', so lending stays put.'
  :c.missing?'A willing borrower does not help a bank that cannot take on more risk.':'Capital is already ample: without a borrower who wants it, no loan is made.',
};
