// Many mild days and few extreme ones, each with its own small risk. Pure rules, then the calendar of days.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative, for a hot place: days per kind (bitter, chilly, mild, warm, very hot) and extra risk per day.
const DAYS=[[2,8,6,3,1],[1,5,6,5,3]],RISK=[4,2,0,2,5];
export function sim({warmer=false}){
 const days=DAYS[warmer?1:0],toll=days.map((d,i)=>d*RISK[i]);
 return {days,toll,cold:toll[0]+toll[1],heat:toll[3]+toll[4]};
}
export const tasks={
 count:{
  make:r=>({task:'count',named:pick(r,[3,5,8]),method:0,show:['method']}),
  q:s=>'After a heatwave, '+s.named+' death certificates name heat, and many other people with heart, lung or kidney trouble also died. Which count best shows the likely toll?',
  solved:(s,c)=>c.method===2,
  answer:()=>({method:2}),
  why:()=>'Heat often works by worsening other illness. Comparing all deaths with the number normally expected reveals the extra ones certificates miss.',
  real:'Not every death that week was caused by heat, so the comparison matters.'},
 place:{
  make:r=>({task:'place',want:pick(r,[1,2]),place:0,show:['place']}),
  q:s=>'Warming shifts the days hotter. In which place is it likely to '+(s.want===2?'add more heat deaths than it avoids cold deaths':'avoid more cold deaths than it adds heat deaths')+': a cool, well protected one or a hot, poorly protected one?',
  solved:(s,c)=>c.place===c.want,
  answer:s=>({place:s.want}),
  why:s=>s.want===2?'Hot, poor places have little cold to lose and many more hot days to gain, with weak protection against them.':'A cool, well protected place has many cold days to lose and can better cope with its few hot ones.',
  real:'A lower net total across the world would not make the hardest hit places safer.'},
};
export const figures={days:{warmer:false,show:['warmer']}};
export const button='Add up the days';
export const settings=s=>shown([
 toggle('warmer','Climate','Today','Warmer'),
 options('method','Count',['Certificates naming heat','All that week','Above normal']),
 options('place','Place',['Choose','Cool, protected','Hot, exposed']),
],s);
const NAMES=['Bitter','Chilly','Mild','Warm','Hot'],COL=[C.night,C.sky,C.grey,C.gold,C.red];
const cube=(g,x,y,z,col,w=1)=>{const o=g.group(x,y,z);g.box(o,w,.28,w,.04,g.mat(col),0,.14,0);return o};
export function timeline(g,c){
 if(c.task==='count')return certificates(g,c);
 if(c.task==='place')return places(g,c);
 const r=sim(c),X=i=>-3.8+i*1.9;
 NAMES.forEach((n,i)=>{g.label(n,X(i),0,(i%2?3.6:2.8));for(let k=0;k<r.days[i];k++)cube(g,X(i),.05+k*.31,.9,COL[i],1.1)});
 const tag=g.label('',0,0,5,'num none');
 const pile=(i,a)=>{for(let k=0;k<Math.ceil(r.toll[i]/4);k++){const o=cube(g,X(i)-.35+(k%2)*.7,a?4:.05+Math.floor(k/2)*.31,-2.4,C.dark,.5);if(a)g.move(o,[o.position.x,.05+Math.floor(k/2)*.31,-2.4],450)}};
 const events=[
  a=>{pile(0,a);pile(1,a);tag.set('Cold '+r.cold,'num');return 'Each cold day adds a small risk, and chilly days are many.'},
  a=>{pile(3,a);pile(4,a);tag.set('Cold '+r.cold+', heat '+r.heat,'num');return 'Hot days add heat deaths, fewer or more as climate shifts.'},
 ];
 events.push(()=>r.cold>r.heat?'Here cold still adds up to more than heat.':'With more hot days, heat now adds up to more.');
 return steps(r,true,'Stacks count days. Dark cubes are extra deaths.',events,1400);
}
// People in a week: a few have "heat" on the certificate, many more are above the usual number.
function certificates(g,c){
 const ok=tasks.count.solved(c,c),named=c.named;
 const usual=12,extra=named*2,all=usual+extra;
 const spot=i=>[-4+(i%8)*1.15,.05,-2.6+Math.floor(i/8)*1.3];
 const dots=Array.from({length:all},(_,i)=>cube(g,...spot(i),C.grey,.7));
 const paint=(list,col)=>list.forEach(o=>o.children[0].material.color.set(col));
 const tag=g.label('',0,0,4.4,'num none');
 const events=[
  ()=>'Each block is a death during the week of the heatwave.',
  a=>{
   const chosen=c.method===0?dots.slice(usual,usual+Math.ceil(named/2)):c.method===1?dots:dots.slice(usual);
   paint(chosen,c.method===1?C.red:C.gold);if(a)chosen.forEach(o=>g.hop(o));
   tag.set('Counted '+(c.method===0?named:c.method===1?all*2:extra*2),'num');
   return ['Only certificates naming heat are counted.','Every death that week is put down to heat.','The usual number is taken away from all deaths.'][c.method];
  },
 ];
 events.push(()=>ok?'The extra deaths above normal show the likely toll.':c.method===0?'Many deaths linked to heat name other illness.':'Many of these would have died in a normal week.');
 return steps(c,ok,'A heatwave week. How many did the heat take?',events,1200);
}
function places(g,c){
 const ok=tasks.place.solved(c,c);
 const data=[{x:-2.5,name:'Cool, protected',less:6,more:2},{x:2.5,name:'Hot, exposed',less:1,more:7}];
 const sets=data.map(({x,name,less},i)=>{
  g.slab(x,0,3.6,2.6,c.place===i+1?C.pale:C.floor,.1);g.label(name,x,0,2.6);
  return Array.from({length:less},(_,k)=>cube(g,x-.8,.1+k*.31,0,C.sky));
 });
 const events=[
  a=>{sets.forEach(list=>list.forEach(o=>{if(a)g.tween(600,q=>o.scale.setScalar(1-.75*q));else o.scale.setScalar(.25)}));return 'Warming takes away some cold deaths in each place.'},
  a=>{data.forEach(({x,more})=>{for(let k=0;k<more;k++){const o=cube(g,x+.8,a?4+k*.3:.1+k*.31,0,C.red);if(a)g.move(o,[x+.8,.1+k*.31,0],500)}});return 'It also adds heat deaths, far more where it is hot.'},
 ];
 events.push(()=>ok?'That place fits the balance asked for.':c.place?'In that place the balance goes the other way.':'No place chosen. Compare the two balances.');
 return steps(c,ok,'Two places warm by the same amount.',events,1300);
}
export const miss={
 count:(s,c)=>c.method===0?'Certificates often name the heart, lungs or kidneys, so counting only those naming heat misses many.'
  :'Some of that week’s deaths would have happened anyway, so counting all of them overstates the toll.',
 place:(s,c)=>!c.place?'No place was chosen. Weigh the cold deaths each place can lose against the heat deaths it gains.'
  :'In that place the change goes the other way. Look at how much cold it has to lose and heat to gain.',
};
