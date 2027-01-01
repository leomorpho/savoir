// Primary, final and useful energy. Hypothetical efficiencies.
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
import {CylinderGeometry,ExtrudeGeometry,Shape} from 'three';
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
// A flow diagram: the ribbon's width is the amount of energy. It runs left to right through real devices.
const Z=4.4,K=.11,TOP=5.2,f=n=>String(Math.round(n*10)/10);
const still=o=>{o.traverse(m=>{m.castShadow=m.receiveShadow=false});return o};
export function timeline(g,c){
 const r=sim(c),drive=c.kind==='drive',station=!BURNS[r.device]&&c.power==='fuel',wind=!BURNS[r.device]&&c.power==='wind';
 const wall=g.group(0,0,Z);
 const box=(x,y,w,h,col,{d=.4,z=0,p=wall}={})=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,h,d,.05,o.m,0,0,0);still(o);return o};
 const shape=(geo,col,x,y,z=0,p=wall)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.put(o,geo,o.m);still(o);return o};
 const flat=(path,col,x=0,y=0,z=0,p=wall,depth=.2)=>shape(new ExtrudeGeometry(path,{depth,bevelEnabled:false,curveSegments:20}),col,x,y,z-depth/2,p);
 const disc=(x,y,rad,col,{d=.3,z=0,p=wall}={})=>{const geo=new CylinderGeometry(rad,rad,d,32);geo.rotateX(Math.PI/2);return shape(geo,col,x,y,z,p)};
 const label=(t,x,y,cls)=>g.label(t,x,y,Z+.4,cls);
 // a stretch of ribbon from x0 to x1, drawn out from the left when it is reached
 const ribbon=(x0,x1,low,high,col)=>{
  const o=g.group(x0,(low+high)/2,0,wall),inner=g.group(0,0,0,o),m=g.mat(col);g.box(inner,1,high-low,.2,.01,m,.5,0,0);still(o);
  o.set=q=>{o.visible=q>.001;inner.scale.x=Math.max(.001,q)*(x1-x0)};o.set(0);
  o.run=a=>{if(!a){o.set(1);return}g.tween(550,q=>o.set(q))};return o;
 };
 // the share that leaves the ribbon: it bends down and ends in an arrow
 const branch=(x,low,high)=>{
  const w=high-low,in_=x+.2,end=.55,s=new Shape();
  s.moveTo(x,high).quadraticCurveTo(in_+w,high,in_+w,end).lineTo(in_+w+.2,end).lineTo(in_+w/2,end-.55).lineTo(in_-.2,end).lineTo(in_,end).quadraticCurveTo(in_,low,x,low).closePath();
  return flat(s,C.red,0,0,.02);
 };
 const P=r.primary*K,F=r.final*K,U=r.useful*K;
 const amount=['at start','delivered','useful'].map((t,i)=>label('',[-4.1,-1.05,2.35][i],TOP+1.15));
 const show=(i,v)=>amount[i].set(f(v)+'<i>'+['at start','delivered','useful'][i]+'</i>');
 ribbon(-4.9,-2.55,TOP-P,TOP,C.brown).set(1);show(0,r.primary);
 const second=ribbon(-2.55,.55,TOP-F,TOP,C.blue),third=ribbon(.55,3.7,TOP-U,TOP,C.green);
 // the source
 const icon=TOP+3.6;
 let blades;
 if(wind){
  box(-4.3,icon-.35,.14,1.5,C.steel,{d:.14});blades=g.group(-4.3,icon+.4,.15,wall);
  for(let i=0;i<3;i++){const a=g.group(0,0,0,blades);a.rotation.z=i*Math.PI*2/3;box(0,.45,.18,.82,C.sky,{p:a,d:.08})}
  disc(0,0,.14,C.mute,{p:blades,z:.08});
 }else{
  box(-4.3,icon,1,1.25,C.brown,{d:.6});
  for(const y of [-.38,.38])box(-4.3,icon+y,1.1,.12,C.gold,{d:.68});
 }
 label(wind?'wind':'fuel',-4.6,icon-1.05);
 // a power station burns fuel to make electricity: a waisted cooling tower
 const puffs=[];
 if(station){
  const s=new Shape().moveTo(-.75,0).quadraticCurveTo(-.28,.75,-.5,1.5).lineTo(.5,1.5).quadraticCurveTo(.28,.75,.75,0).closePath();
  flat(s,C.steel,-2.55,icon-.8,0,wall,.5);
  for(const [x,y,s] of [[-2.7,icon+.98,.25],[-2.35,icon+1.15,.33],[-1.95,icon+1.3,.22]])puffs.push(still(g.ball(x,y,Z,C.white,s)));
  label('power station',-2.3,icon-1.15);
 }
 // the device that does the job
 const DX=.55,device=g.group(DX,icon,0,wall),part={p:device};
 let spin,moving=[];
 if(r.device==='engine'){
  box(0,-.2,1.5,.9,C.steel,part);
  for(const x of [-.38,.38]){box(x,.42,.52,.45,C.mute,part);moving.push(box(x,.75,.34,.3,C.gold,{p:device,z:.1}))}
  spin=disc(0,-.2,.3,C.off,{p:device,z:.25});box(0,0,.1,.5,C.white,{p:spin,z:.18,d:.06});
 }else if(r.device==='motor'){
  box(-.1,0,1.3,1.05,C.steel,part);
  for(let i=0;i<4;i++)box(-.55+i*.3,0,.14,1.17,C.gold,{p:device,d:.5});
  box(.78,0,.55,.22,C.mute,part);spin=disc(1.02,0,.28,C.blue,{p:device,z:.2});box(0,0,.09,.48,C.white,{p:spin,z:.18,d:.06});
 }else if(r.device==='boiler'){
  box(0,0,1.15,1.5,C.white,part);box(0,-.32,.75,.5,C.off,{p:device,z:.22,d:.08});
  for(const [x,h] of [[-.22,.3],[0,.42],[.22,.3]]){const s=new Shape().moveTo(-.11,0).quadraticCurveTo(-.11,h*.5,0,h).quadraticCurveTo(.11,h*.5,.11,0).closePath();moving.push(flat(s,C.gold,x,-.52,.32,device,.06))}
  disc(0,.35,.22,C.mute,{p:device,z:.25,d:.1});
 }else if(r.device==='resistance'){
  box(0,0,1.5,1.15,C.white,part);
  for(let i=0;i<6;i++){const o=box(-.5+i*.2,0,.09,.82,C.red,{p:device,z:.25,d:.09});o.rotation.z=i%2?.22:-.22;moving.push(o)}
 }else{
  box(0,0,1.7,1.25,C.white,part);disc(-.2,0,.5,C.off,{p:device,z:.2,d:.1});
  spin=g.group(-.2,0,.33,device);
  for(let i=0;i<4;i++){const a=g.group(0,0,0,spin);a.rotation.z=i*Math.PI/2;box(.08,.23,.2,.38,C.sky,{p:a,d:.05})}
  for(let i=0;i<4;i++)box(.6,-.33+i*.22,.3,.08,C.mute,{p:device,z:.22,d:.05});
 }
 label({engine:'engine',motor:'motor',boiler:'boiler',resistance:'electric coil',pump:'heat pump'}[r.device],DX,icon-1.15);
 // what the energy is for
 const SY=TOP-U/2;
 let wheels=[],glass;
 if(drive){
  box(4.55,SY,1.75,.6,C.purple,{d:.7});box(4.4,SY+.48,.95,.45,C.lilac,{d:.6});
  for(const x of [4.1,5.02]){const w=disc(x,SY-.34,.31,C.off,{z:.45});box(0,0,.09,.45,C.white,{p:w,z:.18,d:.05});wheels.push(w)}
 }else{
  box(4.5,SY-.05,1.45,1.25,C.wood,{d:.6});
  flat(new Shape().moveTo(-.95,0).lineTo(.95,0).lineTo(0,.8).closePath(),C.brown,4.5,SY+.56,0,wall,.65);
  glass=box(4.5,SY-.05,.65,.55,C.off,{z:.33,d:.08});
 }
 label(drive?'car moves':'warm home',4.5,SY-1.2);
 const turn=(list,a,n=2)=>{if(a)g.tween(800,q=>list.forEach(o=>o.rotation.z=-q*Math.PI*n))};
 const events=[
  a=>{
   second.run(a);show(1,r.final);
   if(station){branch(-2.55,TOP-P,TOP-F);label('heat lost<i>'+f(r.primary-r.final)+'</i>',-2.35+(P-F)/2,-.55,'bad')}
   if(blades)turn([blades],a,1);
   if(a)puffs.forEach(o=>g.hop(o));
   return station?'Red is energy lost as heat on the way.':'Nothing is lost at this step.';
  },
  a=>{
   third.run(a);show(2,r.useful);
   const down=r.final-r.useful;
   if(down>0){branch(DX,TOP-F,TOP-U);label('heat lost<i>'+f(down)+'</i>',DX+.2+(F-U)/2,-.55,'bad')}
   if(down<0){
    // a heat pump: a second stream bends up from outdoors and widens the flow
    const w=U-F,x=DX+.35,s=new Shape();
    s.moveTo(x,TOP-F).quadraticCurveTo(x-.55-w,TOP-F,x-.55-w,.3).lineTo(x-.55,.3).quadraticCurveTo(x-.55,TOP-U,x,TOP-U).closePath();
    flat(s,C.cyan,0,0,.02);label('from outdoors<i>'+f(-down)+'</i>',2.55,-.5);
   }
   if(spin)turn([spin],a,3);
   turn(wheels,a);
   if(glass)glass.m.color.set(C.gold);
   if(a)moving.forEach(o=>g.hop(o));
   return down>0?'Red is energy lost as heat on the way.':down<0?'Cyan is extra heat moved in from outdoors.':'Nothing is lost at this step.';
  },
 ];
 events.push(()=>'To get '+f(r.useful)+' useful units, '+f(r.primary)+' units went in at the start.');
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.primary<=r.useful*2,'Follow the flow from left to right. A wider ribbon means more energy. Hypothetical figures.',events,1200);
}
