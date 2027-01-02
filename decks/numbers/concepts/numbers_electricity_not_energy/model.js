// A town with smoke wherever fuel burns, then all its energy as ten tiles.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export function town({green,ev,pump}){
 const plant=!green,car=!ev,home=!pump;
 return {plant,car,home,burning:[plant&&(ev||pump),car,home].some(Boolean)};
}
// switched: 0 power only, 1 and transport, 2 and heat, 3 everything. Tiles are illustrative.
export function share({switched}){
 const move=switched===1||switched===3,heat=switched===2||switched===3,clean=2+(move?4:0)+(heat?4:0);
 return {clean,move,heat};
}
export const tasks={
 burn:{
  make(r){const kind=pick(r,['town','car']);return kind==='town'
   ?{task:'burn',kind,green:true,ev:false,pump:false,show:['ev','pump']}
   :{task:'burn',kind,green:false,ev:false,pump:true,show:['green','ev']}},
  q:s=>s.kind==='town'?'The power plant is already renewable. Stop all fuel burning for the town’s cars and heating.':'Heating already runs on electricity. Make the town’s car and heating cause no fuel burning anywhere.',
  solved:(s,c)=>!town(c).burning,
  answer:s=>s.kind==='town'?{ev:true,pump:true}:{green:true,ev:true},
  why:s=>s.kind==='town'?'A clean plant helps only machines that use its power, so both must switch.':'The car must use electricity, and that electricity must not come from burning fuel.',
  real:'Trace both how power is made and what uses it.'},
 tiles:{
  make(r){const want=pick(r,['power','road','heat']);return {task:'tiles',want,switched:3,show:['switched']}},
  q:s=>'Electricity is renewable. '+({power:'Show a city whose claim is true while most of its energy still burns.',road:'Show one where vehicles have switched but boilers still burn.',heat:'Show one where heating has switched but vehicles still burn.'})[s.want],
  solved:(s,c)=>c.switched==={power:0,road:1,heat:2}[c.want],
  answer:s=>({switched:{power:0,road:1,heat:2}[s.want]}),
  why:s=>s.want==='power'?'Electricity is only part of final energy use, so the rest still burns fuel.':'Only the uses that moved to electricity gain from clean power.',
  real:'A renewable headline often refers to electricity alone.'},
};
export const figures={
 town:{green:true,ev:false,pump:false,show:['ev']},
 tiles:{switched:0,show:['switched']},
};
export const button='Run the town';
export const settings=s=>shown([
 toggle('green','Power plant','Coal','Renewable'),
 toggle('ev','Car','Petrol','Electric'),
 toggle('pump','Heating','Gas boiler','Heat pump'),
 options('switched','Switched over',['Power only','Vehicles too','Heat too','All']),
],s);
export function timeline(g,c){return c.switched!=null?tiles(g,c):streets(g,c)}
function streets(g,c){
 const r=town(c),X=[-3.8,0,3.8];
 X.forEach(x=>g.slab(x,0,3,2.6,C.floor,.1));
 const plant=g.group(X[0],.1,0);g.box(plant,1.8,.9,1.2,.05,g.mat(c.green?C.mint:C.mute),0,.45,0);
 if(c.green){g.box(plant,.14,1.6,.14,.03,g.mat(C.white),0,1.6,0);for(const a of [0,2.1,4.2])g.box(plant,1.1,.12,.1,.03,g.mat(C.white),Math.cos(a)*.5,2.4+Math.sin(a)*.5,0).rotation.z=a}
 else g.box(plant,.35,1.2,.35,.05,g.mat(C.dark),.5,1.4,0);
 const car=g.group(X[1],.1,0);g.box(car,1.9,.45,1,.15,g.mat(c.ev?C.cyan:C.red),0,.45,0);g.box(car,1,.4,.9,.15,g.mat(C.white),-.1,.85,0);for(const x of [-.6,.6])g.box(car,.4,.4,1.1,.18,g.mat(C.dark),x,.2,0);
 const home=g.group(X[2],.1,0);g.box(home,1.5,1,1.2,.05,g.mat(c.pump?C.cyan:C.wood),0,.5,0);g.box(home,1.1,1.1,1.1,.04,g.mat(C.brown),0,1,0).rotation.z=Math.PI/4;
 g.label(c.green?'Wind power':'Coal power',X[0],0,2.6);g.label(c.ev?'Electric car':'Petrol car',X[1],0,2.6);g.label(c.pump?'Heat pump':'Gas boiler',X[2],0,2.6);
 const note=g.label('',0,0,4.6);
 const smoke=(x,a)=>[0,1,2].forEach(i=>{const o=g.ball(x+.3*i,2.4+i*.55,-.4,C.off,.22+i*.08);if(a)g.tween(600,q=>o.scale.setScalar(Math.max(.01,q)))});
 const powered=c.ev||c.pump;
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.burning,'Smoke rises wherever fuel is burned.',[
  a=>{if(r.plant&&powered)smoke(X[0],a);return c.green?'The plant makes power without burning fuel.':powered?'The plant burns coal for the machines plugged in.':'Nothing here draws on the coal plant.'},
  a=>{if(r.car)smoke(X[1],a);return c.ev?'The car draws electricity.':'The car burns petrol itself.'},
  a=>{if(r.home)smoke(X[2],a);return c.pump?'The heat pump draws electricity.':'The boiler burns gas itself.'},
  ()=>{note.set(r.burning?'Fuel still burns':'No fuel burns',r.burning?'bad':'green');return r.burning?'A clean source alone does not move every user onto it.':'Every machine uses power that burns no fuel.'},
 ],900);
}
function tiles(g,c){
 const r=share(c);
 const kind=i=>i<2?0:i<6?1:2;
 const list=Array.from({length:10},(_,i)=>{const x=-4+(i%5)*2,z=-1.2+Math.floor(i/5)*2.4;const o=g.group(x,0,z);const m=g.mat(C.mute);g.box(o,1.7,.5,2,.08,m,0,.25,0);o.m=m;return o});
 g.label('Lights, devices',-2.6,0,-3.8);g.label('Vehicles',3,0,-3.8);g.label('Heat',1.5,0,3.5);
 const note=g.label('',0,0,5);
 const paint=(want,a)=>list.forEach((o,i)=>{if(want(kind(i))){o.m.color.set(C.green);if(a)g.hop(o)}});
 return steps(r,c.task?tasks[c.task].solved(c,c):r.clean>5,'Ten tiles stand for final energy use. Grey still burns fuel.',[
  a=>{paint(k=>k===0,a);return 'Renewable electricity turns its own two tiles green.'},
  a=>{paint(k=>k===1&&r.move||k===2&&r.heat,a);return c.switched?'Machines that switched to electricity turn green too.':'No other machine has switched.'},
  ()=>{note.set(r.clean+' of 10 tiles renewable',r.clean>5?'green':'bad');return r.clean===10?'All of this energy use now gains from clean power.':'The rest still burns fuel directly.'},
 ],950);
}
export const miss={
 burn:(s,c)=>{const r=town(c);return r.car?'The petrol car still burns fuel itself, whatever the power plant does.':r.home?'The gas boiler still burns fuel itself, whatever the power plant does.':'The machines are electric, but a coal plant burns fuel to supply them.'},
 tiles:(s,c)=>['With only power switched, vehicles and heat still burn fuel. The case asked for a different mix.','Vehicles have switched and boilers still burn. That is not the mix asked for.','Heating has switched and vehicles still burn. That is not the mix asked for.','Everything has switched, so nothing is left burning. The case asks for some use that still does.'][c.switched],
};
