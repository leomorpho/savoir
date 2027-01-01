// A borrowed investment on a path of prices. The lender sells when the owner's share gets too small. Pure rules, then the equity cushion and forced sale.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick,money} from '../../kit.js';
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
// A house rides at the height of its price, on the fixed loan and on your own money, which is a cushion that squashes.
// The lender's crane takes the house when the cushion is too thin. The price path carries on behind.
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],H=v=>v*.038,HX=.4,HZ=1.4,N=r.path.length;
 const block=(x,y,z,w,h,d,col,p)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,h,d,.05,o.m,0,0,0);return o};
 // Price path, at the back: one bead for each price, on posts.
 const DX=i=>-4.7+i*Math.min(1.15,4.6/(N-1||1)),DZ=-2.6;
 block((DX(0)+DX(N-1))/2,.05,DZ,DX(N-1)-DX(0)+.7,.1,.5,C.floor);
 g.label('Price path',-3.6,H(110)+1.1,DZ);
 const bead=(i,col)=>{const p=r.path[i];block(DX(i),H(p)/2,DZ,.05,H(p),.05,C.steel);g.ball(DX(i),H(p),DZ,col,.2)};
 block(HX,.08,HZ,3,.16,1.7,C.floor);
 // The loan is a solid block that never changes. Your money sits on top of it.
 const loan=c.debt?block(HX,.16+H(c.debt)/2,HZ,2,H(c.debt),1.15,C.gold):null;
 const debtLabel=loan?g.label('Loan '+money(c.debt),HX-2.45,.16+H(c.debt)/2,HZ):null;
 const cushion=g.group(HX,.16+H(c.debt),HZ);
 for(const x of [-.6,0,.6])cushion.add(g.disc(x,0,0,.36,1,C.green));
 const house=g.group(HX,.16+H(100),HZ);
 g.box(house,1.7,.55,1,.06,g.mat(C.white),0,.275,0);
 g.box(house,.72,.72,1.04,.03,g.mat(C.brown),0,.55,0).rotation.z=Math.PI/4;
 g.box(house,.28,.36,.06,.02,g.mat(C.sky),0,.2,.52);
 const own=g.label('',HX-2.45,H(c.debt+(100-c.debt)/2)+.4,HZ,'num'),worth=g.label('',HX+2.1,H(100)+.6,HZ,'num');
 if(c.debt){
  // Below this price your share is under a fifth.
  const wire=c.debt/(1-MINIMUM),y=.16+H(wire);
  for(let k=0;k<9;k++)block(HX-1.25+k*.31,y,HZ+.66,.2,.07,.07,C.red);
  g.label('Sell below '+money(wire),HX+2.1,y,HZ+.66,'pill bad');
 }
 const set=(price,a)=>{
  const share=price-c.debt,h=Math.max(.001,H(share));
  const from=cushion.scale.y,y0=house.position.y,y1=.16+H(price);
  const go=q=>{cushion.scale.y=from+(h-from)*q;house.position.y=y0+(y1-y0)*q};
  cushion.visible=share>0;
  if(a)g.tween(480,go);else go(1);
  worth.set(money(price),'num');worth.at(HX+2.1,y1+.45,HZ);
  own.set('Yours '+money(share),'num'+(share<0?' bad':''));own.at(HX-2.45,Math.max(.16+H(c.debt)+H(Math.max(0,share))/2,.16+H(c.debt)+.5),HZ);
 };
 cushion.scale.y=H(100-c.debt);set(100,false);bead(0,C.blue);
 const events=r.path.slice(1).map((p,i)=>a=>{
  const n=i+1,sold=r.sold,gone=sold&&n>sold.step;
  bead(n,sold&&n>=sold.step?C.mute:C.blue);
  if(gone){worth.set('','num none');return 'Price '+money(p)+'. You no longer own the asset.'}
  set(p,a);
  if(sold&&sold.step===n){
   // The crane takes the house away. What is left of the sale is yours, or still owed.
   const crane=g.group(4.3,0,-.3);
   block(0,2.2,0,.2,4.4,.2,C.off,crane);block(-1,4.4,0,2.4,.2,.2,C.off,crane);block(-2,3.9,0,.06,1,.06,C.off,crane);
   const away=[3.9,.16,-.9];
   if(a)g.wait(520).then(()=>{g.move(house,away,600,1.6);cushion.visible=false;if(loan)loan.visible=false}).catch(()=>{});else{house.position.set(...away);cushion.visible=false;if(loan)loan.visible=false}
   worth.set('Sold '+money(p),'num');worth.at(3.7,0,.9);
   if(debtLabel)debtLabel.set('','none');
   const left=sold.left;
   own.set(left<0?'You owe '+money(-left):'You get '+money(left),'num'+(left<0?' bad':''));own.at(HX-2.1,1.3,HZ);
   if(left<0)cross(g,HX-1,.3,HZ,1.3);
   else if(left>0)for(let k=0;k<Math.ceil(left/10);k++)g.disc(HX-1+(k%3-1)*.5,.16+Math.floor(k/3)*.17,HZ,.23,.14,C.green);
   return 'Price '+money(p)+'. Your share is too small, so the lender sells now.';
  }
  return 'Price '+money(p)+'. The loan stays '+money(c.debt)+'.';
 });
 const ok=task?task.solved(c,c):!r.sold;
 const verdict=r.sold?(r.owes?'The price recovered, but you were sold out and still owe '+money(r.owes)+'.':'The price recovered to '+money(END)+', but you were sold out with '+money(r.end)+'.')
  :'You kept the asset. Your '+money(r.own)+' became '+money(r.end)+'.';
 events.push(()=>verdict);
 return steps(r,ok,'The house rides on the gold loan and your green money. Guess whether you keep it.',events,900);
}
