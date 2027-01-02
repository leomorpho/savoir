// A fixed loan payment against pay that moves, and real pay under an inflation target. Pure rules, then the ledger.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {meter,padlock} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
const CHANGE=[0,-20,10];
// Illustrative. change: how pay and prices move, in percent. The loan payment is fixed in money.
export function sim({change=0,loan=30,fall=false}){
 const moved=fall?-20:CHANGE[change],pay=100+moved;
 return {pay,share:loan/pay*100,was:loan};
}
// target: expected inflation. raise: what happens to the money on the payslip.
export const real=({target=0,raise=0})=>raise-target;
export const tasks={
 weight:{
  make:r=>({task:'weight',loan:pick(r,[20,30,40]),want:pick(r,[1,2]),change:0,show:['change']}),
  q:s=>'A worker earns 100 and owes a fixed loan payment of '+s.loan+'. Which change in pay and prices makes the payment take a '+(s.want===1?'larger':'smaller')+' share of pay?',
  solved:(s,c)=>c.change===c.want,
  answer:s=>({change:s.want}),
  why:s=>s.want===1?'The payment stays at the same number while pay falls, so it takes a larger share.':'The payment stays at the same number while pay rises, so it takes a smaller share.',
  real:'Cheaper prices are not good news for someone whose debt is fixed in money.'},
 zero:{
  make:r=>({task:'zero',cut:pick(r,[2,4]),target:0,raise:0,show:['target','raise']}),
  q:s=>'A firm needs real pay to fall by '+s.cut+'% without cutting any number on a payslip. What inflation target and pay change would do it?',
  goals:[
   {t:'no payslip number is cut',ok:c=>c.raise>=0},
   {t:'real pay falls by the amount needed',ok:c=>real(c)===-c.cut}],
  solved:(s,c)=>c.raise>=0&&real(c)===-c.cut,
  answer:s=>({target:s.cut,raise:0}),
  why:s=>'With '+s.cut+'% inflation and frozen pay, real pay falls '+s.cut+'% though no number was cut. With zero inflation that needs a cut, which is rare.',
  real:'A small positive target also leaves room to cut rates in a slump. The number 2 is a convention.'},
};
export const figures={slip:{loan:30,change:0,fall:false,show:['fall']}};
export const button='Let prices move';
export const settings=s=>shown([
 ['fall','Prices and pay',[[false,'Stable'],[true,'Falling']]],
 options('change','Pay and prices',['No change','Fall 20%','Rise 10%']),
 ['target','Inflation',[[0,'0%'],[2,'2%'],[4,'4%']]],
 ['raise','Payslip',[[-2,'−2%'],[0,'0%'],[2,'+2%']]],
],s);
export function timeline(g,c){
 if(c.task==='zero')return slip(g,c);
 const r=sim(c),H=.04;
 const pay=meter(g,-2,-.4,100*H,C.green,110*H),loan=meter(g,1.6,-.4,r.was*H,C.gold,110*H);
 padlock(g,1.6,0,1.2,C.lilac);
 g.label('Pay',-2,0,2);g.label('Loan payment',2.4,0,2.8);
 const share=g.label('Takes '+Math.round(r.was)+'%',0,0,4.3,'num');
 const to=(a,m,h)=>{if(a)m.to(h,800);else m.children[0].scale.y=h};
 const events=[
  a=>{to(a,pay,r.pay*H);return r.pay<100?'Shops cut prices, and employers cut pay.':r.pay>100?'Prices and pay rise together.':'Pay and prices hold steady.'},
  a=>{if(a)g.shake(loan);share.set('Takes '+Math.round(r.share)+'%','num');return 'The loan payment is written in money, so it does not move.'},
 ];
 const ok=c.task?tasks.weight.solved(c,c):r.share<=r.was;
 events.push(()=>r.share>r.was?'The same payment now eats more of the pay.':r.share<r.was?'The same payment now eats less of the pay.':'The payment takes the same share as before.');
 return steps(r,ok,'Green is pay, gold is a loan payment that stays fixed.',events,1300);
}
// Two coins stacks: what the payslip says, and what it buys.
function slip(g,c){
 const ok=tasks.zero.solved(c,c),H=.6;
 const change=real(c);
 const paper=meter(g,-2.4,-.4,3,C.blue,7),buy=meter(g,2.4,-.4,3,C.green,7);
 g.label('Payslip',-2.4,0,1.8);g.label('Buys',2.4,0,1.8);
 const tag=g.label('',0,0,3.8,'num none');
 const to=(a,m,h)=>{if(a)m.to(h,800);else m.children[0].scale.y=h};
 const events=[
  a=>{to(a,paper,3+c.raise*H/2);return c.raise<0?'The payslip number is cut.':c.raise?'The payslip number rises.':'The payslip number stays the same.'},
  a=>{to(a,buy,Math.max(.4,3+change*H/2));tag.set('Real pay '+(change>0?'+':change<0?'−':'')+Math.abs(change)+'%','num');return 'Prices rise '+c.target+'%, which changes what the pay buys.'},
 ];
 events.push(()=>ok?'Real pay fell with no number cut.':c.raise<0?'A number was cut, which is rare and resented.':'Real pay did not fall by the amount needed.');
 return steps({change},ok,'Compare the written pay with what it buys.',events,1300);
}
export const miss={
 weight:(s,c)=>!c.change?'With no change, the payment takes the same share of pay as before.'
  :c.change===1?'Pay fell while the payment stayed fixed, so its share grew. The question asks for a smaller one.':'Pay rose while the payment stayed fixed, so its share shrank. The question asks for a larger one.',
 zero:(s,c)=>c.raise<0?'Real pay may fall, but only by cutting the number on the payslip, which the firm must not do.'
  :'With this target and payslip change, real pay moves by '+real(c)+'%, not the fall of '+c.cut+'% needed.',
};
