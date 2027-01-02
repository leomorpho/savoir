// The same policy rate against a neutral rate, and against expected inflation. Pure rules, then the gauges.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,numbers} from '../../../../cards/steps.js';
import {meter} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Illustrative rates in percent.
export function sim({rate=3,neutral=2,infl=2}){
 return {gap:rate-neutral,brake:rate>neutral,real:rate-infl};
}
export const tasks={
 brake:{
  make:r=>({task:'brake',neutral:pick(r,[2,3,4]),rate:1,show:['rate']}),
  q:s=>'A central bank estimates the neutral rate at '+s.neutral+'%. What is the lowest whole-number policy rate that still restrains spending?',
  solved:(s,c)=>c.rate===c.neutral+1,
  answer:s=>({rate:s.neutral+1}),
  why:s=>'Policy restrains only above the neutral rate, here '+s.neutral+'%. The same number could brake one economy and boost another.',
  real:'The neutral rate is only estimated, so a bank can misjudge how hard it is braking.'},
 real:{
  make:r=>({task:'real',rate:pick(r,[2,3,4]),infl:1,show:['infl']}),
  q:s=>'A loan costs '+s.rate+'% a year. What expected inflation would make the borrower repay less buying power than they borrowed?',
  solved:(s,c)=>sim(c).real<0,
  answer:()=>({infl:5}),
  why:s=>'Inflation above the '+s.rate+'% loan rate makes the real rate negative: money repaid buys less than money borrowed.',
  real:'A loan rate well above zero can still reward spending.'},
};
export const figures={neutral:{rate:3,neutral:2,infl:2,show:['neutral']}};
export const button='Set the rate';
export const settings=s=>shown([
 ['neutral','Neutral rate',[[2,'Low'],[4,'High']]],
 numbers('rate','Policy rate',[1,2,3,4,5]),
 numbers('infl','Expected inflation',[1,2,5]),
],s);
// Two standing meters on one scale, and a cart that rolls forward or brakes.
export function timeline(g,c){
 if(c.task==='real')return real(g,c);
 const r=sim(c),H=.9;
 const pol=meter(g,-3.4,-.6,0,C.blue,5*H),neu=meter(g,-1.6,-.6,0,C.gold,5*H);
 g.label('Policy '+c.rate+'%',-3.8,0,1);g.label('Neutral '+c.neutral+'%',-1.2,0,2.2);
 g.slab(2.4,.6,5.4,1.2,C.off,.1);
 const cart=g.group(1.2,.1,.6);g.box(cart,1.2,.7,.9,.15,g.mat(C.cyan),0,.5,0);
 for(const x of [-.4,.4])g.box(cart,.3,.3,1,.1,g.mat(C.dark),x,.15,0);
 g.label('Spending',2.4,0,-1.2);
 const spend=g.label('',2.4,0,2.8,'num none');
 const grow=(a,m,v)=>{if(a)m.to(v,500);else{m.value=v;m.children[0].scale.y=Math.max(v,.02)}};
 const events=[
  a=>{grow(a,neu,c.neutral*H);return 'The gold bar is neutral: it neither speeds nor slows spending.'},
  a=>{grow(a,pol,c.rate*H);return r.brake?'The policy rate stands above neutral.':r.gap<0?'The policy rate stands below neutral.':'The policy rate matches neutral.'},
  a=>{
   const to=r.brake?.4:r.gap<0?4:1.2;if(a)g.move(cart,[to,.1,.6],1400);else cart.position.x=to;
   spend.set(r.brake?'Slowing':r.gap<0?'Speeding up':'Steady','num');
   return r.brake?'Borrowing costs more, so the spending cart slows over time.':r.gap<0?'Borrowing is cheap, so the spending cart speeds up.':'Spending neither speeds up nor slows.';
  },
 ];
 const ok=c.task?tasks.brake.solved(c,c):r.brake;
 events.push(()=>r.brake?(c.task&&!ok?'It brakes, but a lower rate would also brake.':'This rate restrains, though it acts slowly.'):'This rate does not restrain here.');
 return steps(r,ok,'The same rate can brake or boost, depending on neutral.',events,1300);
}
// A basket of goods now and later: what the repayment buys compared with the loan.
function real(g,c){
 const r=sim(c);
 const row=(z,n,col,label)=>{const list=Array.from({length:n},(_,i)=>{const o=g.group(-3.6+i*.9,0,z);g.box(o,.65,.65,.65,.08,g.mat(col),0,.33,0);return o});g.label(label,0,0,z+1.4);return list};
 row(-2.4,8,C.green,'Bought with the loan');
 const back=8+Math.max(-4,Math.min(3,r.real));
 const later=row(1.4,Math.max(1,back),C.gold,'Bought with the repayment');
 later.forEach(o=>o.visible=false);
 const rate=g.label('',0,0,4.6,'num none');
 const events=[
  a=>{rate.set('Loan '+c.rate+'%, inflation '+c.infl+'%','num');return 'The borrower gets goods today, and later repays money with interest.'},
  a=>{later.forEach((o,i)=>{o.visible=true;if(a){o.scale.setScalar(.01);g.tween(300+i*60,q=>o.scale.setScalar(Math.max(.01,q)))}});
   return r.real<0?'Rising prices mean the repayment buys less than the loan did.':r.real>0?'The repayment buys more goods than the loan did.':'The repayment buys about the same goods.';},
 ];
 const ok=tasks.real.solved(c,c);
 events.push(()=>ok?'A negative real rate: borrowing is rewarded.':'The real rate is not negative: borrowing still costs.');
 return steps(r,ok,'Green shows what the loan buys. Wait for the repayment.',events,1300);
}
export const miss={
 brake:(s,c)=>c.rate<=c.neutral?c.rate+'% is not above the neutral '+c.neutral+'%, so it does not restrain spending at all.'
  :c.rate+'% does restrain, but a lower rate that still lies above '+c.neutral+'% would too.',
 real:(s,c)=>'Inflation of '+c.infl+'% does not outrun a '+c.rate+'% loan, so the repayment still buys at least as much.',
};
