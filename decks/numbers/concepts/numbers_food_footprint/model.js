// A food's emissions stacked stage by stage, then bins in shops and homes.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Illustrative blocks, not measured footprints.
export function meal({peas,far}){const farm=peas?1:8,travel=far?2:1;return {farm,travel,total:farm+travel}}
export function bins({home,edible}){const total=home?9:3,parts=home?3:1;return {amount:edible?total-parts:total}}
export const tasks={
 meal:{
  make(r){const want=pick(r,['low','far']);return {task:'meal',want,peas:false,far:want==='low',show:['peas','far']}},
  q:s=>s.want==='low'?'Pick the food and origin with the lowest emissions.':'Pick a food shipped from overseas that still beats local beef.',
  solved:(s,c)=>c.want==='low'?c.peas&&!c.far:c.peas&&c.far,
  answer:s=>({peas:true,far:s.want==='far'}),
  why:s=>s.want==='low'?'Peas need far less at the farm, and a short trip adds the least.':'The farm stage of beef is so much larger that a long trip for peas does not close the gap.',
  real:'Transport is only one part of the chain.'},
 bin:{
  make(r){const want=pick(r,['edible','all']);return {task:'bin',want,home:false,edible:want==='all',show:['home','edible']}},
  q:s=>s.want==='edible'?'Measure the larger store of wasted food that someone could have eaten.':'Measure the largest total of everything thrown away, peels and bones too.',
  solved:(s,c)=>c.home&&c.edible===(c.want==='edible'),
  answer:s=>({home:true,edible:s.want==='edible'}),
  why:s=>s.want==='edible'?'Homes and restaurants waste much food, and leaving out peels and bones keeps to what was edible.':'Homes and restaurants, counting every discard, give the biggest total.',
  real:'Ask what a waste figure counts.'},
};
export const figures={
 meal:{peas:false,far:false,show:['peas']},
 bins:{home:false,edible:true,show:['home']},
};
export const button='Follow the food';
export const settings=s=>shown([
 toggle('peas','Food','Beef','Peas'),
 toggle('far','From','Nearby','Overseas'),
 toggle('home','Bins in','Shops','Homes, dining'),
 toggle('edible','Counted','All discards','Edible only'),
],s);
export function timeline(g,c){return c.peas!=null?path(g,c):waste(g,c)}
function path(g,c){
 const r=meal(c);
 // The left stack is always local beef, to compare with.
 const base=meal({peas:false,far:false});
 const stack=(x,v)=>{g.slab(x,0,3,2.2,C.floor,.1);return Array.from({length:v.total},(_,i)=>{const o=g.group(x,.12+i*.36,0);g.box(o,1.7,.3,1.3,.05,g.mat(i<v.farm?C.mute:C.gold),0,.15,0);o.visible=false;return o})};
 const a0=stack(-2.8,base),a1=stack(2.8,r);
 g.label('Local beef',-2.8,0,2.7);g.label((c.far?'Shipped ':'Local ')+(c.peas?'peas':'beef'),2.8,0,2.7);
 g.label('Grey farm, gold trip',0,0,4.6);
 const note=g.label('',1.5,0,-5);
 const add=(from,to,a)=>[[a0,base],[a1,r]].forEach(([list,v])=>list.slice(from(v),to(v)).forEach(o=>{o.visible=true;if(a)g.hop(o)}));
 return steps(r,c.task?tasks[c.task].solved(c,c):r.total<base.total,'Each block is a share of emissions, as an illustration.',[
  a=>{add(()=>0,v=>v.farm,a);return 'First, what happens on the farm.'},
  a=>{add(v=>v.farm,v=>v.total,a);return 'Then the journey to the table.'},
  ()=>{note.set(r.total<base.total?'Lower than local beef':r.total>base.total?'Higher than local beef':'Same as local beef',r.total<base.total?'green':'bad');return r.total<base.total?'The farm stage matters far more than the trip.':'Beef’s farm stage stays large wherever it is from.'},
 ],950);
}
function waste(g,c){
 const r=bins(c);
 g.slab(-2.4,0,4,3,C.mist,.1);g.slab(3,0,3.6,3,C.floor,.1);
 const h=g.group(-2.4,.1,-.2);g.box(h,2.2,1.4,1.4,.08,g.mat(c.home?C.wood:C.cyan),0,.7,0);
 const bin=g.group(3,.1,0);g.box(bin,2.4,.2,2,.05,g.mat(C.dark),0,.1,0);
 const total=c.home?9:3,parts=c.home?3:1;
 const scraps=Array.from({length:total},(_,i)=>{const peel=i<parts;const o=g.group(-2.4,1.8,0);g.box(o,.5,.4,.5,.12,g.mat(peel?C.brown:C.green),0,0,0);o.visible=false;return o});
 g.label(c.home?'Homes and restaurants':'Supermarkets',-2.4,0,-3.6);g.label('Brown: peels',-2.4,0,3.4);
 const note=g.label('Counted: 0',3,0,3.4);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.amount>3,'Green is food that could have been eaten. Brown is peel and bone.',[
  a=>{scraps.forEach((o,i)=>{o.visible=true;const to=[2.2+(i%3)*.8,.55+Math.floor(i/3)*.46,0];if(a)g.move(o,to,550,1.2);else o.position.set(...to)});return 'The discards from this place go into the bin.'},
  ()=>{if(c.edible)scraps.slice(0,parts).forEach(o=>o.visible=false);return c.edible?'Peels and bones are taken out of the count.':'Every discard is counted.'},
  ()=>{note.set('Counted: '+r.amount,'blue');return c.home?'Homes and restaurants hold a large part of food waste.':'Shops alone show only part of the waste.'},
 ],950);
}
export const miss={
 meal:(s,c)=>!c.peas?'Beef’s farm stage is far larger than peas’, whether it is local or shipped.':c.want==='low'?'The long trip adds to the peas. The same food from nearby is lower still.':'These peas are local. The question asks for a shipped food.',
 bin:(s,c)=>!c.home?'Supermarket bins miss the large amount thrown away in homes and restaurants.':c.want==='edible'?'This counts peels and bones, which nobody could have eaten.':'Leaving out peels and bones gives a smaller total than everything thrown away.',
};
