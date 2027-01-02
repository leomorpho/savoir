// A design serves every field at once. A field has to be shared.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers} from '../../../../cards/steps.js';
import {page,cross,padlock} from '../../../../cards/parts.js';

// Food per farmer: crowding one field shrinks each share, a design raises every share.
export const share=c=>c.add==='design'?3:c.add==='farmer'?1.5:2;
export const research=c=>({done:c.support!=='none',open:c.support!=='patent'});
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 grow:{
  make:r=>({task:'grow',fields:pick(r,[2,3,4]),add:'farmer',show:['add']}),
  q:s=>s.fields+' farmers already work their fields. Make one change that leaves no farmer with a smaller share and raises every share.',
  solved:(s,c)=>c.add==='design',
  answer:()=>({add:'design'}),
  why:()=>'A better design is used in every field at once. Using it in one takes nothing from another.',
  real:'Finding the design still costs people, time and money.'},
 fund:{
  make:r=>({task:'fund',users:pick(r,[3,4]),support:'none',show:['support']}),
  q:s=>'A discovery helps '+s.users+' other firms that pay nothing, and the inventor alone cannot cover its cost. Get it made and leave it free to build on.',
  solved:(s,c)=>{const v=research(c);return v.done&&v.open},
  answer:()=>({support:'grant'}),
  why:()=>'A grant covers the missing cost without locking the idea. It still has to be paid for, and choosing projects is hard.',
  real:'A patent also pays inventors, at the price of higher charges and slower follow-on work.'},
};
export const miss={
 grow:(s,c)=>c.add==='nothing'?'Nothing changes, so no share rises. Look for something that every field can use at once.':'The extra farmer must share one field, so shares there shrink. Land and hours are used up in a way a design is not.',
 fund:(s,c)=>c.support==='patent'?'The patent pays the inventor, but others must now pay or wait before they build on the idea.':'The inventor keeps only part of the benefit, which is below the cost, so the discovery is never made.',
};
export const figures={seed:{fields:1,add:'nothing',show:['fields']}};
export const button='Plant the fields';
export const settings=s=>shown([
 numbers('fields','Fields',[1,2,4]),
 choices('add','Change',{nothing:'Nothing',farmer:'Extra farmer',design:'Better design'}),
 choices('support','Support',{none:'None',patent:'Patent',grant:'Public grant'}),
],s);
const spots=[[-3,-1],[0,-1],[3,-1],[0,2.4]];
function field(g,x,z){g.slab(x,z,2.5,2.4,C.wood,.16);for(let i=-1;i<2;i++)g.slab(x+i*.7,z,.25,2,C.brown,.22)}
function crop(g,x,z,n,a){for(let i=0;i<n;i++){const b=g.ball(x-.7+(i%3)*.7,.45,z+.5-Math.floor(i/3)*.8,C.green,.28);if(a)g.hop(b)}}
export function timeline(g,c){
 if(c.task==='fund')return fund(g,c);
 if(c.task){
  const n=c.fields,ok=c.add==='design',at=spots.slice(0,n);
  at.forEach(([x,z])=>{field(g,x,z);g.person(x-.8,z+.3,C.purple)});
  return steps({},ok,'Each farmer has one field and the same seed. Watch every share of food.',[
   a=>{
    if(c.add==='farmer'){const [x,z]=at[0],p=g.person(x+.8,z+.3,C.gold);if(a)g.hop(p);return 'A second farmer joins one field and shares its soil and space.'}
    if(c.add==='design'){for(const [x,z] of at){const p=page(g,x,1.5,z-1,C.sky,{w:.8,h:.9});if(a)g.hop(p)}return 'Every farmer gets the same better design. Nobody gives theirs up.'}
    return 'No one and nothing new arrives on the fields.';
   },
   a=>{at.forEach(([x,z],i)=>crop(g,x,z,c.add==='design'?5:c.add==='farmer'&&!i?1:3,a));
    return ok?'Every field grows more. One idea worked in all of them at once.':c.add==='farmer'?'Total food may rise, but each share in the crowded field falls.':'Each farmer gathers what they did before.'},
  ],1300);
 }
 const n=c.fields,at=spots.slice(0,n);
 at.forEach(([x,z])=>field(g,x,z));
 const design=page(g,0,1.4,-4.2,C.sky,{w:1.2,h:1.3});
 g.label('One seed design',0,0,-5.5);
 return steps({},true,'One design, and '+n+(n>1?' fields':' field')+'. Watch whether the design gets used up.',[
  a=>{at.forEach(([x,z])=>{g.link([0,-3.6],[x,z-1],C.sky,.14);const p=page(g,x,1.1,z-.7,C.sky,{w:.65,h:.75});if(a)g.hop(p)});return 'The design reaches every field. The original is still whole.'},
  a=>{at.forEach(([x,z])=>crop(g,x,z,5,a));return 'Every field gets the full gain. Land must be shared, but this idea need not be.'},
 ],1300);
}
function fund(g,c){
 const v=research(c),ok=v.done&&v.open,users=c.users;
 g.slab(0,-3,3.4,2.4,C.pale);g.person(-1,-3,C.blue);g.label('Inventor',0,0,-5);
 const xs=Array.from({length:users},(_,i)=>(i-(users-1)/2)*2.5);
 for(const x of xs){g.slab(x,2.8,2,1.8,C.mist);g.person(x,2.8,C.purple)}
 g.label('Other firms',0,0,4.9);
 return steps(v,ok,'The other firms would gain, but none of them pays the inventor.',[
  a=>{
   if(c.support==='grant'){const coin=g.disc(3.6,.2,-3,.6,.3,C.gold);g.label('Grant',3.6,0,-5);if(a)g.hop(coin)}
   if(c.support==='patent'){const p=padlock(g,1,.3,-2.4,C.gold);if(a)g.hop(p)}
   return c.support==='grant'?'Public money covers the cost the inventor could not recover.':c.support==='patent'?'A patent lets the inventor charge others for a while.':'The inventor can count only its own gain, which is below the cost.';
  },
  a=>{
   if(!v.done){cross(g,.8,1.4,-3,1.4);return 'The discovery is not made, so the other firms gain nothing either.'}
   const d=page(g,.6,1.2,-3,C.sky,{w:.9,h:1});
   for(const x of xs){g.link([0,-1.8],[x,1.9],v.open?C.sky:C.mute,.14);if(v.open){const p=page(g,x+.6,1,2.6,C.sky,{w:.6,h:.7});if(a)g.hop(p)}else padlock(g,x+.6,.4,2.8,C.red)}
   return v.open?'The idea is made, and every other firm can build on it.':'The idea is made, but the other firms must pay or wait to use it.';
  },
 ],1400);
}
