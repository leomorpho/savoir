// What each household loses for good: rent on one side; interest, upkeep, fees and the return given up on the other.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,numbers} from '../../../../cards/steps.js';
import {pick,chart} from '../../kit.js';
// A monthly payment of 15 hundred: part interest, part repayment; upkeep and taxes and the forgone return come on top.
export function month({count='payment',savings=false,interest=9,upkeep=4,lostReturn=3,rent=15}){
 const repay=15-interest;
 const own=count==='payment'?15:interest+upkeep+(savings?lostReturn:0);
 return {repay,own,rent,fair:count==='costs'&&savings};
}
// Lost cost over a stay, in thousands: fees to buy and sell are paid once.
export function stayed({stay=2,fees=12}){
 const own=fees+3.5*stay,rent=5*stay;
 return {own,rent,buy:own<rent};
}
export const tasks={
 fair:{
  make:r=>({task:'fair',...pick(r,[{interest:9,upkeep:4,lostReturn:3},{interest:7,upkeep:5,lostReturn:4}]),count:'payment',savings:false,show:['count','savings']}),
  q:()=>'Rent and the mortgage payment are both $1,500. Put the owner’s side on a fair footing with the rent.',
  solved:(s,c)=>month(c).fair,
  answer:()=>({count:'costs',savings:true}),
  why:()=>'Repaid principal stays yours as equity. Interest, upkeep, taxes and the return your own money gave up do not.',
  real:'Buying and selling fees, price risk and flexibility belong in the full comparison too.'},
 stay:{
  make:r=>({task:'stay',fees:pick(r,[12,24]),stay:1,show:['stay']}),
  q:s=>'Prices hold steady. Fees to buy and sell are '+(s.fees===12?'moderate':'heavy')+'. Pick a stay where buying loses less money than renting.',
  solved:(s,c)=>stayed(c).buy,
  answer:()=>({stay:20}),
  why:()=>'One-off fees spread over many years. A long stay helps with them, but cannot rule out a price fall or big repairs.',
  real:'A short stay also leaves little time to recover from a price fall.'},
};
export const miss={
 fair:(s,c)=>c.count==='payment'?'The whole payment counts the repaid loan as lost, and misses upkeep and other costs. Repayment becomes equity.'
  :'The running costs are in, but the money tied up in the home could have earned a return elsewhere. That is missing.',
 stay:(s,c)=>'Over '+c.stay+(c.stay>1?' years':' year')+', the one-off fees weigh more than what buying saves each year, so renting loses less.',
};
export const figures={stay:{stay:2,fees:12,show:['stay']}};
export const button='Compare the two';
export const settings=s=>shown([
 choices('count','Owner’s cost',{payment:'Whole payment',costs:'Lost costs'}),
 toggle('savings','Tied savings','Ignored','Lost return'),
 numbers('stay','Years before moving',[1,2,3,10,20]),
],s);
function monthly(g,c){
 const r=month(c),k=.17;
 g.slab(-2.4,0,3,1.8,C.floor,.08);g.slab(2.4,0,3,1.8,C.floor,.08);
 g.label('Renter',-2.4,0,2.1);g.label('Owner',2.4,0,2.1);
 let top=0;
 const block=(x,y,h,col)=>{const o=g.group(x,.08+y*k,0);g.box(o,1.7,h*k-.04,1.1,.04,g.mat(col),0,h*k/2,0);return o};
 const tag=g.label('',0,0,3.8,'num none'),legend=g.label('',0,0,-3.6);
 const events=[
  a=>{const o=block(-2.4,0,r.rent,C.red);if(a)g.hop(o);return 'Rent is gone once paid: $1,500.'},
  a=>{block(2.4,0,c.interest,C.red);const p=block(2.4,c.interest,r.repay,c.count==='payment'?C.red:C.green);if(a)g.hop(p);legend.set('<span style="color:'+C.red+'">■</span> lost &nbsp; <span style="color:'+C.green+'">■</span> equity');
   return c.count==='payment'?'The whole mortgage payment is treated as lost.':'Interest is lost. The repaid part stays yours.'},
  a=>{if(c.count==='payment')return 'Upkeep and taxes are left out.';
   let o=block(2.4,15+.4,c.upkeep,C.red);if(a)g.hop(o);return 'Upkeep and taxes are added. They buy no equity.'},
  a=>{if(!c.savings||c.count==='payment')return 'The return on money tied in the home is left out.';
   const o=block(2.4,15+c.upkeep+.8,c.lostReturn,C.gold);if(a)g.hop(o);return 'Gold is the return the down payment could have earned.'},
  ()=>{tag.set(r.fair?'Like for like':'Not yet fair','num');return r.fair?'Now compare only what each side loses: the red and gold blocks.':'The two sides are not measuring the same thing.'},
 ];
 return steps(r,c.task?tasks.fair.solved(c,c):r.fair,'Both pay $1,500 a month. Watch which money is gone for good.',events,1100);
}
function years(g,c){
 const r=stayed(c),f=v=>'$'+Math.round(v)+'k';
 const draw=chart(g,[
  {title:'Renter',cols:[{parts:[[r.rent,C.red]],text:f(r.rent)}]},
  {title:'Owner',cols:[{parts:[[c.fees,C.gold],[r.own-c.fees,C.red]],text:f(r.own)}]},
 ],Math.max(r.rent,r.own,40));
 g.label('<span style="color:'+C.gold+'">■</span> one-off fees &nbsp; <span style="color:'+C.red+'">■</span> yearly loss',0,0,-6.8);
 const events=[
  a=>{draw(0,a);return 'Over '+c.stay+(c.stay>1?' years':' year')+', these amounts are gone for good.'},
  ()=>r.buy?'The fees are spread thin. Buying loses less, if prices hold.':'The fees weigh heavily. Renting loses less.',
 ];
 return steps(r,c.task?tasks.stay.solved(c,c):r.buy,'Fees to buy and sell are paid once. Watch how long you stay.',events,1000);
}
export const timeline=(g,c)=>c.task==='fair'?monthly(g,c):years(g,c);
