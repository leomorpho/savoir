// Fields eating into a forest, then a chain from gas to bread.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Plots of farmland out of 18. Illustrative.
export function farm({high,demand}){const plots=high?(demand?12:4):8;return {plots,trees:18-plots,was:8}}
export function bread({dear,gas}){return {dearer:dear&&gas}}
export const tasks={
 forest:{
  make(r){const want=pick(r,['spare','clear']);return {task:'forest',want,high:false,demand:want==='spare',show:['high','demand']}},
  q:s=>s.want==='spare'?'Use a yield gain to leave more forest than before.':'Show how a yield gain can end in more forest being cleared.',
  solved:(s,c)=>c.high&&c.demand===(c.want==='clear'),
  answer:s=>({high:true,demand:s.want==='clear'}),
  why:s=>s.want==='spare'?'With demand fixed, each field gives more, so fewer fields are needed.':'Each cleared field now earns more, so where demand and rules allow, clearing spreads.',
  real:'Efficiency alone does not protect a forest.'},
 gas:{
  make(r){const want=pick(r,['dearer','steady']);return {task:'gas',want,dear:false,gas:want==='steady',show:['dear','gas']}},
  q:s=>s.want==='dearer'?'Let a gas price shock reach the price of bread.':'A gas price shock happens. Find the fertiliser supply that does not pass it on.',
  solved:(s,c)=>c.dear&&c.gas===(c.want==='dearer'),
  answer:s=>({dear:true,gas:s.want==='dearer'}),
  why:s=>s.want==='dearer'?'Gas is used to make much nitrogen fertiliser, so its price passes along to the loaf.':'Fertiliser that does not use gas does not carry this shock to the field.',
  real:'Most hydrogen for nitrogen fertiliser comes from natural gas.'},
};
export const figures={
 field:{high:true,demand:false,show:['demand']},
 loaf:{dear:false,gas:true,show:['dear']},
};
export const button='Grow the crop';
export const settings=s=>shown([
 toggle('high','Yield','Low','High'),
 toggle('demand','Demand','Fixed','Grows'),
 toggle('dear','Gas price','Normal','Shock'),
 toggle('gas','Fertiliser','Other source','From gas'),
],s);
export function timeline(g,c){return c.high!=null?land(g,c):chain(g,c)}
function land(g,c){
 const r=farm(c);
 const plots=Array.from({length:18},(_,i)=>{
  // fill column by column so the field advances into the trees
  const x=-4.25+Math.floor(i/3)*1.7,z=-2+(i%3)*2;
  const slab=g.slab(x,z,1.55,1.75,i<8?C.gold:C.mint,.15);
  const tree=g.group(x,.15,z);g.box(tree,.18,.5,.18,.05,g.mat(C.brown),0,.25,0);tree.add(g.ball(0,.85,0,C.green,.55));tree.visible=i>=8;
  return {slab,tree};
 });
 g.label('Fields',-3.4,0,-4.6);g.label('Forest',3.4,0,-4.6);
 const note=g.label('Field plots: 8',0,0,4.9);
 const draw=a=>plots.forEach((p,i)=>{const field=i<r.plots;p.slab.m.color.set(field?C.gold:C.mint);const was=p.tree.visible;p.tree.visible=!field;if(a&&!was&&!field)g.tween(500,q=>p.tree.scale.setScalar(Math.max(.01,q)))});
 return steps(r,c.task?tasks[c.task].solved(c,c):r.plots<8,'Gold plots are farmed. The rest is forest.',[
  ()=>c.high?'Better inputs let each plot grow much more.':'Each plot grows as little as before.',
  ()=>c.demand?'Buyers want more as the harvest pays better.':'Buyers want the same amount as before.',
  a=>{draw(a);note.set('Field plots: '+r.plots,r.plots<8?'green':r.plots>8?'bad':'');return r.plots<8?'Fewer plots meet demand, and forest returns.':r.plots>8?'Farming pays more per plot, and the field moves into the trees.':'The field stays where it was.'},
 ],950);
}
function chain(g,c){
 const r=bread(c),X=[-4,-1.35,1.35,4];
 X.forEach(x=>g.slab(x,0,2,2.4,C.floor,.1));
 const tank=g.disc(X[0],.1,0,.65,1.3,c.gas?C.steel:C.cyan);
 const plant=g.group(X[1],.1,0);g.box(plant,1.3,.9,1.1,.05,g.mat(C.white),0,.45,0);g.box(plant,.3,.8,.3,.05,g.mat(C.mute),.35,1.2,0);
 const field=g.group(X[2],.1,0);for(let i=0;i<4;i++)g.box(field,1.5,.3,.18,.04,g.mat(C.green),0,.15,-.6+i*.4);
 const loaf=g.group(X[3],.1,0);g.box(loaf,1.4,.7,.9,.3,g.mat(C.wood),0,.35,0);
 [c.gas?'Gas':'Other','Fertiliser','Field','Bread'].forEach((t,i)=>g.label(t,X[i],0,i%2?3.6:2.3));
 const parcel=g.disc(X[0],2,0,.4,.2,c.dear?C.red:C.gold);
 const note=g.label('',0,0,-3.8);
 const go=(i,a)=>{const to=[X[i],2,0];if(a)g.move(parcel,to,600,.8);else parcel.position.set(...to)};
 return steps(r,c.task?tasks[c.task].solved(c,c):r.dearer,'Follow a cost from the gas tank to the loaf.',[
  a=>{if(a&&c.dear)g.shake(tank);return c.dear?'The gas price jumps.':'The gas price is normal.'},
  a=>{go(1,a);if(!r.dearer)parcel.m.color.set(C.gold);return c.gas?'Fertiliser is made using hydrogen from gas.':'This fertiliser is made without gas.'},
  a=>{go(2,a);if(!r.dearer)parcel.m.color.set(C.gold);return 'Farmers buy it for their fields.'},
  a=>{go(3,a);if(!r.dearer)parcel.m.color.set(C.gold);note.set(r.dearer?'Bread costs more':'No shock to bread',r.dearer?'bad':'green');return r.dearer?'The higher cost reaches the loaf.':'No gas shock reaches the loaf.'},
 ],850);
}
export const miss={
 forest:(s,c)=>!c.high?'The yield did not rise, so this is not the effect of a yield gain.':c.want==='spare'?'Demand grows with profit here, and the field advances into the forest.':'With demand fixed, fewer plots are needed and forest is spared.',
 gas:(s,c)=>!c.dear?'There is no gas price shock here, so nothing can be passed along.':c.want==='dearer'?'This fertiliser does not use gas, so the shock stops at the tank.':'Gas goes into this fertiliser, so the shock travels on to bread.',
};
