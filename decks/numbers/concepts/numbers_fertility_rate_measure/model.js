import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Lifetime births per 10 women across four ages. Delaying moves some from the current period to later ones.
export function life({delay,lifetime=20}){
 const ages=delay==='later'?[2,6,8,4]:[6,8,4,2];
 const births=ages.map(v=>v*lifetime/20);
 // This year's rate reads the young ages of today's delaying women.
 const year=delay==='later'?lifetime*7/100:lifetime/10;
 return {births,year,lifetime:lifetime/10};
}
// Rates in tenths of a birth per woman. Higher death rates need a higher rate to replace mothers.
export const holds=({rate,deaths})=>rate>=(deaths==='high'?24:21);
export const tasks={
 dip:{
  make(r){return {task:'dip',delay:pick(r,['now','later']),lifetime:14,show:['delay','lifetime']}},
  q:()=>'Make this year’s rate fall below 2 births per woman although women finish with 2 each.',
  solved:(s,c)=>life(c).year<2&&c.lifetime===20,
  answer:()=>({delay:'later',lifetime:20}),
  why:()=>'Births move to later years, so this year counts fewer although each woman still ends with 2.',
  real:'Completed fertility is known only once childbearing has ended.'},
 replace:{
  make(r){return {task:'replace',deaths:pick(r,['low','high']),rate:19,show:['rate']}},
  q:s=>'With '+s.deaths+' death rates and no migration, pick the lowest rate that keeps each generation of mothers the same size.',
  solved:(s,c)=>c.rate===(s.deaths==='high'?24:21),
  answer:s=>({rate:s.deaths==='high'?24:21}),
  why:s=>'Slightly more boys than girls are born and some girls die, so more than 2 is needed. With '+s.deaths+' death rates this case needs '+(s.deaths==='high'?'2.4':'2.1')+'.',
  real:'The exact level differs between places.'},
};
export const miss={
 dip:(s,c)=>c.lifetime!==20?'Women now finish with fewer children, so this is a real fall in family size, not just a timing effect.':'Births are not delayed, so this year’s rate matches the 2 women finish with.',
 replace:(s,c)=>holds({...c,deaths:s.deaths})?'This rate keeps the generation size but is not the lowest offered that does so.':'At '+c.rate/10+' births per woman, each generation of mothers is smaller than the last.',
};
export const figures={years:{delay:'now',show:['delay']}};
export const button='Follow the births';
export const settings=s=>shown([
 choices('delay','Births start',{now:'As before',later:'Later'}),
 ['lifetime','Lifetime per woman',[[14,'1.4'],[20,'2.0']]],
 ['rate','Births per woman',[[19,'1.9'],[21,'2.1'],[24,'2.4']]],
],s);

export function timeline(g,c){
 if(c.task==='replace'){
  const ok=holds(c),daughters=c.rate/(c.deaths==='high'?24:21)*6;
  g.slab(-2.8,0,4,4,C.mist);g.slab(2.8,0,4,4,C.mist);
  g.label('Mothers',-2.8,0,-3.4);g.label('Future mothers',2.8,0,-3.4);
  for(let i=0;i<6;i++)g.person(-3.8+(i%3),-.8+Math.floor(i/3)*1.6,C.purple);
  const tag=g.label('',0,0,3.8);
  return steps({},tasks.replace.solved(c,c),'Six mothers. Count how many daughters live to become mothers.',[
   a=>{const n=Math.round(daughters);for(let i=0;i<n;i++){const p=g.person(1.8+(i%3),-1.4+Math.floor(i/3)*1.4,C.pink);if(a)g.hop(p)}return 'At '+c.rate/10+' births with '+c.deaths+' death rates, about '+n+' reach motherhood.'},
   ()=>{tag.set(ok?'Size held':'Shrinking','pill '+(ok?'green':'bad'));return ok?'Each mother is replaced.':'Fewer mothers in the next generation.'},
  ],1200);
 }
 const r=life(c);
 const ages=['Early 20s','Late 20s','Early 30s','Late 30s'];
 g.link([-4.6,0],[4.7,0],C.steel,.12);
 ages.forEach((t,i)=>g.label(t,-4+i*2.7,0,i%2?3.6:2.4));
 const year=g.label('',-2.8,0,-4.2),whole=g.label('',2.8,0,-4.2);
 const events=r.births.map((n,i)=>a=>{for(let k=0;k<Math.round(n);k++){const o=g.disc(-4+i*2.7,.05+k*.32,0,.55,.25,C.cyan);if(a)g.hop(o)}return ages[i]+': '+Math.round(n*10)/10+' births per 10 women.'});
 events.push(()=>{whole.set('Lifetime '+r.lifetime,'pill green');return 'Added over their lives: '+r.lifetime+' births per woman.'});
 events.push(()=>{year.set('This year '+r.year,'pill '+(r.year<r.lifetime?'gold':''));return r.year<r.lifetime?'This year’s rate reads only '+r.year+', because births are being put off.':'With steady timing, this year’s rate matches the lifetime figure.'});
 return steps(r,c.task?tasks.dip.solved(c,c):true,'Follow one group of women through the ages at which they have children.',events,850);
}
