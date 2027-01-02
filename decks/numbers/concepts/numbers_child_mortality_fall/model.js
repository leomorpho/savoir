// A tool saves only the child it reaches, and a world total follows where the births are.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
import {cross} from '../../../../cards/parts.js';

export const saved=(need,add)=>need==='diarrhoea'?add==='home':add==='birth';
// Deaths per year: 10 births in each place to start; risk 1 in the safer place, 3 in the riskier.
export const deaths=c=>{const births=c.move==='high'?[5,15]:c.move==='low'?[15,5]:[10,10],k=c.risk==='up'?2:1;return (births[0]*1+births[1]*3)*k/10};
export const tasks={
 reach:{
  make:r=>{const need=pick(r,['diarrhoea','birth']);return {task:'reach',need,add:'stock',show:['add']}},
  q:s=>s.need==='diarrhoea'?'A child at home has diarrhoea and the salts sit in town. What should be added?':'A birth at home is going wrong. The town has plenty of packets and vaccines. What should be added?',
  solved:(s,c)=>saved(s.need,c.add),
  answer:s=>({add:s.need==='diarrhoea'?'home':'birth'}),
  why:s=>s.need==='diarrhoea'?'Salts help only when someone gets them to the child and mixes them in time.':'Difficult labour needs skilled care at the moment of birth, which no stock can give.',
  real:'Match the tool to the cause of death, and check that it reaches the child.'},
 total:{
  make:r=>({task:'total',year:pick(r,['next year','in ten years']),move:'none',risk:'up',show:['move','risk']}),
  q:s=>'Show how the yearly total of child deaths can rise '+s.year+' although no place has become more dangerous.',
  solved:(s,c)=>c.risk==='same'&&deaths(c)>deaths({move:'none',risk:'same'}),
  answer:()=>({move:'high',risk:'same'}),
  why:()=>'More births happen where the risk is already high, so the total rises while each risk stays put.',
  real:'Compare yearly totals only within one data series.'},
};
export const miss={
 reach:(s,c)=>s.need==='diarrhoea'?c.add==='stock'?'More packets in town do not reach the child at home in time.':'A birth attendant helps at birth, but this child needs fluid and salt brought home.':c.add==='stock'?'More stock in town cannot treat a birth that is going wrong at home.':'A home visit with packets cannot manage a dangerous labour.',
 total:(s,c)=>c.risk==='up'?'Here the places became more dangerous, which the question rules out.':c.move==='none'?'Births and risks are unchanged, so the yearly total is unchanged too.':'Births move to the safer place, so the total falls instead of rising.',
};
export const figures={post:{need:'birth',add:'stock',show:['add']}};
export const button='Send help';
export const settings=s=>shown([
 choices('add','Add',{stock:'More packets',home:'Home visits',birth:'Birth attendant'}),
 choices('move','More births in',{none:'Neither',low:'Safer place',high:'Risky place'}),
 ['risk','Risk per child',[['same','Unchanged'],['up','Higher']]],
],s);
export function timeline(g,c){
 if(c.task==='total'){
  const births=c.move==='high'?[5,15]:c.move==='low'?[15,5]:[10,10],d=deaths(c),ok=c.risk==='same'&&d>4;
  g.slab(-2.9,-1,4.6,5.6,C.mint);g.slab(2.9,-1,4.6,5.6,C.blush);
  g.label('Safer place',-2.9,0,-5);g.label('Risky place',2.9,0,-5);
  const total=g.label('Deaths: 4',0,0,4.8);
  const draw=(ns,a)=>ns.forEach((n,k)=>{for(let i=0;i<n;i++){const o=g.disc((k?1.4:-4.4)+(i%4)*1,.15,-3+Math.floor(i/4)*1.15,.35,.35,C.purple);if(a)g.hop(o)}});
  return steps({},ok,'Each disc is a birth. One side carries three times the risk.',[
   a=>{draw(births,a);return c.move==='none'?'Births are spread evenly.':'Births shift toward the '+(c.move==='high'?'riskier':'safer')+' place.'},
   a=>{total.set('Deaths: '+d);if(c.risk==='up')for(const x of [-2.9,2.9])g.slab(x,2.4,4.4,.35,C.red,.4);
    return ok?'The total rises although each place is as safe as before.':c.risk==='up'?'The risks themselves went up, so this is a different story.':d<4?'More births in the safer place bring the total down.':'Nothing shifted, so the total stays the same.'},
  ],1400);
 }
 const task=c.task==='reach',ok=task?saved(c.need,c.add):saved(c.need,c.add);
 g.slab(-3.4,-2.2,3.2,3,C.pale);g.label('Town store',-3.4,0,-4.6);
 for(let i=0;i<4;i++)g.slab(-4.2+(i%2)*1.2,-2.8+Math.floor(i/2)*1.1,.9,.8,C.gold,.35);
 g.slab(3.2,1.6,3.6,3.2,C.wood);g.label(c.need==='birth'?'Birth going wrong':'Sick child',3.2,0,4.6);
 g.person(2.6,1.6,C.purple);g.disc(4,.22,1.6,.35,.5,C.red);
 g.link([-2,-1.2],[1.6,1],C.grey,.3);
 return steps({},ok,'The child is at home. Watch whether the help gets there.',[
  a=>{
   if(c.add==='stock'){for(let i=0;i<3;i++){const b=g.slab(-3.9+i*.6,-.5,.5,.5,C.gold,.35);if(a)g.hop(b)}return 'More packets arrive at the store in town.'}
   const w=g.person(-3.4,-1.4,c.add==='birth'?C.green:C.cyan);place(g,w,1.4,.22,1.8,a);
   return c.add==='birth'?'A skilled, equipped helper comes to the birth.':'A health worker carries packets to the home.';
  },
  a=>{
   if(ok)return c.need==='birth'?'Skilled help is there when labour goes wrong.':'The salts reach the child in time and are mixed.';
   const x=cross(g,4,1.2,1.6,1.1);if(a)g.shake(x);
   return c.add==='stock'?'Nothing leaves town, so the child is not reached.':'This help does not treat what is endangering the child.';
  },
 ],1400);
}
