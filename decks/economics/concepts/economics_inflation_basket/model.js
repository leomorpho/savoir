import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Beef goes from 2 to 4, chicken stays 2. The shopping list holds 6 items.
export function cart({basket,shoppers}){
 const switched=shoppers==='switch',beef=basket==='fixed'?4:switched?2:4,chicken=6-beef;
 const total=beef*4+chicken*2,paid=switched?16:20;
 return {beef,chicken,total,paid,rise:Math.round((total-12)/12*100)};
}
// Only rents rise. An index that imputes owners' rent gives housing 3 of 10 parts; the other gives tenants' rent 1 of 10.
export function rents({index,jump}){
 const weight=index==='owners'?3:1;
 return {weight,rise:jump==='yes'?weight:0};
}
export const tasks={
 basket:{
  make(r){const goal=pick(r,['over','exact']);return {task:'basket',goal,basket:'now',shoppers:goal==='over'?'stay':'switch',show:['basket','shoppers']}},
  q:s=>s.goal==='over'?'Beef doubles. Make the index report a bigger bill than families actually pay.':'Beef doubles. Make the old shopping list exactly match what families now pay.',
  solved:(s,c)=>c.basket==='fixed'&&c.shoppers===(s.goal==='over'?'switch':'stay'),
  answer:s=>({basket:'fixed',shoppers:s.goal==='over'?'switch':'stay'}),
  why:s=>s.goal==='over'?'A fixed list keeps buying the dear beef that families now skip.':'If families keep buying the same beef, the old list is what they pay.',
  real:'Switching is not costless either: someone has to judge how to count it.'},
 housing:{
  make(r){return {task:'housing',jump:pick(r,['no','yes']),index:'tenants',n:pick(r,[1,2]),show:['index','jump']}},
  q:()=>'Make the headline rise by 3 points while only rents change.',
  solved:(s,c)=>rents(c).rise===3,
  answer:()=>({index:'owners',jump:'yes'}),
  why:()=>'The index that adds owners’ estimated rent gives housing much more weight, so the same rent jump moves it further.',
  real:'Compare headline rates with their housing treatment in mind.'},
};
export const miss={
 basket:(s,c)=>{const r=cart(c);return 'This list totals '+r.total+' while families pay '+r.paid+'. That is not the case you were asked to build.'},
 housing:(s,c)=>c.jump==='no'?'Rents did not change, so no index has anything to report from them.':'This index counts only tenants’ rent, so the jump moves the headline by 1 point, not 3.',
};
export const figures={shelf:{basket:'fixed',shoppers:'switch',show:['basket']}};
export const button='Price the basket';
export const settings=s=>shown([
 choices('basket','Index prices',{fixed:'Old list',now:'Current buys'}),
 choices('shoppers','Families',{switch:'Switch',stay:'Keep beef'}),
 choices('index','Index counts',{tenants:'Tenant rent',owners:'Owner rent too'}),
 choices('jump','Rents',{no:'Flat',yes:'Jump'}),
],s);

export function timeline(g,c){
 if(c.task==='housing'){
  const r=rents(c);
  g.slab(0,0,10.4,2.2,C.mist);
  const cells=[];for(let i=0;i<10;i++){const house=i<r.weight;cells.push(g.box(g.root,.85,house?1:.6,1.4,.1,g.mat(house?C.purple:C.steel),-4.5+i*1,house?.7:.5,0))}
  g.label('Housing '+r.weight+' of 10',-2.8,0,-2.8);g.label('Everything else',2.8,0,2.8);
  const tag=g.label('Headline +0',0,0,-5,'pill');
  return steps(r,tasks.housing.solved(c,c),'Each block is a tenth of the index. Purple blocks are housing.',[
   a=>{if(c.jump==='yes')cells.slice(0,r.weight).forEach(o=>{o.scale.y=1.8;o.position.y=1.1;if(a)g.hop(o)});return c.jump==='yes'?'Rents jump. Only the purple blocks grow.':'Rents stay flat.'},
   ()=>{tag.set('Headline +'+r.rise,'pill');return r.rise?'The headline rises by '+r.rise+', as much as the purple share allows.':'The headline does not move.'},
   ()=>r.weight===3?'Owners’ estimated rent makes housing weigh three times as much.':'With tenants’ rent only, housing weighs little here.',
  ],1200);
 }
 const r=cart(c);
 const beef=(x,z)=>{const o=g.group(x,0,z);g.box(o,1,.35,.8,.2,g.mat(C.red),0,.3,0);g.box(o,.3,.12,.3,.06,g.mat(C.white),.2,.52,0);return o};
 const chicken=(x,z)=>{const o=g.group(x,0,z);g.box(o,.8,.5,.8,.25,g.mat(C.gold),0,.35,0);g.box(o,.25,.2,.25,.1,g.mat(C.white),.45,.35,0);return o};
 g.slab(0,1,8.4,3.8,C.mist);g.label('Index basket',0,0,4.6);
 const b=g.label('Beef 2',-3.2,0,-4.6,'pill'),ch=g.label('Chicken 2',3.2,0,-4.6,'pill');
 const total=g.label('',0,0,-2.4);
 const items=[];for(let i=0;i<6;i++){const o=i<4?beef(-2.6+(i%3)*2.6,.2+Math.floor(i/3)*1.6):chicken(-2.6+(i%3)*2.6,.2+Math.floor(i/3)*1.6);items.push(o)}
 return steps(r,c.task?tasks.basket.solved(c,c):c.basket==='now','Last year the basket held 4 beef and 2 chicken, costing 12.',[
  ()=>{b.set('Beef 4','pill bad');return 'Beef doubles to 4. Chicken stays at 2.'},
  a=>{if(r.beef===2)for(const i of [2,3]){items[i].visible=false;const o=chicken(-2.6+(i%3)*2.6,.2+Math.floor(i/3)*1.6);if(a)g.hop(o)}return r.beef===2?'The basket follows the switch: 2 beef, 4 chicken.':'The basket keeps 4 beef and 2 chicken.'},
  ()=>{total.set('Index '+r.total+' · paid '+r.paid,'pill');return 'The index totals '+r.total+'. Families actually pay '+r.paid+'.'},
  ()=>r.total>r.paid?'The old list overstates what families pay.':r.total===r.paid?(c.shoppers==='switch'?'The list matches the bill, but switching may still leave them less pleased.':'The list matches what families buy and pay.'):'The index reports less than families pay.',
 ],1200);
}
