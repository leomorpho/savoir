// Power and energy. Hypothetical plants and a day in four six-hour parts. Battery: one hour per step.
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
import {CylinderGeometry,TorusGeometry,ExtrudeGeometry,Shape} from 'three';
// Solar gets the equal of 6 full-power hours a day; a steady plant runs the equal of 18.
const SUN=[0,1.5,3,1.5];
export function sim({kind,solar,rating,power,energy,demand,hours}){
 if(kind==='day'){
  const sunny=SUN.map(h=>h*solar),steady=SUN.map(()=>rating*4.5);
  return {sunny,steady,made:sunny.reduce((a,b)=>a+b),flat:rating*18};
 }
 let left=energy;
 const out=Array.from({length:hours},()=>{const v=Math.min(demand,power,left);left-=v;return v});
 return {out,left,short:out.some(v=>v<demand)};
}
export const tasks={
 match:{
  make(r){const rating=pick(r,[10,20]);return {task:'match',kind:'day',rating,solar:10,show:['solar']}},
  q:s=>'A steady plant is rated '+s.rating+' kW and runs the equal of 18 full-power hours a day. Solar gets 6. Choose a solar rating that makes the same energy each day.',
  solved:(s,c)=>sim(c).made===sim(c).flat,
  answer:s=>({solar:s.rating*3}),
  why:()=>'Energy is rating times hours at full power. With a third of the full hours, solar needs three times the rating, and still makes nothing at night.',
  real:'A record for new capacity says how much could be produced at once, not how much is produced over a year.'},
 night:{
  make(r){const [demand,hours]=pick(r,[[2,4],[4,2],[4,4]]);return {task:'night',kind:'night',demand,hours,power:1,energy:4,show:['power','energy']}},
  q:s=>'An evening town needs '+s.demand+' kW for '+s.hours+' hours. The battery starts full and loses nothing. Choose one that never runs short.',
  solved:(s,c)=>!sim(c).short,
  answer:s=>({power:s.demand,energy:Math.max(8,s.demand*s.hours)}),
  why:()=>'The power rating limits how fast the battery delivers. The energy it holds limits how long. Both must be large enough.',
  real:'A battery announcement with only one of its two numbers is half a description.'},
};
export const figures={
 solar:{kind:'day',rating:10,solar:10,show:['solar']},
 battery:{kind:'night',demand:2,hours:4,power:2,energy:4,show:['energy']},
};
export const button='Run the hours';
import {steps,shown} from '../../../../cards/steps.js';
const unit=(values,u)=>values.map(v=>[v,v+' '+u]);
export const settings=s=>shown([
 ['solar','Solar rating',unit([10,20,30,60],'kW')],['power','Battery power',unit([1,2,4],'kW')],['energy','Battery energy',unit([4,8,16],'kWh')],
],s);
// Everything stands on one upright plane, like a diagram on a wall.
const Z=5,WHEN=['night','morning','midday','evening'];
const still=o=>{o.traverse(m=>{m.castShadow=m.receiveShadow=false});return o};
function kit(g){
 const wall=g.group(0,0,Z);
 const box=(x,y,w,h,col,{d=.2,z=0,p=wall}={})=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,h,d,.04,o.m,0,0,0);still(o);return o};
 const shape=(geo,col,x,y,z=0,p=wall)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.put(o,geo,o.m);still(o);return o};
 // grows upward from its foot
 const column=(x,y,w,col,o={})=>{const c=g.group(x,y,o.z||0,wall),m=g.mat(col),inner=g.group(0,0,0,c);g.box(inner,w,1,o.d||.2,.01,m,0,.5,0);still(c);
  c.m=m;c.set=h=>{c.h=h;c.visible=h>.001;inner.scale.y=Math.max(h,.001)};c.set(0);
  c.to=(h,a,ms=500)=>{if(!a){c.set(h);return}const from=c.h;g.tween(ms,q=>c.set(from+(h-from)*q))};return c};
 const label=(t,x,y,cls)=>g.label(t,x,y,Z+.3,cls);
 return {wall,box,shape,column,label};
}
const FLAT=(r,h)=>{const c=new CylinderGeometry(r,r,h,32);c.rotateX(Math.PI/2);return c};
function day(g,c,r,ok){
 const {wall,box,shape,column,label}=kit(g);
 // a power graph each: height is kW, width is time, so the filled area is energy
 const K=.11,X=-2.7,W=1.88,rows=[{name:'Steady',y:.8,col:C.blue,rating:c.rating,parts:r.steady},{name:'Solar',y:4.55,col:C.gold,rating:c.solar,parts:r.sunny}];
 WHEN.forEach((t,i)=>label(t,X+W*(i+.5),.15));
 rows.forEach(v=>{
  box(X+2*W,v.y-.05,4*W+.1,.08,C.steel);
  for(let i=1;i<4;i++)box(X+W*i,v.y+.1,.05,.2,C.steel);
  const top=v.y+v.rating*K;
  for(let x=X+.15;x<X+4*W;x+=.36)box(x,top,.2,.07,v.col,{z:.15});
  v.areas=v.parts.map((made,i)=>column(X+W*(i+.5),v.y,W-.05,v.col));
  label(v.name+'<i>rated '+v.rating+' kW</i>',-4.4,v.y-.15);
  v.total=label('0 kWh',X+W*3.4,top+.65,'num');v.sum=0;
 });
 // the steady plant: a turbine wheel in its casing
 const sy=rows[0].y+1.45;
 shape(new TorusGeometry(.62,.11,10,36),C.steel,-4.4,sy);
 const rotor=g.group(-4.4,sy,0,wall);
 for(let i=0;i<6;i++){const a=g.group(0,0,0,rotor);a.rotation.z=i*Math.PI/3;box(0,.29,.19,.42,C.blue,{p:a,d:.12}).rotation.y=.5}
 shape(FLAT(.14,.34),C.mute,0,0,0,rotor);
 // the solar panel, with the sun where the day has got to
 const py=rows[1].y+1.45,panel=g.group(-4.4,py,0,wall);
 box(0,-.42,.12,.7,C.steel,{p:panel,d:.12});box(0,-.76,.7,.1,C.steel,{p:panel});
 const face=g.group(0,0,0,panel);face.rotation.z=.16;
 const cells=[];
 for(let i=0;i<3;i++)for(let k=0;k<2;k++)cells.push(box((i-1)*.46,(k-.5)*.4,.41,.35,C.night,{p:face,d:.1}));
 const sun=g.group(-5.1,py+1,0,wall);
 shape(FLAT(.25,.1),C.gold,0,0,0,sun);
 for(let i=0;i<8;i++){const a=g.group(0,0,0,sun);a.rotation.z=i*Math.PI/4;box(0,.4,.07,.15,C.gold,{p:a,d:.08})}
 const moon=shape(FLAT(.23,.1),C.lilac,-4.4,py+1.05);
 const sky=i=>{sun.visible=i>0;moon.visible=i<1;if(i>0)sun.position.set(-5.3+(i-1)*.85,py+(i===2?1.2:.75),0);
  cells.forEach(o=>o.m.color.set(i>0?C.sky:C.night))};
 sky(0);
 const events=WHEN.map((when,i)=>a=>{
  sky(i);
  rows.forEach(v=>{
   const made=v.parts[i];
   v.areas[i].to(made/6*K,a);
   v.sum+=made;v.total.set(v.sum+' kWh');
  });
  if(a)g.tween(700,q=>{rotor.rotation.z=-q*Math.PI*2});
  return ['At night, the steady plant keeps turning. Solar adds nothing.','Morning: the sun is up, and solar starts to fill its graph.',
   'Midday: solar is at its best, yet stays under its dashed rating.','Evening: the sun sinks. The coloured area is the energy made.'][i];
 });
 events.push(()=>r.made===r.flat?'Same energy over the day, from a solar rating three times as large.':'Over the day, solar made '+r.made+' kWh and the steady plant '+r.flat+' kWh.');
 return steps(r,ok,'Dashed lines are ratings. A day has 18 full-power hours for the steady plant, 6 for solar.',events,1000);
}
function night(g,c,r,ok){
 const {wall,box,shape,column,label}=kit(g);
 // the tank is as tall as the energy it holds, the outlet pipe as thick as the power it can give
 const K=.4,TX=-4.15,TY=1,H=c.energy*K,pipe=c.power*.14;
 box(TX,TY-.09,2.1,.14,C.steel,{d:.6});
 for(const s of [-1,1])box(TX+s*.98,TY+H/2,.09,H,C.steel,{d:.5});
 box(TX,TY+H+.04,2.05,.09,C.steel,{d:.5});
 const juice=column(TX,TY,1.8,C.green,{d:.35});juice.set(H);
 for(let e=2;e<c.energy;e+=2)box(TX+.72,TY+e*K,.34,.04,C.white,{z:.22,d:.04});
 const held=label(c.energy+' kWh',TX,TY+H+.55,'num');
 label('Battery',TX,TY-.55);
 const PY=TY+pipe/2;
 box((TX+1+.3)/2,PY,.3-TX-1,pipe,C.mute,{d:.3});
 label('gives up to '+c.power+' kW',-1.2,PY+pipe/2+.8);
 const houses=[...Array(c.demand)].map((v,i)=>{
  const x=1.35+i*1.18,y=TY;
  box(x,y+.48,.98,.95,C.wood,{d:.5});
  const roof=new Shape().moveTo(-.64,0).lineTo(.64,0).lineTo(0,.6).closePath();
  shape(new ExtrudeGeometry(roof,{depth:.56,bevelEnabled:false}),C.brown,x,y+.96,-.28);
  const win=box(x,y+.55,.48,.44,C.off,{z:.28,d:.08});
  box(x,y+.55,.05,.44,C.dark,{z:.33,d:.03});
  const no=g.group(x,y+1.95,0,wall);
  for(const a of [.75,-.75])box(0,0,.6,.14,C.red,{p:no}).rotation.z=a;
  no.visible=false;
  return {win,no};
 });
 const mid=1.35+(c.demand-1)*.59;
 box((.3+mid+(c.demand-1)*.59)/2,TY-.09,mid+(c.demand-1)*.59-.3+.2,.14,C.mute,{d:.3});
 label('town needs '+c.demand+' kW',Math.max(mid,2.2),TY-.6);
 // one lamp for each hour keeps the story of the evening
 const lamps=r.out.map((v,i)=>{const x=(i-(c.hours-1)/2)*1.6+1.5,y=5.4,o=shape(FLAT(.24,.14),C.white,x,y);label('hour '+(i+1),x,y-.65);return o});
 let left=c.energy;
 const events=r.out.map((v,i)=>a=>{
  left-=v;juice.to(left*K,a,700);held.set(left+' kWh');
  houses.forEach((h,k)=>{h.win.m.color.set(k<v?C.gold:C.off);h.no.visible=k>=v});
  if(a&&v)for(let k=0;k<v*2;k++){
   const b=g.ball(TX+1,PY,Z+.3,C.gold,.11),end=[.4,PY,Z+.3];
   g.wait(k*90).then(()=>g.move(b,end,420)).then(()=>g.remove(b)).catch(()=>{});
  }
  lamps[i].m.color.set(v<c.demand?C.red:C.green);
  return 'Hour '+(i+1)+': the town gets '+v+' of '+c.demand+' kWh.'+(v<c.demand?' Dark houses go without.':'');
 });
 events.push(()=>r.short?'The battery ran short: '+(c.power<c.demand?'it cannot deliver fast enough.':'it emptied too soon.'):'The battery covered every hour.');
 return steps(r,ok&&!r.short,'A full battery, no losses. Each house takes 1 kW, so the evening needs '+c.demand*c.hours+' kWh.',events,900);
}
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],ok=task?task.solved(c,c):true;
 return c.kind==='day'?day(g,c,r,task?ok:r.made>=r.flat):night(g,c,r,ok);
}
