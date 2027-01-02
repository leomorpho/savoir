// A central bank swaps new reserves for a pension fund’s bonds, then pays for them when rates jump. Pure rules, then balance sheets.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,numbers} from '../../../../cards/steps.js';
import {meter} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// tool 0: raise rates. 1: give households cash. 2: buy bonds with new reserves. size: how much, for the lesson.
export function sim({tool=2,size=1,coupon=2,rate=1}){
 const buys=tool===2&&size===1;
 return {wealth:tool===1?1:0,longRate:tool===0?1:buys?-1:0,buys,loss:Math.max(0,rate-coupon)};
}
export const tasks={
 swap:{
  make:r=>({task:'swap',size:1,bonds:pick(r,[3,4,5]),tool:0,show:['tool']}),
  q:s=>'A central bank wants cheaper long-term borrowing, without handing a fund with $'+s.bonds+'0 of bonds new wealth. What should it do?',
  solved:(s,c)=>c.tool===2,
  answer:()=>({tool:2}),
  why:()=>'Buying bonds with new reserves swaps one asset for another of similar value. The fund is not much richer, but long-term rates fall.',
  real:'Spending may rise through cheaper credit, and how much it does is disputed.'},
 bill:{
  make:r=>({task:'bill',coupon:pick(r,[1,2,3]),rate:1,show:['rate']}),
  q:s=>'A central bank’s old bonds pay '+s.coupon+'% a year. What is the lowest whole short rate, paid on reserves, at which it pays out more than it earns?',
  solved:(s,c)=>c.rate===c.coupon+1,
  answer:s=>({rate:s.coupon+1}),
  why:s=>'Bond income stays at '+s.coupon+'%, while interest on reserves follows the short rate. Above '+s.coupon+'%, the payments exceed the income.',
  real:'Big central banks booked losses after rates rose from 2022.'},
};
export const figures={buy:{tool:2,size:0,show:['size']}};
export const button='Buy the bonds';
export const settings=s=>shown([
 options('tool','Central bank',['Raise rates','Give out cash','Buy bonds']),
 options('size','Purchase',['None','Large']),
 numbers('rate','Reserve rate',[1,2,3,4,5]),
],s);
const block=(g,x,y,z,col,w=1.2)=>{const o=g.group(x,y,z);g.box(o,w,.5,1,.06,g.mat(col),0,.25,0);return o};
export function timeline(g,c){
 if(c.task==='bill')return bill(g,c);
 const r=sim(c),n=c.bonds||4;
 g.slab(-3,0,3.2,3.4,C.white,.2);g.slab(2,0,3.2,3.4,C.white,.2);
 g.label('Central bank',-3,0,-2.6);g.label('Pension fund',2,0,-2.6);
 const bonds=Array.from({length:n},(_,i)=>block(g,2,.2+i*.55,-.4,C.gold,1.6));
 const long=meter(g,4.9,1,1.8,C.blue,3.4);g.label('Long rate',4.6,0,3);
 g.label('Gold: bonds',-2,0,3.6);g.label('Green: money',2,0,3.6);
 const move=(a,o,to)=>{if(a)g.move(o,to,700,1);else o.position.set(...to)};
 const events=[
  a=>{
   if(c.tool===1){for(let i=0;i<n;i++){const o=block(g,2,a?5:.2+n*.55+i*.55,1.1,C.green,1.6);if(a)g.move(o,[2,.2+i*.55,1.1],600)}return 'Cash is handed over and the bonds stay, so the fund is richer.'}
   if(!r.buys)return c.tool===0?'The bank raises its short rate. No bond changes hands.':'No purchase is made.';
   for(let i=0;i<n;i++)move(a,bonds[i],[-3,.2+i*.55,-.4]);return 'The bank takes the bonds onto its own sheet.';
  },
  a=>{
   if(r.buys){for(let i=0;i<n;i++){const o=block(g,a?-3:2,.2+i*.55,-.4,C.green,1.6);move(a,o,[2,.2+i*.55,-.4])}return 'New reserves pay for them: same size, different asset.'}
   return c.tool===1?'Nothing was swapped: the money is extra.':'The fund still holds its bonds.';
  },
  a=>{const h=r.longRate<0?.8:r.longRate>0?2.8:1.8;if(a)long.to(h,600);else long.children[0].scale.y=h;
   return r.longRate<0?'The fund buys other assets, and long-term rates fall.':r.longRate>0?'Long-term rates climb instead.':'Long-term rates barely move.'},
 ];
 const ok=c.task?tasks.swap.solved(c,c):r.buys;
 events.push(()=>ok?'A swap: cheaper long borrowing without a gift.':c.tool===1?'That is a gift, not a bond purchase.':c.tool===0?'Raising rates makes borrowing dearer.':'With no purchase, nothing changes.');
 return steps(r,ok,'Compare what the fund holds before and after.',events,1200);
}
// Income from old bonds stays fixed while the cost of reserves moves with the short rate.
function bill(g,c){
 const r=sim(c),H=.75;
 const inn=meter(g,-2,0,c.coupon*H,C.green,5*H),out=meter(g,2,0,H,C.gold,5*H);
 g.label('Bond income '+c.coupon+'%',-2.6,0,1.6);g.label('Reserve cost',2.6,0,1.6);
 const tag=g.label('',0,0,4,'num none');
 const events=[
  a=>{const h=c.rate*H;if(a)out.to(h,700);else out.children[0].scale.y=h;return 'The short rate is set to '+c.rate+'%, and the cost of reserves follows.'},
  ()=>{tag.set(r.loss?'Loss '+r.loss+'%':c.rate<c.coupon?'Profit':'Break even','num '+(r.loss?'bad':''));return r.loss?'Payments now exceed the fixed bond income.':'The income still covers the payments.'},
 ];
 const ok=tasks.bill.solved(c,c);
 events.push(()=>ok?'The first rate at which the bank pays more than it earns.':r.loss?'A loss, but a lower rate already causes one.':'Not a loss yet: the income is enough.');
 return steps(r,ok,'Fixed income on the left, a moving cost on the right.',events,1200);
}
export const miss={
 swap:(s,c)=>c.tool===1?'Handing out cash makes the receiver richer. The question asks for cheaper borrowing without a gift.'
  :'Raising rates makes long-term borrowing dearer, the opposite of what the bank wants.',
 bill:(s,c)=>c.rate<=c.coupon?c.rate+'% does not exceed the '+c.coupon+'% the bonds pay, so there is no loss yet.'
  :c.rate+'% gives a loss, but a lower rate above '+c.coupon+'% already does.',
};
