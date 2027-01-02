// Two gas streams from one kiln, and a furnace where coke leaves as gas with the ore's oxygen.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// More than half of cement's gas can come from the rock itself.
export function kiln({burner='coal',capture=false}){
 const fuel=burner==='coal'?4:0,rock=capture===true||capture==='yes'?0:6;
 return {fuel,rock,total:fuel+rock};
}
export function furnace({strip='coke',heat='coke'}){
 const chem=strip==='coke'?3:0,fire=heat==='coke'?3:0;
 return {chem,fire,total:chem+fire};
}
export const tasks={
 cement:{
  make:r=>({task:'cement',...pick(r,[{burner:'coal',capture:'no'},{burner:'wind',capture:'no'},{burner:'coal',capture:'yes'}]),show:['burner','capture']}),
  q:()=>'Stop both gas streams from the cement kiln reaching the air.',
  solved:(s,c)=>kiln(c).total===0,
  answer:()=>({burner:'wind',capture:'yes'}),
  why:()=>'Clean power removes the fuel stream only. The limestone still gives off gas, which needs capturing or another route.',
  real:'Using less cement is another way to cut the rock stream.'},
 iron:{
  make:r=>({task:'iron',...pick(r,[{strip:'coke',heat:'coke'},{strip:'coke',heat:'clean'},{strip:'hydrogen',heat:'coke'}]),show:['strip','heat']}),
  q:()=>'Turn iron ore into iron without releasing carbon dioxide from either the chemistry or the heat.',
  solved:(s,c)=>furnace(c).total===0,
  answer:()=>({strip:'hydrogen',heat:'clean'}),
  why:()=>'Coke pulls oxygen from the ore and leaves as gas. Another reducer, here hydrogen, does that job, and the heat must be clean too.',
  real:'Scrap helps, but too little exists to make all steel that way.'},
};
export const miss={
 cement:(s,c)=>kiln(c).rock?(kiln(c).fuel?'Both streams still flow: coal is burning and the limestone gives off its own gas.':'The fuel stream has gone, but heating limestone still releases gas from the rock itself.')
  :'The rock stream is captured, but coal is still burning and releasing its own gas.',
 iron:(s,c)=>furnace(c).chem?'Coke is still taking oxygen from the ore, so gas leaves however the heat is made.'
  :'Hydrogen now frees the iron, but coke is still burned for heat and releases gas.',
};
export const figures={kiln:{burner:'coal',capture:'no',show:['burner']}};
export const button='Fire it up';
export const settings=s=>shown([
 choices('burner','Burner runs on',{coal:'Coal',wind:'Wind power'}),
 choices('capture','Rock gas',{no:'Released',yes:'Captured'}),
 choices('strip','Oxygen taken by',{coke:'Coke',hydrogen:'Hydrogen'}),
 choices('heat','Heat from',{coke:'Coke',clean:'Clean power'}),
],s);
const puff=(g,x,i,z,col,a)=>{const o=g.ball(x+(i%2)*.5-.25,2+i*.42,z,col,.28);if(a)g.hop(o)};
function cement(g,c){
 const r=kiln(c);
 const o=g.group(0,0,.6);g.box(o,5,1.1,1.4,.5,g.mat(C.steel),0,.9,0);g.box(o,.8,.5,1,.05,g.mat(C.off),-1.8,.25,0);g.box(o,.8,.5,1,.05,g.mat(C.off),1.8,.25,0);
 const fire=g.ball(-3.3,.8,.6,c.burner==='coal'?C.night:C.cyan,.55);
 for(let i=0;i<4;i++)g.box(g.group(3.2+(i%2)*.6,.08,.3+Math.floor(i/2)*.7),.5,.4,.55,.08,g.mat(C.wood),0,.2,0);
 g.label('Burner',-3.5,0,2.4);g.label('Limestone',3.5,0,2.4);
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{if(a)g.hop(fire);for(let i=0;i<r.fuel;i++)puff(g,-3,i,-.4,C.off,a);return r.fuel?'Burning coal sends out its stream of gas.':'Wind power heats the kiln with no fuel stream.'},
  a=>{for(let i=0;i<r.rock;i++)puff(g,2.2,i,-.8,C.purple,a);if(!r.rock){const t=g.disc(2.4,.1,-2.2,.9,1.4,C.green);if(a)g.hop(t)}return r.rock?'Heated limestone releases its own gas.':'The rock’s gas is captured before it escapes.'},
  ()=>{tag.set('To air: '+r.total,'num');return r.total===0?'Neither stream reaches the air.':r.fuel?'Gas is still reaching the air.':'More than half remains: it came from the rock, not the fuel.'},
 ];
 return steps(r,c.task?tasks.cement.solved(c,c):r.total===0,'Grey puffs come from fuel, purple from the limestone.',events,1100);
}
function iron(g,c){
 const r=furnace(c);
 const o=g.group(0,0,.4);g.box(o,2.4,2,1.6,.3,g.mat(C.steel),0,1,0);
 const ore=[-.5,.5].map(x=>g.ball(x,2.4,.6,C.brown,.34)),oxy=[-.5,.5].map(x=>g.ball(x,2.9,.6,C.red,.2));
 g.label('Ore: iron and oxygen',0,0,-3.9);
 const heat=g.ball(-3,.6,.4,c.heat==='coke'?C.night:C.cyan,.5);g.label('Heat',-3,0,2);
 const taker=[0,1].map(i=>g.ball(2.9+i*.7,.5,.4,c.strip==='coke'?C.night:C.cyan,.28));g.label(c.strip==='coke'?'Coke':'Hydrogen',3.2,0,2);
 const tag=g.label('',0,0,3.8,'num none');
 const events=[
  a=>{if(a)g.hop(heat);for(let i=0;i<r.fire;i++)puff(g,-2.8,i,-.2,C.off,a);return r.fire?'Coke burned for heat gives off gas.':'The heat is made from clean power.'},
  a=>{taker.forEach((t,i)=>{const to=[i?.9:-.9,2.9,.6];if(a)g.move(t,to,700,.6);else t.position.set(...to)});return (c.strip==='coke'?'Coke':'Hydrogen')+' reaches the ore to take its oxygen.'},
  a=>{[0,1].forEach(i=>{const to=[i?1.8:-1.8,3.9,.2];for(const b of [taker[i],oxy[i]]){const dest=[to[0]+(b===oxy[i]?.35:0),to[1],to[2]];if(a)g.move(b,dest,700);else b.position.set(...dest)}});
   return c.strip==='coke'?'Oxygen leaves joined to carbon: carbon dioxide.':'Oxygen leaves joined to hydrogen: water, not carbon dioxide.'},
  ()=>{tag.set(r.total?'Carbon gas out':'No carbon gas','num');return r.total===0?'Iron is freed and no carbon gas is released.':r.chem?'The chemistry itself releases gas.':'The chemistry is clean, but the heat is not.'},
 ];
 return steps(r,c.task?tasks.iron.solved(c,c):r.total===0,'Brown is iron, red is oxygen joined to it. Watch what carries it off.',events,1100);
}
export const timeline=(g,c)=>c.task==='iron'?iron(g,c):cement(g,c);
