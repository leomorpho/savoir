import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// A tax of 4 per unit. Whoever has more places to go carries less of it.
export function wedge({buyers,sellers}){
 const b=buyers==='many'?1:0,s=sellers==='many'?1:0;
 const buyer=2+s*1-b*1;
 return {buyer,seller:4-buyer};
}
// A tariff test: what happens to the foreign price before the tariff, beside similar untaxed goods.
export function test({foreign,similar}){
 return {bears:foreign==='falls'&&similar==='steady'};
}
export const tasks={
 shift:{
  make(r){return {task:'shift',goal:pick(r,['buyer','seller']),buyers:'few',sellers:'few',show:['buyers','sellers']}},
  q:s=>'A tax of 4 is added to each unit. Make the '+s.goal+'s carry most of it.',
  solved:(s,c)=>wedge(c)[s.goal]>2,
  answer:s=>s.goal==='buyer'?{buyers:'few',sellers:'many'}:{buyers:'many',sellers:'few'},
  why:s=>'The '+s.goal+'s must have few places to go while the other side can easily leave. Who sends the tax in does not matter.',
  real:'Land cannot move, so a local tax can end up lowering its rent or price.'},
 tariff:{
  make(r){return {task:'tariff',size:pick(r,[2,3]),foreign:'stays',similar:pick(r,['steady','falls']),show:['foreign','similar']}},
  q:s=>'A tariff of '+s.size+' is added to imports. Arrange what you would see if foreign makers really bear it.',
  solved:(s,c)=>test(c).bears,
  answer:()=>({foreign:'falls',similar:'steady'}),
  why:()=>'Their price before the tariff falls while similar untaxed goods do not, so the fall is due to the tariff.',
  real:'Shops can absorb part for a while, so watch prices over time.'},
};
export const miss={
 shift:(s,c)=>'Here buyers carry '+wedge(c).buyer+' and sellers '+wedge(c).seller+' of the 4. The side that can walk away escapes more of it.',
 tariff:(s,c)=>c.foreign==='stays'?'Their price before the tariff stays put, so foreign makers receive the same. The tariff is paid on this side of the border.':'Similar untaxed goods fell too, so the drop may be a general price fall and not the tariff.',
};
export const figures={split:{buyers:'few',sellers:'few',show:['buyers']}};
export const button='Add the tax';
export const settings=s=>shown([
 choices('buyers','Buyers’ other options',{few:'Few',many:'Many'}),
 choices('sellers','Sellers’ other options',{few:'Few',many:'Many'}),
 choices('foreign','Foreign pre-tariff price',{stays:'Stays',falls:'Falls'}),
 choices('similar','Untaxed goods',{steady:'Steady',falls:'Fall too'}),
],s);

export function timeline(g,c){
 if(c.task==='tariff'){
  const r=test(c);
  g.link([0,-5],[0,4.5],C.gold,.4);g.label('Border',0,0,-6.2);
  const bike=(x,z,col)=>{for(const d of [-.6,.6])g.disc(x+d,0,z,.45,.14,col);g.box(g.root,1.1,.14,.14,.04,g.mat(col),x,.5,z)};
  bike(-3.2,-2.4,C.blue);bike(-3.2,2.2,C.mute);
  g.label('Foreign bike',-3.2,0,-4.5);g.label('Untaxed good',-3.2,0,4.4);
  const bar=(z,h,col)=>g.slab(2.7,z,h*.6,.8,col,.5);
  const before=[bar(-2.4,6,C.mist),bar(2.2,6,C.mist)];
  const t1=g.label('Price 6',2.7,0,-4.5),t2=g.label('Price 6',2.7,0,4.4);
  return steps(r,tasks.tariff.solved(c,c),'Watch the price before the tariff, and a similar good that pays no tariff.',[
   a=>{if(c.foreign==='falls'){before[0].scale.x=.67;t1.set('Price 4')}return c.foreign==='falls'?'The foreign price before the tariff drops.':'The foreign price before the tariff does not move.'},
   a=>{if(c.similar==='falls'){before[1].scale.x=.67;t2.set('Price 4')}return c.similar==='falls'?'The untaxed good drops just as much.':'The untaxed good holds steady.'},
   ()=>{g.label('Tariff +'+c.size,2.7,0,-.2,'pill gold');return 'The tariff is added on this side of the border.'},
   ()=>r.bears?'Only the taxed price fell: foreign makers are taking less.':'This does not show that foreign makers are bearing it.',
  ],1100);
 }
 const r=wedge(c);
 g.link([-5,0],[5,0],C.dark,.1);g.label('Old price',-2.9,0,-.9);
 const who=(x,z,name,many,col)=>{g.person(x,z,col);g.label(name,x,0,z+(z<0?-3.7:1.8));if(many)for(const dx of [1.5,2.5])g.slab(x+dx*(x<0?-.4:.4),z+(z<0?.2:-.2),.5,.7,C.mint,.9)};
 who(-4,-3,'Buyer',c.buyers==='many',C.blue);who(-4,3,'Seller',c.sellers==='many',C.purple);
 const up=g.label('',2.8,0,-4.4),down=g.label('',2.8,0,4.6);
 return steps(r,c.task?tasks.shift.solved(c,c):true,'A tax of 4 splits into what buyers pay more and what sellers keep less.',[
  ()=>{g.label('Tax 4',0,0,-5,'pill gold');for(let i=0;i<4;i++){g.slab(0,-1.5+i*1,1,.8,C.gold,.35)}return 'The law may name one side. Prices decide the split.'},
  a=>{for(let i=0;i<r.buyer;i++){const t=g.slab(2.8,-.7-i*.8,1.5,.65,C.blue,.4);if(a)g.hop(t)}up.set('Buyer pays +'+r.buyer);return 'The price buyers pay rises by '+r.buyer+'.'},
  a=>{for(let i=0;i<r.seller;i++){const t=g.slab(2.8,.7+i*.8,1.5,.65,C.purple,.4);if(a)g.hop(t)}down.set('Seller keeps −'+r.seller);return 'The price sellers keep falls by '+r.seller+'.'},
  ()=>r.buyer===r.seller?'Neither side can dodge more than the other, so they share the tax.':'The side with more other options escapes more of the tax.',
 ],1100);
}
