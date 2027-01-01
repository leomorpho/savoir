// CO2 stock and flows. Hypothetical units: the extra CO2 in the air, emissions per period, and uptake by sea and plants.
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
import {ConeGeometry,ExtrudeGeometry,Shape} from 'three';
// Uptake is a share of the extra CO2 already in the air, not of this period's emissions.
export function sim({extra,e,weak}){
 const share=weak?.05:.1,path=[extra],taken=[];
 for(let i=0;i<5;i++){const x=path[i],u=x*share;taken.push(u);path.push(x+e-u)}
 return {path,taken,change:path[1]-path[0],end:path[5]};
}
const flat=r=>Math.abs(r.change)<1e-9;
export const tasks={
 hold:{
  make(r){const extra=pick(r,[20,40]),weak=r()<.4;return {task:'hold',extra,weak,e:6,show:['e']}},
  q:s=>'The air holds '+s.extra+' extra units and sinks take '+(s.weak?'a twentieth':'a tenth')+' of that each period. Choose emissions that hold the level steady.',
  solved:(s,c)=>flat(sim(c)),
  answer:s=>({e:s.extra*(s.weak?.05:.1)}),
  why:()=>'The level holds only when what goes in equals what is taken out. Sinks take a share of the extra already there.',
  real:'Flat emissions can still fill the air. Only the gap between emissions and uptake changes the level.'},
 fall:{
  make(r){const [extra,weak]=pick(r,[[20,false],[40,false],[40,true]]);return {task:'fall',extra,weak,e:6,show:['e']}},
  q:s=>'The air holds '+s.extra+' extra units and sinks take '+(s.weak?'a twentieth':'a tenth')+' of that each period. Keep emitting something, yet make the level fall.',
  solved:(s,c)=>c.e>0&&sim(c).change<-1e-9,
  answer:s=>({e:s.extra===40&&!s.weak?2:1}),
  why:()=>'A level falls when uptake is larger than emissions. As the extra shrinks, uptake shrinks too, so the fall slows.',
  real:'Emissions can stay above zero while the level falls, only if they stay below what sinks take.'},
};
export const figures={
 emit:{extra:20,e:4,weak:false,show:['e']},
 sinks:{extra:20,e:2,weak:false,show:['weak']},
};
export const button='Let time pass';
import {steps,shown,numbers,toggle} from '../../../../cards/steps.js';
export const settings=s=>shown([
 numbers('e','Emissions',[0,1,2,4,6]),toggle('weak','Sinks','Strong','Weak'),
],s);
const f=n=>String(Math.round(n*10)/10);
// One upright scene: the sky holds the CO2, a chimney puts it in, the sea and plants take it out.
const Z=4.6,TOP=4,DX=.72,DY=.82;
// molecule i of the sky: rows of ten, filled from the bottom, so a level can be read
const slot=i=>[-3.25+(i%10)*DX+(i%2?.06:-.04),TOP+Math.floor(i/10)*DY+(i%3-1)*.035];
const still=o=>{o.traverse(m=>{m.castShadow=m.receiveShadow=false});return o};
export function timeline(g,c){
 const r=sim(c),wall=g.group(0,0,Z);
 const box=(x,y,w,h,col,{d=.3,z=0,p=wall}={})=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,h,d,.05,o.m,0,0,0);still(o);return o};
 const shape=(geo,col,x,y,z=0,p=wall)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.put(o,geo,o.m);still(o);return o};
 const label=(t,x,y,cls)=>g.label(t,x,y,Z+.4,cls);
 // carbon between two oxygens
 const molecule=(x,y,col)=>{
  const o=g.group(x,y,0,wall),ends=g.mat(col);
  for(const s of [-1,1]){const b=g.ball(s*.19,0,0,col,.13);b.children.forEach(m=>{if(m.material===b.m)m.material=ends});o.add(b)}
  o.add(g.ball(0,0,.08,C.mute,.15));o.ends=ends;still(o);return o;
 };
 const sky=Array.from({length:80},(v,i)=>molecule(...slot(i),C.purple));
 // whole molecules, and a smaller one for a part of a unit
 const show=level=>sky.forEach((o,i)=>{const part=Math.min(1,Math.max(0,level-i));o.visible=part>.001;o.scale.setScalar((.4+.6*part)*1.12);o.ends.color.set(i<c.extra?C.purple:C.gold)});
 show(c.extra);
 const line=TOP+(c.extra/10-.5)*DY;
 for(let x=-3.7;x<3.75;x+=.4)box(x,line,.2,.05,C.gold,{z:-.2,d:.04});
 label('start '+c.extra,-4.75,line,'pill gold');
 const amount=label(f(c.extra),4.6,line,'num');
 label('in the air',4.6,line+1.05);
 // ground
 box(0,-.1,11,.2,C.steel,{d:1});
 box(-4.2,.65,1.9,1.3,C.wood);
 for(let i=0;i<3;i++){const tooth=new Shape().moveTo(0,0).lineTo(.62,0).lineTo(.62,.42).closePath();shape(new ExtrudeGeometry(tooth,{depth:.3,bevelEnabled:false}),C.brown,-5.15+i*.633,1.3,-.15)}
 box(-3.55,1.75,.4,1.6,C.brown,{d:.4,z:.05});
 for(const x of [-4.75,-4.2])box(x,.6,.3,.34,C.off,{z:.18,d:.05});
 // the sea and the trees are the sinks; weak ones are visibly smaller
 const seaW=c.weak?1.7:3,sx=c.weak?1.5:.9;
 const wave=new Shape().moveTo(-seaW/2,0).lineTo(-seaW/2,.55);
 const n=Math.round(seaW/.6);
 for(let i=0;i<n;i++){const a=-seaW/2+i*seaW/n;wave.quadraticCurveTo(a+seaW/n/2,.95,a+seaW/n,.55)}
 wave.lineTo(seaW/2,0).closePath();
 shape(new ExtrudeGeometry(wave,{depth:.4,bevelEnabled:false}),C.cyan,sx,0,-.2);
 for(const [x,h] of c.weak?[[4.1,.8]]:[[3.15,1.15],[4.05,1.55],[4.95,1.05]]){
  box(x,h*.25,.16,h*.5,C.brown,{d:.16});
  shape(new ConeGeometry(h*.38,h,24),C.green,x,h*.5+h*.45);
 }
 const out=label('chimney',-4.2,-.6),taken=label('sea and plants',c.weak?2.8:2.9,-.6);
 const fly=(from,to,col,delay)=>{
  const m=molecule(...from,col);m.visible=false;
  g.wait(delay).then(()=>{m.visible=true;return g.move(m,[to[0],to[1],0],650,.3)}).then(()=>g.remove(m)).catch(()=>{});
 };
 const events=[0,1,2,3,4].map(i=>a=>{
  const x=r.path[i],u=r.taken[i],next=r.path[i+1];
  out.set('emits '+f(c.e));taken.set('takes '+f(u));
  if(a){
   for(let k=0;k<c.e;k++)fly([-3.55,2.75],slot(Math.floor(x)+k),C.gold,k*70);
   for(let k=0;k<Math.max(1,Math.round(u));k++)fly(slot(Math.max(0,Math.floor(x)-1-k)),k%2&&!c.weak?[4.05,1.4]:[sx+.2-k*.2,.55],C.purple,250+k*90);
   g.wait(950).then(()=>show(next)).catch(()=>{});
  }else show(next);
  amount.set(f(next));
  return 'Period '+(i+1)+': '+f(c.e)+' goes in and '+f(u)+' is taken up.';
 });
 const way=r.end-r.path[0];
 events.push(()=>Math.abs(way)<1e-9?'The level holds: in equals out.':way>0?'The level rose, even though sinks took some every period.':'The level fell, because sinks took more than was emitted.');
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):way<=0,'Each molecule is one unit of extra CO2. The chimney adds, the sea and plants take away.',events,1400);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 hold:(s,c)=>{
  const u=f(sim(c).taken[0]);
  return c.e>u?'Emissions are '+c.e+' a period but the sinks take up only '+u+' at first, so the level climbs.'
   :'The sinks take up '+u+' at first but emissions are only '+c.e+', so the level falls instead of holding.';
 },
 fall:(s,c)=>{
  const u=f(sim(c).taken[0]);
  return !c.e?'The level fell, but nothing was emitted. The task is to keep emitting something and still make the level fall.'
   :c.e>+u?'Emissions are '+c.e+' a period but the sinks take up only '+u+' at first, so the level rises.'
   :'Emissions of '+c.e+' equal what the sinks take up, so the level stays at '+c.extra+'. It has to fall.';
 },
};
