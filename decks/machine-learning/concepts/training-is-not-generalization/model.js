import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';
import {splits} from './data.js';
// Gini splits use training labels only. Ties prefer the first feature and lower threshold.
export function fit(rows,depth){
 const n=rows.filter(p=>p[3]===1).length,pred=+(n>rows.length/2);
 if(!depth||n===0||n===rows.length)return {pred};
 let best;
 for(const f of [1,2]){
  const values=[...new Set(rows.map(p=>p[f]))].sort((a,b)=>a-b);
  for(let j=1;j<values.length;j++){
   const t=(values[j-1]+values[j])/2,L=rows.filter(p=>p[f]<=t),R=rows.filter(p=>p[f]>t);
   const impurity=a=>{const q=a.filter(p=>p[3]===1).length/a.length;return a.length*2*q*(1-q)};
   const cost=impurity(L)+impurity(R);
   if(!best||cost<best.cost-1e-10)best={cost,f,t,L,R};
  }
 }
 return best?{f:best.f,t:best.t,left:fit(best.L,depth-1),right:fit(best.R,depth-1)}:{pred};
}
export const predict=(tree,p)=>tree.pred!==undefined?tree.pred:predict(p[tree.f]<=tree.t?tree.left:tree.right,p);
export function run({split=0,depth}){
 const {train,valid}=splits[split],tree=fit(train,depth);
 const errors=rows=>rows.filter(p=>predict(tree,p)!==p[3]);
 return {tree,train,valid,trainBad:errors(train),validBad:errors(valid)};
}
const best=s=>Math.min(...[1,2,8].map(depth=>run({...s,depth}).validBad.length));
export const tasks={
 fix:{
  make:r=>({task:'fix',split:r()<.5?0:1,depth:8,show:['depth']}),
  q:()=> 'Choose the tree with the fewest errors on these held-out flowers. Fit each candidate before comparing.',
  solved:(s,c)=>run(c).validBad.length===best(s),
  answer:()=>({depth:2}),
  why:()=>'<kbd>Two levels</kbd> makes fewer held-out errors here. A perfect training fit alone would choose the wrong tree.',
  real:'These held-out cases are validation data used for selection. A final test must remain separate.'},
 break:{
  make:r=>({task:'break',split:r()<.5?0:1,depth:2,show:['depth']}),
  q:()=> 'Fit every training flower correctly, yet make more held-out errors than the two-level tree.',
  solved:(s,c)=>run(c).trainBad.length===0&&run(c).validBad.length>run({...s,depth:2}).validBad.length,
  answer:()=>({depth:8}),
  why:()=>'<kbd>Full depth</kbd> isolates a training exception. Its extra region also misclassifies held-out flowers.',
  real:'A flexible rule can match known examples and still make a worse choice on new inputs.'},
};
export const figures={demo:{split:0,depth:8,show:['depth']}};
export const button='Fit, then reveal';
export const settings=s=>shown([['depth','Tree',[[1,'One split'],[2,'Two levels'],[8,'Full depth']]]],s);
export function timeline(g,c){
 const r=run(c),x=v=>(v-5)*2,z=v=>4.6-(v-.8)*4.6,colors=[C.purple,C.cyan];
 g.link([-4.3,4.8],[4.3,4.8],C.steel,.07);g.link([-4.3,4.8],[-4.3,-4.3],C.steel,.07);
 g.label('petal length · cm',0,0,6.1);g.label('petal width · cm',0,0,-5.8);
 const training=g.label('● training',0,0,-4.6);
 const validation=g.label('◆ held out',0,0,5.1);
 r.train.forEach(p=>g.ball(x(p[1]),.25,z(p[2]),colors[p[3]],.14));
 function regions(t,a=2.9,b=7.1,d=.8,e=2.7){
  if(t.pred!==undefined){g.slab(x((a+b)/2),z((d+e)/2),(b-a)*2,(e-d)*4.6,t.pred?C.pale:C.lilac,.04);return}
  if(t.f===1){regions(t.left,a,t.t,d,e);regions(t.right,t.t,b,d,e);g.link([x(t.t),z(d)],[x(t.t),z(e)],C.steel,.06)}
  else{regions(t.left,a,b,d,t.t);regions(t.right,a,b,t.t,e);g.link([x(a),z(t.t)],[x(b),z(t.t)],C.steel,.06)}
 }
 function mark(p){const o=g.group(x(p[1]),.48,z(p[2]));for(const a of [-.78,.78])g.box(o,.48,.05,.065,.015,g.mat(C.red),0,0,0).rotation.y=a}
 return steps(r,c.task?tasks[c.task].solved(c,c):r.validBad.length<=1,
  'Round flowers train the tree; colour shows species. Diamonds stay hidden until the rule is fixed.',[
  ()=>{regions(r.tree);r.trainBad.forEach(mark);training.set('● training: '+r.trainBad.length+' wrong','pill');return r.trainBad.length?'The fitted regions miss one training flower.':'Extra splits fit every training flower, including an exception.'},
  a=>{r.valid.forEach(p=>{const o=g.group(x(p[1]),.3,z(p[2]));g.box(o,.23,.12,.23,.01,g.mat(colors[p[3]]),0,0,0).rotation.y=.78;if(a)g.hop(o)});r.validBad.forEach(mark);validation.set('◆ held out: '+r.validBad.length+' wrong','pill');return 'Reveal 24 flowers excluded from fitting. Red crosses mark their errors.'},
  ()=>c.depth===8?'Perfect training fit still makes '+r.validBad.length+' held-out errors; the extra regions do not travel as well.':c.depth===2?'This tree leaves one training error but makes fewer held-out errors than the full tree.':'One split misses structure that the two-level tree captures on these held-out cases.',
 ],1350);
}
export const miss={
 fix:(s,c)=>c.depth===8?'The full tree fits all training flowers, but its small extra region makes more held-out errors than the two-level tree.':'One split is too simple here. It makes more held-out errors than the two-level tree.',
 break:(s,c)=>c.depth===2?'The two-level tree still misses one training flower. It has the best held-out result here, so it does not produce the requested failure.':'One split still misses a training flower. It does not achieve the perfect training fit requested.',
};
