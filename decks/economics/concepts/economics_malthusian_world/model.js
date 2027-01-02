import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Fixed land. Food per household over three generations. Large families grow until the gain is shared away.
export function field({advance,families}){
 const homes=[3],food=[2];
 let output=6,n=3;
 for(let gen=0;gen<3;gen++){
  if(gen===0||advance==='repeated')output=gen===0?12:output+6;
  if(families==='large')n=Math.min(n*2,Math.round(output/2));
  homes.push(n);food.push(Math.round(output/n*10)/10);
 }
 const rising=advance==='repeated'&&families==='small';
 return {homes,food,output,rising};
}
// A plague halves the households on the same land.
export function plague({shock,numbers}){
 const first=shock==='plague'?4:2,last=shock==='plague'&&numbers==='low'?4:2;
 return {first,last,fade:first>2&&last===2};
}
export const tasks={
 escape:{
  make(r){return {task:'escape',advance:'once',families:'large',n:pick(r,[1,2]),show:['advance','families']}},
  q:()=>'Land is fixed. Make food per household keep rising over generations.',
  solved:(s,c)=>field(c).rising,
  answer:()=>({advance:'repeated',families:'small'}),
  why:()=>'Gains have to keep coming and families stay small, or the extra food is absorbed by more households.',
  real:'History also had long spells of rising income, and the trap’s grip is debated.'},
 wages:{
  make(r){const goal=pick(r,['fade','stay']);return {task:'wages',goal,shock:'none',numbers:goal==='fade'?'low':'recover',show:['shock','numbers']}},
  q:s=>s.goal==='fade'?'Make survivors’ food per household jump, then slide back.':'Imagine a case where the survivors’ gain lasts.',
  solved:(s,c)=>{const r=plague(c);return s.goal==='fade'?r.fade:r.first>2&&r.last>2},
  answer:s=>({shock:'plague',numbers:s.goal==='fade'?'recover':'low'}),
  why:s=>s.goal==='fade'?'Fewer people share the same land, until numbers recover and the land is divided among many again.':'The gain lasts only while there are fewer people on the land.',
  real:'After the plague in England the gain faded as numbers recovered.'},
};
export const miss={
 escape:(s,c)=>{const r=field(c);return c.families==='large'?'Large families fill the land with more households, so food per household drops back toward '+r.food.at(-1)+'.':'One advance raises food once, but it stops rising afterwards. Gains must keep coming.'},
 wages:(s,c)=>c.shock==='none'?'Without a shock the same people share the same land, so food per household never jumps.':s.goal==='fade'?'The population stays low, so the survivors keep their gain instead of sliding back.':'Numbers recover, so the land is divided among many again and the gain goes.',
};
export const figures={village:{advance:'once',families:'large',show:['advance']}};
export const button='Pass the generations';
export const settings=s=>shown([
 choices('advance','Farming gains',{once:'One',repeated:'Keep coming'}),
 choices('families','Families',{large:'Large',small:'Small'}),
 choices('shock','Plague',{none:'None',plague:'Strikes'}),
 choices('numbers','Numbers later',{recover:'Recover',low:'Stay low'}),
],s);

export function timeline(g,c){
 g.slab(0,1,10.4,6.6,C.mint);
 const house=(i,a)=>{const x=-4.2+(i%6)*1.7,z=-1+Math.floor(i/6)*2,o=g.group(x,.22,z);g.box(o,.9,.65,.8,.05,g.mat(C.wood),0,.35,0);g.box(o,1.05,.2,.95,.08,g.mat(C.brown),0,.78,0);if(a)g.hop(o);return o};
 const plates=g.label('',2.8,0,-4),count=g.label('',-2.8,0,-4);
 const show=(homes,food,label)=>{count.set(homes+' homes','pill');plates.set('Food each '+food,'pill '+(food>2?'green':''));};
 if(c.task==='wages'){
  const r=plague(c),houses=[0,1,2,3,4,5].map(i=>house(i));
  show(6,2);
  return steps(r,tasks.wages.solved(c,c),'Six homes share fixed land, each with food worth 2.',[
   a=>{if(c.shock==='plague'){houses.slice(3).forEach(o=>o.visible=false);show(3,4)}return c.shock==='plague'?'Plague halves the homes. Each survivor farms more land.':'No plague: the village stays as it was.'},
   a=>{if(c.shock==='plague'&&c.numbers==='recover'){houses.slice(3).forEach(o=>{o.visible=true;if(a)g.hop(o)});show(6,2)}return c.shock==='none'?'Numbers hold steady.':c.numbers==='recover'?'Numbers recover over generations.':'Numbers stay low.'},
   ()=>r.fade?'The gain came and faded as the land filled again.':r.first>2?'The survivors keep more food per home.':'Nothing jumped.',
  ],1200);
 }
 const r=field(c);
 const houses=[];const grow=(n,a)=>{while(houses.length<Math.min(n,12))houses.push(house(houses.length,a))};
 grow(3);show(3,2);
 const note=g.label('Land is fixed',0,0,5.8);
 const events=[1,2,3].map(k=>a=>{
  grow(r.homes[k],a);show(r.homes[k],r.food[k]);
  return 'Generation '+k+': '+r.homes[k]+' homes, food each '+r.food[k]+'.';
 });
 events.push(()=>r.rising?'Gains keep coming and families stay small, so food per home keeps rising.':r.food.at(-1)>2?'Food per home is higher once, then stops rising.':'The bigger harvest became a bigger village. Each home eats as before.');
 return steps(r,c.task?tasks.escape.solved(c,c):r.food.at(-1)>2,'Three homes work fixed land. A new crop doubles the harvest.',events,1100);
}
