// A move needs means as well as a reason: savings and contacts decide how far a household can go.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
import {cross} from '../../../../cards/parts.js';

export const money=c=>({little:1,some:2,more:3})[c.savings]+(c.contact==='yes'?1:0);
const PLACES=[['Next door',1,-3.6],['Regional city',2,0],['Far country',4,3.6]];
export const reaches=(c,cost)=>money(c)>=cost;
export const tasks={
 reach:{
  make:r=>({task:'reach',who:pick(r,['A farming household','A town household']),savings:'little',contact:'none',show:['savings','contact']}),
  q:s=>s.who+' wants work in a far country. Give it what it needs to be able to get there.',
  solved:(s,c)=>reaches(c,4),
  answer:()=>({savings:'more',contact:'yes'}),
  why:()=>'A distant move needs money for the journey and the search, and a contact lowers the barrier.',
  real:'Wanting to leave and being able to leave are different things.'},
 compare:{
  make:r=>({task:'compare',topic:pick(r,['faster growth','rising income']),look:'across',show:['look']}),
  q:s=>'You want to know what '+s.topic+' does to emigration inside one country. Which comparison answers that?',
  solved:(s,c)=>c.look==='over',
  answer:()=>({look:'over'}),
  why:()=>'Following one country over time asks what changed there. Countries compared at one moment differ in many other ways.',
  real:'The long-run effect of development on emigration is still disputed.'},
};
export const miss={
 reach:(s,c)=>c.savings!=='more'&&c.contact!=='yes'?'Little saved and no one abroad: the far country stays out of reach, however strong the wish.':c.contact!=='yes'?'The savings help, but without a contact the far journey is still one step too costly.':'A relative helps, but the household still lacks the money for the journey and the search.',
 compare:()=>'Comparing different countries at one moment mixes many differences with income. It does not follow any place as it grows.',
};
export const figures={means:{savings:'little',contact:'none',show:['savings']}};
export const button='Plan the move';
export const settings=s=>shown([
 choices('savings','Savings',{little:'Little',some:'Some',more:'More'}),
 choices('contact','Relative abroad',{none:'No',yes:'Yes'}),
 choices('look','Compare',{across:'Many countries',over:'One over time'}),
],s);
export function timeline(g,c){
 if(c.task==='compare')return compare(g,c);
 const ok=c.task?reaches(c,4):money(c)>1;
 const home=g.slab(0,3.4,2.4,2,C.wood);g.person(-.4,3.4,C.purple);g.person(.5,3.4,C.cyan);g.label('Household',0,0,5.6);
 PLACES.forEach(([n,,x],i)=>{const z=i===2?-4:i===1?-2.4:-.8;g.slab(x,z,2.6,1.8,C.mist);g.label(n,x,0,z-1.6)});
 return steps({},ok,'Farther places cost more to reach. Watch which roads the household can pay for.',[
  a=>{for(let i=0;i<money(c);i++){const k=g.disc(2.4+i*.6,.15,3.4,.27,.35,C.gold);if(a)g.hop(k)}return c.contact==='yes'?'Savings and a relative abroad make up what the household can spend.':'Only the household’s own savings are available.'},
  a=>{
   PLACES.forEach(([,cost,x],i)=>{const z=i===2?-4:i===1?-2.4:-.8;
    if(reaches(c,cost))g.link([0,2.4],[x,z+1],C.green,.25);else{g.link([0,2.4],[x,z+1],C.grey,.15);cross(g,x/2,.5,(2.4+z+1)/2,.6)}});
   if(c.task)return ok?'All three places are now within reach, including the far country.':'The far country is still crossed out. Means are short.';
   return money(c)===1?'Only a nearby move is affordable.':reaches(c,4)?'Every destination is affordable now.':'More savings open more places, but not the farthest one.';
  },
 ],1400);
}
function compare(g,c){
 const ok=c.look==='over';
 g.slab(0,0,10,7,C.mist,.08);
 const dots=[[-3.6,1.6],[-2,.2],[-.4,-.6],[1.4,-1.4],[3.4,-2]];
 const vertical=g.label('Departures',-3.2,0,-4.6);g.label('Income',3.6,0,4.6);
 return steps({},ok,'Each disc is a measurement of income and departures.',[
  a=>{
   if(ok){dots.forEach(([x],i)=>{const d=g.disc(x,.15,[-1.2,-2,-1.6,-.2,1.2][i],.4,.3,C.blue);if(a)g.hop(d)});for(let i=0;i<4;i++)g.link([dots[i][0],[-1.2,-2,-1.6,-.2,1.2][i]],[dots[i+1][0],[-1.2,-2,-1.6,-.2,1.2][i+1]],C.blue,.15);return 'One country is followed through five periods as it grows.'}
   dots.forEach(([x,z],i)=>{const d=g.disc(x,.15,z,.4,.3,[C.purple,C.cyan,C.gold,C.pink,C.brown][i]);if(a)g.hop(d)});return 'Five different countries are each measured once.';
  },
  a=>{vertical.set(ok?'Departures fall':'Richer send more');return ok?'This path shows what happened as one place changed.':'The pattern mixes history, distance and much else with income.'},
 ],1400);
}
