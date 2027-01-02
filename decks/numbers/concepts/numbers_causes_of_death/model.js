// The same death tiles give a different ranking when boxes are split, and rank hides who reaches old age.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

export function ranking(cancers,heart){
 const list=cancers==='together'?[['All cancers',7],['Heart',heart],['Stroke',4]]:[['Heart',heart],['Stroke',4],['Lung cancer',3],['Gut cancer',2],['Breast cancer',2]];
 return list.sort((a,b)=>b[1]-a[1]);
}
export const fair=c=>c.measure==='rate'&&c.ages==='old';
export const tasks={
 headline:{
  make:r=>{const want=pick(r,['Heart','All cancers']),heart=pick(r,[5,6]);return {task:'headline',want,heart,cancers:want==='Heart'?'together':'apart',show:['cancers']}},
  q:s=>'The death records cannot change. Group cancers so that '+(s.want==='Heart'?'heart disease':'cancer')+' comes first in the ranking.',
  solved:(s,c)=>ranking(c.cancers,s.heart)[0][0]===s.want,
  answer:s=>({cancers:s.want==='Heart'?'apart':'together'}),
  why:s=>s.want==='Heart'?'Listed one by one, no single cancer beats heart disease.':'Added into one box, the cancers outweigh heart disease.',
  real:'Check what each category includes before comparing two reports.'},
 protect:{
  make:r=>({task:'protect',disease:pick(r,['Dementia','Bowel cancer']),measure:'rank',ages:'all',show:['measure','ages']}),
  q:s=>s.disease+' ranks low in a country where many die young. Set up a check of whether older people there are protected.',
  solved:(s,c)=>fair(c),
  answer:()=>({measure:'rate',ages:'old'}),
  why:()=>'Death rates among people of the same older ages are not lowered by earlier deaths from other causes.',
  real:'A rank depends on every other cause on the list.'},
};
export const miss={
 headline:(s,c)=>c.cancers==='together'?'With all cancers in one box they outnumber heart disease, so heart disease does not lead.':'Split by type, each cancer is small, so cancer does not lead the list.',
 protect:(s,c)=>c.measure!=='rate'&&c.ages!=='old'?'A rank over all ages is shaped by who dies young and by what else is on the list.':c.measure!=='rate'?'Even among older people, a rank depends on the other causes. Compare death rates instead.':'A rate over all ages is still low where few people reach old age. Compare the same older ages.',
};
export const figures={list:{cancers:'apart',heart:5,show:['cancers']}};
export const button='Sort the causes';
export const settings=s=>shown([
 choices('cancers','Cancers',{apart:'Listed apart',together:'One group'}),
 choices('measure','Measure',{rank:'Rank',rate:'Death rate'}),
 choices('ages','People',{all:'All ages',old:'Same old ages'}),
],s);
export function timeline(g,c){
 if(c.task==='protect')return protect(g,c);
 const list=ranking(c.cancers,c.heart),ok=c.task?list[0][0]===c.want:true;
 for(let i=0;i<list.length;i++)g.link([-1.9,-3.8+i*1.9],[4.5,-3.8+i*1.9],C.mute,.08);
 const col={'All cancers':C.purple,'Lung cancer':C.purple,'Gut cancer':C.purple,'Breast cancer':C.purple,Heart:C.blue,Stroke:C.cyan};
 const events=list.map(([name,n],i)=>a=>{
  const z=-3.8+i*1.9;
  g.label(name,-3.9,0,z);
  for(let k=0;k<n;k++){const t=g.slab(-1.6+k*.72,z,.6,.9,col[name],.3);if(a)g.hop(t)}
  if(i<list.length-1)return name+' takes place '+(i+1)+' with '+n+' tiles.';
  if(c.task)return ok?'The wanted cause now heads the list, with the same tiles.':'A different cause heads the list with this grouping.';
  return c.cancers==='together'?'Added together, cancers come first. No death changed.':'Listed apart, heart disease leads. No death changed.';
 });
 return steps({},ok,'Each tile is one death. Watch the causes line up from largest to smallest.',events,900);
}
function protect(g,c){
 const ok=fair(c);
 g.slab(-2.9,0,4.6,6,C.mint,.1);g.slab(2.9,0,4.6,6,C.wood,.1);
 g.label('Many die young',-2.9,0,-4.2);g.label('Most grow old',2.9,0,-4.2);
 const at=(x,i)=>[x-1.5+(i%4),-1.8+Math.floor(i/4)*1.2];
 for(const [x,old] of [[-2.9,4],[2.9,10]])for(let i=0;i<12;i++){const [px,pz]=at(x,i);g.disc(px,.15,pz,.38,.4,i<old?C.steel:C.off)}
 const note=g.label('Disease deaths',0,0,4.6);
 return steps({},ok,'Grey discs reached old age. Black discs died young.',[
  a=>{for(const [x,n] of [[-2.9,1],[2.9,2]]){for(let i=0;i<n;i++){const [px,pz]=at(x,i);const d=g.disc(px,.55,pz,.3,.2,C.red);if(a)g.hop(d)}}return 'Red marks a death from the disease. Fewer are seen where few grow old.'},
  a=>{
   if(c.ages==='old')for(const x of [-2.9,2.9])g.slab(x,3.3,4.4,.3,C.gold,.3);
   note.set(ok?'1 of 4 · 2 of 10':c.measure==='rank'?'Rank only':'1 and 2 of 12');
   return ok?'Among those who reached old age, the disease is no rarer on the left.':c.measure==='rank'?'A rank cannot show how likely the disease is at a given age.':'Over all ages the left looks safer, because few there grow old.';
  },
 ],1400);
}
