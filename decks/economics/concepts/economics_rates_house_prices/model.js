// One unchanged house priced along a rate curve, two towns with cheap credit, and owners who may or may not have to sell. Pure rules, then the scene.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
// illustrative: the same $6 of yearly rent, valued at the rate
export const value=rate=>Math.round(6*100/rate);
// build: how easily homes can be added when credit gets cheap. Six new buyers arrive.
export function town({build='blocked'}){
 const homes=build==='quick'?6:build==='slow'?3:0;
 return {homes,price:100+(6-homes)*10};
}
// jobs and loan decide who must sell after a rate jump.
export function fall({jobs='kept',loan='fixed'}){
 const forced=(jobs==='lost'?3:0)+(loan==='floating'?2:0);
 return {forced,price:100-forced*6-2};
}
export const tasks={
 towns:{
  make:r=>{const want=pick(r,['homes','price']);return {task:'towns',want,build:'slow',show:['build']}},
  q:s=>s.want==='homes'?'Credit gets cheap and new buyers arrive. Set up the town where that extra demand turns mostly into new homes.':'Credit gets cheap and new buyers arrive. Set up the town where that extra demand turns wholly into higher prices.',
  solved:(s,c)=>c.build===(c.want==='homes'?'quick':'blocked'),
  answer:s=>({build:s.want==='homes'?'quick':'blocked'}),
  why:s=>s.want==='homes'?'Where builders can respond, more of the buying power becomes houses.':'With no new homes, buyers can only bid up the ones that exist.',
  real:'Cheap credit and building rules work together rather than being rival explanations.'},
 sell:{
  make:r=>{const want=pick(r,['hold','fall']);return {task:'sell',want,jobs:want==='hold'?'lost':'kept',loan:want==='hold'?'floating':'fixed',show:['jobs','loan']}},
  q:s=>s.want==='hold'?'Rates jump. Set up owners who can all wait, so that prices hold up best.':'Rates jump. Set up owners so that forced sales push prices down the most.',
  solved:(s,c)=>c.want==='hold'?c.jobs==='kept'&&c.loan==='fixed':c.jobs==='lost'&&c.loan==='floating',
  answer:s=>s.want==='hold'?{jobs:'kept',loan:'fixed'}:{jobs:'lost',loan:'floating'},
  why:s=>s.want==='hold'?'With income and an old cheap payment, nobody has to sell low.':'Lost income and rising payments force sales onto a weaker market.',
  real:'Job losses can force sales even on owners with fixed loans.'},
};
export const figures={
 curve:{rate:6,show:['rate']},
 towns:{build:'blocked',want:'price',show:['build']},
};
export const button='Move the rates';
export const settings=s=>shown([
 ['rate','Interest rate',[[6,'6%'],[4,'4%'],[2,'2%']]],
 ['build','Building',[['blocked','Blocked'],['slow','Slow'],['quick','Quick']]],
 ['jobs','Owners’ jobs',[['kept','Kept'],['lost','Lost']]],
 ['loan','Old loans',[['fixed','Cheap fixed'],['floating','Floating']]],
],s);
const home=(g,x,z,col=C.brown)=>{const o=g.group(x,0,z);g.box(o,.9,.65,.8,.05,g.mat(C.white),0,.33,0);g.box(o,.68,.68,.84,.03,g.mat(col),0,.65,0).rotation.z=Math.PI/4;return o};
function curve(g,c){
 const X=r=>-3.9+(r-2)*1.9,Z=v=>2.4-v/65;
 g.slab(0,0,9.6,6.6,C.mist,.08);
 const pts=[2,2.5,3,3.5,4,4.5,5,5.5,6].map(r=>[X(r),Z(value(r))]);
 pts.slice(1).forEach((p,i)=>g.link(pts[i],p,C.sky,.14));
 for(const r of [2,4,6])g.label(r+'%',X(r),0,3.9);
 g.label('Interest rate →',1.4,0,5);g.label('Price ↑',-3.7,0,-4.4);
 const h=home(g,X(6),Z(value(6))),tag=g.label(money(value(6)),X(6),0,Z(value(6))-1.9,'num');
 const rent=g.label('Rent stays $6 a year',1.1,0,-6.8,'pill');
 const events=[
  a=>{place(g,h,X(c.rate),0,Z(value(c.rate)),a);tag.set(money(value(c.rate)));tag.at(X(c.rate),0,Z(value(c.rate))-1.9);return c.rate===6?'The rate stays at 6%, so this rent is valued at $100.':'The rate falls to '+c.rate+'%. The same house slides up the curve.'},
  ()=>'The same $6 of rent is now valued at '+money(value(c.rate))+'.',
  ()=>c.rate===6?'Nothing about the house or the rate changed.':'The house is no better, yet its price rose.',
 ];
 return steps({price:value(c.rate)},c.rate<6,'One house, one rent. The curve gives its value at each interest rate.',events,900);
}
function towns(g,c){
 const r=town(c),task=tasks[c.task];
 g.slab(0,-1.2,9.6,3.8,C.mist,.08);
 for(let i=0;i<6;i++)home(g,-4+i*.85*1.1,-2.2,C.brown).scale.setScalar(.75);
 for(let i=0;i<6;i++)g.slab(-4+i*.94,-.3,.75,.75,C.pale,.14);
 g.label('Old homes',-1.6,0,-3.9);g.label('Plots',-1.6,0,.8);
 const buyers=Array.from({length:6},(_,i)=>g.person(-4+i*1.05,2.3,C.cyan));
 g.label('New buyers',-1.4,0,3.7);
 const tag=g.label('Price $100',3.6,0,-1.2,'num');
 const events=[
  a=>{if(a)buyers.forEach(p=>g.hop(p));return 'Credit gets cheap. Six new buyers can now bid.'},
  a=>{for(let i=0;i<r.homes;i++){const o=home(g,-4+i*.94,-.3,C.green);o.scale.setScalar(.75);if(a)g.hop(o);buyers[i].visible=false}return r.homes?r.homes+' new homes are built.':'No new home may be built.'},
  ()=>{tag.set('Price '+money(r.price),'num'+(r.price>100?' bad':''));return (6-r.homes)+' buyers compete for the old homes. Price: '+money(r.price)+'.'},
 ];
 events.push(()=>r.homes===6?'The extra demand became homes, not a higher price.':r.homes?'Part of the demand became homes, and part pushed up the price.':'All the extra demand went into the price.');
 return steps(r,task?task.solved(c,c):r.homes===6,'Same cheap credit, different building rules. Watch homes and price.',events,900);
}
function sales(g,c){
 const r=fall(c);
 g.slab(0,-1,9.6,4,C.mist,.08);
 const owners=Array.from({length:6},(_,i)=>{const x=-3.75+i*1.5;const h=home(g,x,-2);return {x,h,p:g.person(x,-.4,C.cyan)}});
 g.label('Owners',0,0,-3.7);g.label('Put up for sale',0,0,3.7);
 const tag=g.label('Price $100',0,0,5,'num');
 const events=[
  a=>{if(a)owners.forEach(o=>g.shake(o.h));return 'Rates jump. New buyers can borrow less.'},
  a=>{owners.forEach((o,i)=>{if(i<r.forced){o.p.m.color.set(C.red);place(g,o.p,o.x,0,2,a)}});return r.forced?r.forced+' owners cannot go on paying and must sell.':'Every owner can keep paying, so they wait.'},
  ()=>{tag.set('Price '+money(r.price),'num'+(r.price<98?' bad':''));return 'Prices settle at '+money(r.price)+'.'},
 ];
 events.push(()=>r.forced?'Forced sales made the fall bigger.':'Owners who can wait keep the fall small.');
 return steps(r,tasks.sell.solved(c,c),'Six owners before a rate jump. Who has to sell?',events,900);
}
export function timeline(g,c){return 'rate' in c?curve(g,c):'build' in c?towns(g,c):sales(g,c)}
export const miss={
 towns:(s,c)=>tasks.towns.solved(s,c)?'':c.want==='homes'?(c.build==='slow'?'Slow building turns only half of the new demand into homes. The rest still pushes up the price.':'With building blocked, no new homes appear and the demand goes into the price.'):'Here new homes get built and absorb some of the demand, so it does not all turn into a higher price.',
 sell:(s,c)=>tasks.sell.solved(s,c)?'':c.want==='hold'?(c.jobs==='lost'?'Owners who lose their jobs cannot go on paying, so some must sell and the price drops further.':'Floating loans make payments jump with rates, so some owners must sell.'):(c.jobs==='kept'?'Owners with secure jobs can mostly wait, so fewer homes are forced onto the market.':'Cheap fixed loans keep payments steady, so not every owner under strain has to sell.'),
};
