import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// A stall has 3 bottles. At the old price 6 people want one. A free price draws 2 more bottles from away.
export function stall({rule,aid}){
 const bottles=rule==='free'?5:3,buyers=6;
 const priced=rule==='free'?1:0;                 // one buyer no longer wants to pay the higher price
 const needy=rule==='free'?aid==='voucher':false; // the person in need waits at the back of a queue
 return {bottles,buyers,priced,needy,trucks:rule==='free'?2:0};
}
export function mine({price,told}){
 const moves=price==='moves';
 return {saves:moves,digs:moves,told:told==='yes'};
}
export const tasks={
 needy:{
  make(r){return {task:'needy',rule:'cap',aid:'none',n:pick(r,[1,2]),show:['rule','aid']}},
  q:()=>'A storm leaves water short. Draw more water from away and still get a bottle to a person who cannot pay much.',
  solved:(s,c)=>{const r=stall(c);return r.trucks>0&&r.needy},
  answer:()=>({rule:'free',aid:'voucher'}),
  why:()=>'A free price gives distant sellers a reason to come. A voucher gets water to the person a high price would shut out.',
  real:'Aid can help people a price leaves out without hiding the shortage.'},
 mine:{
  make(r){const price=pick(r,['frozen','moves']);return {task:'mine',price,told:price==='frozen'?pick(r,['yes','no']):'yes',show:['price','told']}},
  q:()=>'A mine floods. Get a plumber to use less copper, and a second mine to dig, without telling either about the flood.',
  solved:(s,c)=>mine(c).saves&&!mine(c).told,
  answer:()=>({price:'moves',told:'no'}),
  why:()=>'The dearer copper is enough. Both respond for their own reasons without learning why copper became scarce.',
  real:'A price gathers scattered knowledge that no office has to collect.'},
};
export const miss={
 needy:(s,c)=>c.rule==='cap'?'With the price capped, no extra water comes, and a queue serves whoever arrived first, not whoever needs it most.':'More water arrives, but the higher price shuts out the person who cannot pay. Something else must reach them.',
 mine:(s,c)=>c.price==='frozen'?'A frozen price gives neither one a reason to change, even when told. The shortage is hidden from their bills.':'The price alone did the work. Telling them about the flood was not needed, and you were asked to do without it.',
};
export const figures={queue:{rule:'cap',aid:'none',show:['rule']}};
export const button='Open the stall';
export const settings=s=>shown([
 choices('rule','Water price',{cap:'Capped',free:'Free to move'}),
 choices('aid','Aid',{none:'None',voucher:'Voucher'}),
 choices('price','Copper price',{frozen:'Frozen',moves:'Moves'}),
 choices('told','Told why',{no:'No',yes:'Yes'}),
],s);

export function timeline(g,c){
 if(c.task==='mine'){
  const r=mine(c);
  g.slab(-3.4,-3.2,2.8,2.4,C.brown,.6);g.slab(-3.4,-3.2,2,1.6,C.sky,.66);g.label('Flooded mine',-3.2,0,-5.6);
  g.slab(3.4,-3.2,2.8,2.4,C.wood,.6);g.label('Other mine',3.4,0,-5.6);
  g.person(-3,2,C.purple);g.label('Plumber',-3,0,4.6);
  const pipes=[0,1,2,3].map(i=>g.box(g.root,2.2,.22,.3,.1,g.mat(C.gold),-.7,.2,1+i*.6));
  const tag=g.label('Copper',0,0,-1,'pill');
  const note=g.label('',2.7,0,3);
  return steps(r,c.task?tasks.mine.solved(c,c):true,'The mine floods. Watch the price tag, then the plumber and the other mine.',[
   ()=>{tag.set(c.price==='moves'?'Copper ↑':'Copper: old price','pill '+(c.price==='moves'?'gold':''));if(c.told==='yes')note.set('Heard of flood','pill');return c.price==='moves'?'Less copper, so the price rises.':'Less copper, but the price is held still.'},
   a=>{if(r.saves)pipes.slice(2).forEach(p=>a?g.tween(400,q=>p.scale.setScalar(1-q*.98)):p.visible=false);return r.saves?'Copper costs more, so the plumber uses less.':'The plumber’s bill has not changed, so the same pipes go in.'},
   a=>{if(r.digs){const d=g.slab(3.4,.1,.7,.7,C.gold,.7);if(a)g.hop(d)}return r.digs?'A dearer metal makes the other mine worth digging deeper.':'The other mine has no new reason to dig.'},
   ()=>r.saves?'Both responded. The price carried the news.':'Nothing changed, because the price carried no news.',
  ],1100);
 }
 const r=stall(c);
 g.slab(-4,-2.6,2,2,C.cyan,.9);g.label('Stall',-4,0,-4.7);
 for(let i=0;i<3;i++)g.disc(-2.4+i*.55,0,-2.6,.18,.7,C.sky);
 const people=[0,1,2,3,4,5].map(i=>{const p=g.person(-3.9+i*1.5,1.4,i===5?C.pink:C.mute);return p});
 g.label('In need',3.6,0,3.8);
 const count=g.label('3 bottles',0,0,-4.7,'pill');
 return steps(r,c.task?tasks[c.task].solved(c,c):false,'Six people want water and there are 3 bottles. The one in pink needs it most.',[
  a=>{for(let i=3;i<r.bottles;i++){const t=g.slab(2.2+(i-3)*1.7,-2.6,1.3,1,C.wood,.7);if(a)g.hop(t)}count.set(r.bottles+' bottles');return r.trucks?'The price rises. Sellers from away send 2 more bottles.':'The price is capped. No reason for sellers from away to come.'},
  a=>{
   people.forEach((p,i)=>{const served=i<(r.trucks?4:3)||(i===5&&r.needy);
    if(served){p.m.color.set(C.green);if(a)g.hop(p)}});
   return r.needy?'Buyers get water, and the voucher lets the person in pink pay.':r.trucks?'Buyers who value it at the new price get water. The person in pink cannot pay.':'The first three in line get water. The rest, including pink, go without.';
  },
  ()=>r.needy&&r.trucks?'More water came and it reached the person in need.':r.trucks?'More water came, but the person in need was priced out. Aid is a separate step.':'The cap kept the price low and kept extra water away.',
 ],1100);
}
