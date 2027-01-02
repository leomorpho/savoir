// Two factories, each a staircase of ever dearer tonnes to cut. Pure rules, then the stairs under one price rail.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
// what the next tonne costs to cut, in factory A and factory B
const STAIRS=[[1,2,3,4,5,6],[3,6,9,12,15,18]];
const sum=a=>a.reduce((s,v)=>s+v,0);
// price: a charge per tonne. split: tonnes given to A when a total is divided by rule.
export function sim({price=0,split=null,total=8,costs=1}){
 const stairs=STAIRS.map(s=>s.map(v=>v*costs));
 const cuts=split===null?stairs.map(s=>s.filter(v=>v<=price).length):[split,total-split];
 return {stairs,cuts,total:cuts[0]+cuts[1],cost:sum(stairs.map((s,i)=>sum(s.slice(0,cuts[i]))))};
}
// A cap fixes the tonnes and lets the price settle. A tax fixes the price and lets the tonnes settle.
export function policy({tool='tax',level='low'},costs){
 if(tool==='tax'){const price=level==='low'?3:6,r=sim({price,costs});return {price,cut:r.total,cuts:r.cuts}}
 const want=level==='low'?4:8;
 let price=0;while(sim({price,costs}).total<want)price+=.5;
 return {price,cut:want,cuts:sim({price,costs}).cuts};
}
const cheapest=total=>[0,1,2,3,4,5,6].reduce((best,a)=>sim({split:a,total}).cost<sim({split:best,total}).cost?a:best,6);
export const tasks={
 split:{
  make:r=>{const total=pick(r,[6,8]);return {task:'split',total,split:total/2,show:['split']}},
  q:s=>'Two factories must cut '+s.total+' tonnes between them. B’s tonnes cost far more to cut. Divide the cut so the total cost is lowest.',
  solved:(s,c)=>c.split===cheapest(c.total),
  answer:s=>({split:cheapest(s.total)}),
  why:()=>'Move a tonne to whoever can cut the next one more cheaply, until no swap saves money. Equal shares are not the cheapest.',
  real:'A price per tonne finds this split without a planner knowing each factory’s costs.'},
 design:{
  make:r=>{const want=pick(r,['total','price']);return {task:'design',want,tool:want==='total'?'tax':'cap',level:'low',show:['tool','level']}},
  q:s=>s.want==='total'?'Cutting is about to get cheaper, and nobody is sure by how much. The government wants exactly 8 tonnes cut, before and after. Pick the tool and strength.':'Cutting is about to get cheaper, and nobody is sure by how much. Firms must face the same charge of $3 a tonne, before and after. Pick the tool and strength.',
  solved:(s,c)=>c.want==='total'?c.tool==='cap'&&c.level==='high':c.tool==='tax'&&c.level==='low',
  answer:s=>s.want==='total'?{tool:'cap',level:'high'}:{tool:'tax',level:'low'},
  why:s=>s.want==='total'?'A cap fixes the tonnes. Cheaper cutting shows up as a lower permit price.':'A tax fixes the price. Cheaper cutting shows up as more tonnes cut.',
  real:'A tax sets a price but not the amount. A cap with permits sets the amount, while the permit price moves.'},
};
export const figures={charge:{price:0,show:['price']}};
export const button='Apply the price';
export const settings=s=>shown([
 ['price','Price per tonne',[[0,'$0'],[3,'$3'],[6,'$6'],[9,'$9']]],
 ['split','Tonnes cut by A',[0,1,2,3,4,5,6].filter(v=>v<=(s.total??6)&&(s.total??6)-v<=6).map(v=>[v,String(v)])],
 ['tool','Tool',[['tax','Tax'],['cap','Cap']]],
 ['level','Strength',[['low','Gentle'],['high','Strict']]],
],s);
const H=v=>v*.19;
function stairs(g){
 const factory=(i,x0)=>{
  g.slab(x0+1.25,0,3.9,1.6,C.floor,.1);
  g.label(i?'Factory B':'Factory A',x0+1.25,0,2);
  return STAIRS[i].map((v,k)=>{const o=g.group(x0+k*.5,.1,0);o.m=g.mat(C.grey);g.box(o,.44,1,.9,.03,o.m,0,.5,0);return o});
 };
 return [factory(0,-4.6),factory(1,1)];
}
const paint=(bars,costs,cuts)=>bars.forEach((f,i)=>f.forEach((o,k)=>{o.scale.y=H(STAIRS[i][k]*costs);o.m.color.set(k<cuts[i]?C.green:C.grey)}));
export function timeline(g,c){
 const bars=stairs(g),task=tasks[c.task];
 const rail=g.group(0,0,-.55),m=g.mat(C.gold);g.box(rail,9.8,.08,.08,.02,m,0,0,0);
 const tag=g.label('',0,0,-2.9,'num'),total=g.label('',0,0,3.5,'num');
 const level=price=>{rail.visible=price>0;rail.position.y=.1+H(price);tag.set(price?'Price '+money(price):'','num'+(price?'':' none'))};
 paint(bars,1,[0,0]);level(0);
 let events,ok,result;
 if(c.task==='design'){
  const before=policy(c,1),after=policy(c,.5);result=after;ok=task.solved(c,c);
  const show=(p,costs)=>{paint(bars,costs,p.cuts);level(p.price);total.set(p.cut+' tonnes cut','num')};
  events=[
   a=>{show(before,1);if(a)g.hop(rail);return 'Today: '+(c.tool==='tax'?'a tax of $'+before.price:'a cap that needs '+before.cut+' tonnes cut')+'. Price $'+before.price+', cut '+before.cut+'.'},
   a=>{show(after,.5);if(a)bars.flat().forEach(o=>g.hop(o));return 'Cutting becomes half as costly: price $'+after.price+', cut '+after.cut+' tonnes.'},
   ()=>c.tool==='tax'?'The price stayed at $'+after.price+'. The tonnes cut went from '+before.cut+' to '+after.cut+'.':'The cut stayed at '+after.cut+' tonnes. The permit price fell to $'+after.price+'.',
  ];
  return steps(result,ok,'Each step is one tonne. Its height is the cost of cutting it. Green tonnes get cut.',events,1100);
 }
 if(c.task==='split'){
  const r=sim(c);result=r;ok=task.solved(c,c);
  events=[0,1].map(i=>a=>{paint(bars,1,i?r.cuts:[r.cuts[0],0]);if(a)bars[i].slice(0,r.cuts[i]).forEach(o=>g.hop(o));total.set((i?r.total:r.cuts[0])+' tonnes cut','num');return (i?'B':'A')+' is told to cut '+r.cuts[i]+' tonnes.'});
  events.push(()=>'Total cost of cutting: '+money(r.cost)+'.');
  return steps(r,ok,'Each step is one tonne. Its height is the cost of cutting it. Green tonnes get cut.',events,900);
 }
 const r=sim(c);
 events=[
  a=>{level(c.price);if(a&&c.price)g.hop(rail);return c.price?'A charge of $'+c.price+' per tonne. Compare each step with the gold rail.':'No charge. Polluting costs the factory nothing.'},
  ...[0,1].map(i=>a=>{paint(bars,1,i?r.cuts:[r.cuts[0],0]);if(a)bars[i].slice(0,r.cuts[i]).forEach(o=>g.hop(o));total.set((i?r.total:r.cuts[0])+' tonnes cut','num');return (i?'B':'A')+' cuts '+r.cuts[i]+', where cutting is no dearer than paying.'}),
  ()=>c.price?'The cheaper cutter does more. Nobody had to list their costs.':'With no price, neither factory cuts.',
 ];
 return steps(r,!!c.price,'Each step is one tonne. Its height is the cost of cutting it.',events,900);
}
export const miss={
 split:(s,c)=>{const a=cheapest(c.total);return c.split===a?'':c.split<a?'A still has tonnes that are cheaper to cut than the last ones B was told to cut. Give A more.':'A’s last tonnes now cost more than B’s next one. Give B more of the cut.'},
 design:(s,c)=>{
  if(tasks.design.solved(s,c))return '';
  const a=policy(c,1),b=policy(c,.5);
  if(c.want==='total')return c.tool==='tax'?'A tax fixes the price, not the tonnes: the cut moved from '+a.cut+' to '+b.cut+' when cutting got cheaper.':'A cap fixes the tonnes, but this gentle one stops at '+b.cut+' tonnes, short of the 8 wanted.';
  return c.tool==='cap'?'A cap fixes the tonnes, not the price: the charge fell from $'+a.price+' to $'+b.price+' when cutting got cheaper.':'A tax fixes the price, but this strict one charges $'+b.price+' a tonne, not the $3 wanted.';
 },
};
