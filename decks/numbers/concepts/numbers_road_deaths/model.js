// A crossing where a car meets a walker. Street design decides whether they can meet. Pure rules, then the crossing.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// speed 0 fast, 1 slow. path 0 shared, 1 separated.
export function sim({speed=0,path=0}){
 return {meet:!path,harm:!path&&!speed?'severe':!path?'lighter':'none'};
}
const WHO=['walkers','car passengers'];
export const tasks={
 victims:{
  make:r=>({task:'victims',who:pick(r,[0,1]),fix:0,show:['fix']}),
  q:s=>'Most of a town’s road victims are '+WHO[s.who]+'. Which fix addresses them most directly?',
  solved:(s,c)=>c.fix===(c.who?1:2),
  answer:s=>({fix:s.who?1:2}),
  why:s=>s.who?'Passengers are inside the car, so protection for occupants reaches them directly.':'Walkers are outside the car. Lower speeds and crossings act where they are struck.',
  real:'Find who is being killed and where before choosing a fix.'},
 street:{
  make:r=>({task:'street',cars:pick(r,[1,3]),speed:0,path:0,show:['speed','path']}),
  q:s=>'A street with '+(s.cars===1?'few':'many')+' cars wants to act on the meeting of cars and walkers itself. What two changes do that?',
  goals:[
   {t:'vehicles travel slower',ok:c=>c.speed===1},
   {t:'walkers have separated paths',ok:c=>c.path===1}],
  solved:(s,c)=>c.speed===1&&c.path===1,
  answer:()=>({speed:1,path:1}),
  why:()=>'Slower vehicles and separated paths target the meeting itself, whatever the number of cars.',
  real:'Safety inside a car does not protect everyone outside it.'},
};
export const figures={cross:{path:0,speed:0,cars:1,show:['path']}};
export const button='Let them cross';
export const settings=s=>shown([
 options('fix','Fix',['Choose','Occupant protection','Slow, raised crossing','More cars']),
 options('speed','Speed',['Fast','Slow']),
 options('path','Street',['Shared','Separated']),
],s);
const car=(g,x,z,col=C.blue)=>{const o=g.group(x,.15,z);g.box(o,1.5,.55,.9,.12,g.mat(col),0,.4,0);g.box(o,.8,.4,.85,.1,g.mat(C.white),-.1,.85,0);for(const a of [-.45,.5])g.box(o,.34,.3,1,.1,g.mat(C.dark),a,.16,0);return o};
export function timeline(g,c){
 const fixing=c.task==='victims';
 const speed=fixing?(c.fix===2?1:0):c.speed,path=fixing?(c.fix===2?1:0):c.path;
 const r=sim({speed,path}),cars=c.cars||1;
 const inside=fixing&&c.who===1;
 g.slab(0,0,11,2.4,C.off,.1);
 for(let i=-2;i<=2;i++)g.slab(i*.4,0,.22,2.2,C.white,.13);
 if(path){g.slab(0,0,2.8,2.4,C.gold,.3)}
 g.label('Street',-4,0,2.4);g.label(inside?'Passenger in car':'Walker',1.7,0,-3.6);
 const walker=g.person(0,-2.6,C.purple);if(inside)walker.visible=false;
 const vehicle=car(g,-4.2,0);
 // other cars wait beside the street, so that none of them blocks the run
 for(let i=1;i<cars;i++)car(g,1.4+i*1.8,3.2,C.sky);
 const move=(a,o,to,ms)=>{if(a)g.move(o,to,ms);else o.position.set(...to)};
 const events=[
  a=>{
   if(c.fix===1){if(a)g.hop(vehicle);g.box(vehicle,1.65,.12,1.1,.04,g.mat(C.green),0,1.15,0);return 'The car gets stronger protection for people inside it.'}
   if(c.fix===3){car(g,-2.4,0,C.sky);return 'More cars join the street.'}
   return path?'Walkers get a separate, raised place to cross.':speed?'The car now travels slowly.':'A walker and a fast car share one space.';
  },
  a=>{
   if(inside){move(a,vehicle,[3.4,.15,0],speed?1400:600);return c.fix===1?'In a crash, occupant protection acts on the passenger.':'In a crash, this change reaches passengers less directly.'}
   move(a,walker,[0,path?.3:0,0],700);
   move(a,vehicle,[path?-2.6:-1.1,.15,0],speed?1400:600);
   return path?'The car stops short. Their paths no longer meet.':speed?'The slow car can stop sooner, and harm is lighter.':'The car reaches the walker, who is unprotected.';
  },
 ];
 const ok=c.task?tasks[c.task].solved(c,c):!r.meet;
 events.push(()=>{
  if(inside)return ok?'The fix reaches those being killed.':'The fix misses the passengers.';
  if(c.task==='victims')return ok?'The fix reaches those being killed.':'Walkers are still struck outside the car.';
  if(c.task==='street')return ok?'Slower and separated: the meeting is targeted.':'Only part of the meeting is addressed.';
  return r.meet?'Where they share space, design leaves them to meet.':'Separate paths act on the meeting itself.';
 });
 return steps(r,ok,'A walker wants to cross. A car is coming.',events,1300);
}
export const miss={
 victims:(s,c)=>!c.fix?'No fix was chosen. Start with who is being killed and where they are when it happens.'
  :c.fix===3?'More cars add to who is exposed and protect nobody.'
  :s.who?'A crossing protects people on foot, but these victims are inside cars.':'Occupant protection helps people inside cars, not walkers struck outside them.',
 street:(s,c)=>c.speed!==1&&c.path!==1?'Fast cars and a shared space leave the meeting as dangerous as before.'
  :c.speed!==1?'A separated path helps, but fast vehicles are still one of the two things to change.':'Slower cars help, but walkers still share the space where they can be struck.',
};
