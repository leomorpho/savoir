// A comparison helps only if little else changes across it, and neighbours are not separate tests.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
import {flag,cross} from '../../../../cards/parts.js';

export const clean=c=>c.pair==='near'&&!c.river;
export const count=c=>c.unit==='cluster'?c.clusters:c.clusters*6;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 line:{
  make:r=>({task:'line',subject:pick(r,['living standards','road building']),pair:'far',river:true,show:['pair','river']}),
  q:s=>'You study whether an old colonial boundary changed '+s.subject+'. Pick the comparison where nature and older divides are least mixed in.',
  solved:(s,c)=>clean(c),
  answer:()=>({pair:'near',river:false}),
  why:()=>'Neighbours on each side share climate and soil. A line that follows no other divide leaves old rule as the clearer difference.',
  real:'Even a clean local result need not show how much rule matters between whole countries.'},
 clumps:{
  make:r=>({task:'clumps',clusters:pick(r,[2,3]),unit:'district',show:['unit']}),
  q:s=>'Districts sit in '+s.clusters+' tight clumps, and neighbours share soil, markets and history. Count the evidence in a way that does not overstate it.',
  solved:(s,c)=>c.unit==='cluster',
  answer:()=>({unit:'cluster'}),
  why:s=>'Counting '+s.clusters*6+' districts treats near copies as separate tests. Their shared setting makes each clump closer to one observation.',
  real:'Methods can allow for partial dependence. Counting clumps is the simple, cautious picture.'},
};
export const miss={
 line:(s,c)=>c.pair==='far'?'Distant villages differ in climate, soil and much else, so a gap between them could come from many things.':'This line follows a river that already divided the two sides, so the gap may come from the river and not from past rule.',
 clumps:()=>'Neighbouring districts share much of their history and soil. Counting each as its own test makes the evidence look far larger.',
};
export const figures={villages:{rule:false,show:['rule']}};
export const button='Compare the places';
export const settings=s=>shown([
 toggle('rule','Old colonial rule','Neither side','Left side'),
 choices('pair','Villages',{far:'Far apart',near:'Either side'}),
 toggle('river','Line follows','Nothing natural','A river'),
 choices('unit','One test is',{district:'A district',cluster:'A clump'}),
],s);
function house(g,x,z,col){const o=g.group(x,0,z);g.box(o,.8,.6,.8,.05,g.mat(col),0,.3,0);g.box(o,.95,.2,.95,.05,g.mat(C.brown),0,.7,0);return o}
const hills=(g,x,z)=>{for(const [dx,r] of [[-.7,.8],[.6,.55]])g.disc(x+dx,0,z,r,.35,C.mint)};
export function timeline(g,c){
 if(c.task==='clumps')return clumps(g,c);
 const task=!!c.task,ok=task?clean(c):true,far=c.pair==='far';
 const xl=far?-3.9:-1.8,xr=-xl;
 if(far){g.slab(xl,0,3,6,C.mint,.15);g.slab(xr,0,3,6,C.wood,.15)}else g.slab(0,0,8.4,6,C.mint,.15);
 hills(g,xl,-2);if(!far)hills(g,xr,-2);else g.disc(xr,0,-2,.7,.18,C.brown);
 house(g,xl,0,C.white);house(g,xr,0,C.white);
 g.label('Village A',xl,0,-4.2);g.label('Village B',xr,0,-4.2);
 return steps({},ok,task?'Watch what else differs between the two villages.':'Two villages share climate and soil. Watch the two sides of the old line.',[
  a=>{
   if(c.river){g.slab(0,0,.8,6.2,C.sky,.25);g.label('River',0,0,4.2)}
   else if(!far){for(let z=-2.6;z<3;z+=1)g.slab(0,z,.14,.6,C.dark,.3);g.label('Old line',0,0,4.2)}
   if(c.rule||task){const f=flag(g,xl-1,1,C.purple);if(a)g.hop(f)}
   return task?c.river?'The old boundary runs along a river that separated people already.':far?'The two villages lie far apart, on different land.':'The old line cuts across matching land.':c.rule?'One side once lived under a harsh colonial system. The land stays matched.':'Neither side lived under a different rule. Nothing else was changed.';
  },
  a=>{
   const harsh=c.rule||task;
   const more=(x,n)=>{for(let i=0;i<n;i++){const s=g.slab(x,1.3+i*.65,2,.35,C.off,.22);if(a)g.hop(s)}};
   more(xl,harsh?1:3);more(xr,3);
   if(task)return ok?'Little else differs, so a gap in roads is easier to tie to past rule.':'Too much else differs, so the gap cannot be pinned on past rule.';
   return c.rule?'Fewer roads remain on one side. Such a matched gap is hard to blame on nature.':'The two matched sides look alike. The old system made the difference in this sketch.';
  },
 ],1300);
}
function clumps(g,c){
 const ok=c.unit==='cluster',n=c.clusters;
 const centres=n===2?[-2.7,2.7]:[-3.5,0,3.5];
 const dots=centres.map(x=>Array.from({length:6},(_,i)=>g.disc(x-.55+(i%2)*1.1,.1,-1.8+Math.floor(i/2)*1.1,.45,.35,C.purple)));
 const tally=g.label('Tests',0,0,4.6);
 return steps({},ok,'Each disc is one district with a similar past. Notice how they gather.',[
  a=>{
   centres.forEach((x,i)=>{g.slab(x,-.7,2.6,3.7,[C.pale,C.mint,C.blush][i],.08);g.label('Same soil',x,0,2.4)});
   return 'Inside each clump, districts share soil, markets and history.';
  },
  a=>{
   if(ok)centres.forEach((x,i)=>{dots[i].forEach(d=>{if(a)g.move(d,[x,.1,-.7],450);else d.position.set(x,.1,-.7)});g.disc(x,.5,-.7,.75,.4,C.green)});
   else dots.flat().forEach(d=>{d.m.color.set(C.red);if(a)g.hop(d)});
   tally.set('Tests counted: '+count(c));
   return ok?'Treating each clump as one test avoids counting near copies as fresh proof.':'Every near copy is counted as fresh proof. The evidence looks much stronger than it is.';
  },
 ],1300);
}
