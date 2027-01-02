// A share of a company: what it earns, and what buyers will pay for each pound it earns.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const EXTRA={idle:0,little:20,lot:50};
// issue new shares on top of 100; the money raised adds this much profit (scaled to the size of the issue).
export function split({issue=20,use='idle'}){
 const shares=100+issue,profit=100+EXTRA[use]*issue/20,eps=profit/shares;
 return {shares,profit,eps,more:eps>1.001};
}
export function decade({eps=1.5,multiple=20,paid=20,dividends=3}){
 const price=eps*multiple,total=price+dividends;
 return {price,total,lost:total<paid};
}
export const tasks={
 share:{
  make:r=>({task:'share',issue:pick(r,[20,50]),use:'idle',show:['use']}),
  q:s=>'A firm earns £100 on 100 shares and issues '+s.issue+' more. Make each share earn more than it did.',
  solved:(s,c)=>split(c).more,
  answer:()=>({use:'lot'}),
  why:s=>'New shares split profit more ways. Here only a use of the money that adds profit faster than it adds shares raises each claim.',
  real:'Total profit can rise while your share of it does not.'},
 loss:{
  make:r=>({task:'loss',eps:pick(r,[1.5,1.6]),multiple:20,show:['multiple']}),
  q:s=>'You paid 20 times earnings. Profit per share grows and dividends arrive. Still end the decade with a loss.',
  solved:(s,c)=>decade(c).lost,
  answer:()=>({multiple:8}),
  why:()=>'Buyers now pay far less for each pound earned. That price fall outweighs the higher earnings and the cash paid out.',
  real:'A demanding price at the start leaves less room for good news to pay off.'},
};
export const miss={
 share:(s,c)=>c.use==='idle'?'The money raised earns nothing, so the same profit is split over more shares and each claim shrinks.'
  :'Profit rose, but only as fast as the share count, so each share earns the same as before.',
 loss:(s,c)=>'Buyers still pay '+c.multiple+' times earnings, so the higher profit and dividends more than cover the £20 you paid.',
};
export const figures={issue:{issue:20,use:'little',show:['use']}};
export const button='Ten years later';
export const settings=s=>shown([
 choices('use','The new money',{idle:'Sits idle',little:'Earns a little',lot:'Earns a lot'}),
 choices('multiple','Times earnings paid',{8:'8 times',12:'12 times',20:'20 times'}).map((v,i)=>i===2?v.map(([k,t])=>[+k,t]):v),
],s);
const col=(g,x,h,colour,w=1.5)=>{const o=g.group(x,.08,0);g.box(o,w,Math.max(.03,h),1,.04,g.mat(colour),0,Math.max(.03,h)/2,0);return o};
function cuts(g,c){
 const r=split(c),n=r.shares/10;
 const row=(z,count,extra)=>Array.from({length:count},(_,i)=>g.slab(-4.5+i*.62,z,.52,1,i===0?C.gold:i<10?C.sky:C.purple,.18));
 g.slab(0,-3,10.6,1.5,C.floor,.06);
 row(-3,10);g.label('Before: £1.00 a share',0,0,-4.5);
 const tag=g.label('',0,0,4.3,'num none'),after=g.label('',0,0,-.5),profit=g.label('',3.6,2.6,1.6);
 const events=[
  a=>{g.slab(0,1,10.6,1.5,C.floor,.06);const t=row(1,n);if(a)t.slice(10).forEach(o=>g.hop(o));after.set('After: '+r.shares+' shares');return 'Purple tiles are the new shares. Yours is gold.'},
  a=>{const p=col(g,3.6,r.profit*.01,C.green,1);p.position.z=2.9;if(a)g.hop(p);profit.at(3.6,r.profit*.01+.7,2.9);profit.set('Profit £'+r.profit);return 'Profit is now £'+r.profit+', up from £100.'},
  ()=>{tag.set('£'+r.eps.toFixed(2)+' a share','num');return r.more?'Your share earns more than it did.':r.eps<.999?'Your share earns less, though the company is no smaller.':'A bigger company, and your share earns the same.'},
 ];
 return steps(r,c.task?tasks.share.solved(c,c):r.more,'Each tile is ten shares. Watch what one share can claim.',events,1100);
}
function tower(g,c){
 const r=decade(c),k=.14;
 g.slab(0,0,9,1.8,C.floor,.08);
 g.label('Paid',-2.8,0,2.1);g.label('Now worth',1,0,2.1);
 col(g,-2.8,20*k,C.blue);
 const tag=g.label('',0,0,4,'num none'),earn=g.label('',0,0,-2.4);
 const events=[
  ()=>{earn.set('Earnings £1 → £'+c.eps.toFixed(2));return 'Each share now earns more than when you bought.'},
  a=>{const p=col(g,1,r.price*k,C.purple);if(a){p.scale.y=20*k/(r.price*k);g.tween(700,q=>p.scale.y=20*k/(r.price*k)+(1-20*k/(r.price*k))*q)}return 'Buyers pay '+c.multiple+' times earnings now, instead of 20.'},
  a=>{const d=g.group(1,.08+r.price*k,0);g.box(d,1.5,3*k,1,.04,g.mat(C.green),0,1.5*k,0);if(a)g.hop(d);return 'Green is the dividends you received on top.'},
  ()=>{const rail=g.group(-.9,.08+20*k,.65);g.box(rail,5.6,.08,.08,.02,g.mat(C.red),0,0,0);tag.set(r.lost?'A loss':'A gain','num');return r.lost?'Price plus dividends falls short of what you paid.':'Price plus dividends is above what you paid.'},
 ];
 return steps(r,c.task?tasks.loss.solved(c,c):!r.lost,'You paid £20 for a share earning £1. Watch the decade.',events,1100);
}
export const timeline=(g,c)=>c.task==='loss'?tower(g,c):cuts(g,c);
