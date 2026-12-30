// Primary, final and useful energy. Hypothetical efficiencies.
import {C} from '../../../../cards/stage.js';
import {pick,bar,travel} from '../../kit.js';
// How much useful energy one unit delivered to the machine gives. A heat pump also moves heat from outdoors.
const DEVICE={engine:.25,motor:.75,boiler:.8,resistance:1,pump:3};
const BURNS={engine:true,boiler:true};
export function sim({kind,machine,heater,power}){
 const device=kind==='drive'?machine:heater,useful=kind==='drive'?6:12;
 const plant=BURNS[device]?1:power==='wind'?1:kind==='drive'?.5:.4;
 const final=useful/DEVICE[device];
 return {device,useful,final,primary:final/plant};
}
const LIMIT={most:(r,n)=>r.primary<=n+1e-9,least:(r,n)=>r.primary>=n-1e-9};
export const tasks={
 drive:{
  make(r){const [want,limit]=pick(r,[['most',16],['most',10],['least',20]]);return {task:'drive',kind:'drive',want,limit,machine:want==='least'?'motor':'engine',power:'fuel',show:['machine','power']}},
  q:s=>'A car needs 6 units of useful motion. Choose a setup that takes '+(s.want==='most'?'at most ':'at least ')+s.limit+' units of energy at the start.',
  solved:(s,c)=>LIMIT[s.want](sim(c),s.limit),
  answer:s=>s.want==='least'?{machine:'engine'}:s.limit===10?{machine:'motor',power:'wind'}:{machine:'motor',power:'fuel'},
  why:()=>'Burning fuel loses much of its energy as heat, in the engine or in a power station. Each loss makes the starting total larger for the same motion.',
  real:'What matters is the service delivered, not how much energy was poured in.'},
 heat:{
  make(r){const [want,limit]=pick(r,[['most',12],['most',5],['least',25]]);return {task:'heat',kind:'heat',want,limit,heater:'boiler',power:'fuel',show:['heater','power']}},
  q:s=>'A home needs 12 units of heat. Choose a setup that takes '+(s.want==='most'?'at most ':'at least ')+s.limit+' units of energy at the start.',
  solved:(s,c)=>LIMIT[s.want](sim(c),s.limit),
  answer:s=>s.want==='least'?{heater:'resistance'}:s.limit===5?{heater:'pump',power:'wind'}:{heater:'pump',power:'fuel'},
  why:()=>'A heat pump moves warmth from outdoors, so it delivers more heat than the electricity it uses. Plain electric heating cannot, and a fuel power station loses much before it.',
  real:'Replacing fuel does not mean matching it unit for unit.'},
};
export const figures={
 car:{kind:'drive',machine:'engine',power:'fuel',show:['machine']},
 home:{kind:'heat',heater:'boiler',power:'fuel',show:['heater']},
};
export const button='Follow the energy';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('machine','Machine',{engine:'Engine',motor:'Electric motor'}),
 choices('heater','Heater',{boiler:'Boiler',resistance:'Electric coil',pump:'Heat pump'}),
 ['power','Electricity',[['fuel','From fuel'],['wind','From wind']]],
],s);
const X=-3,K=.22,f=n=>String(Math.round(n*10)/10);
export function timeline(g,c){
 const r=sim(c),z=[-2.8,0,2.8],names=['At start','Delivered','Useful'],values=[r.primary,r.final,r.useful],col=[C.brown,C.blue,C.green];
 names.forEach((t,i)=>g.label(t+'<i>units</i>',-4.5,0,z[i]));
 const amount=values.map((v,i)=>g.label('',X,0,z[i],'num'));
 const show=i=>{amount[i].set(f(values[i]));amount[i].at(X+values[i]*K+.6,0,z[i])};
 bar(g,X,z[0],r.primary*K,col[0],{d:1.1});show(0);
 const events=[1,2].map(i=>a=>{
  const from=values[i-1],to=values[i],kept=Math.min(from,to);
  travel(g,[X,z[i-1]],[X,z[i]],kept*K,col[i],a,{d:1.1});
  if(to<from)travel(g,[X+to*K,z[i-1]],[X+to*K,z[i-1]+1.25],(from-to)*K,C.red,a,{d:.45,h:.2});
  if(to>from)travel(g,[5.7,z[i]],[X+kept*K,z[i]],(to-from)*K,C.cyan,a,{d:1.1});
  show(i);
  return to<from?'Red is energy lost as heat on the way.':to>from?'Cyan is extra heat moved in from outdoors.':'Nothing is lost at this step.';
 });
 events.push(()=>'To get '+f(r.useful)+' useful units, '+f(r.primary)+' units went in at the start.');
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.primary<=r.useful*2,'Follow the energy from where it starts to the job it does. Hypothetical figures.',events,1200);
}
