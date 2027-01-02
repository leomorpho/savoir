import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tank=({inflow,outflow=5})=>({levels:[100,1,2,3].map((k,i)=>100+i*(inflow-outflow)),change:inflow-outflow});
// A stockpile: 12 retired or stored units and 4 ready ones.
export const arsenal=({dismantle,ready})=>({total:16-dismantle,ready:4+ready});
export const tasks={
 tap:{
  make(r){return {task:'tap',inflow:9,outflow:pick(r,[4,5,6]),show:['inflow']}},
  q:s=>'Water leaves at '+s.outflow+' a year and arrives at 9. Turn the tap down while the level keeps rising.',
  solved:(s,c)=>c.inflow<9&&c.inflow>s.outflow,
  answer:()=>({inflow:7}),
  why:s=>'At 7 a year, less arrives than before but still more than the '+s.outflow+' leaving, so the stock keeps growing.',
  real:'A stock responds to inflow minus outflow, not to the change in inflow.'},
 parts:{
  make(r){return {task:'parts',dismantle:0,ready:0,n:pick(r,[1,2]),show:['dismantle','ready']}},
  q:()=>'A stockpile has stored and ready warheads. Make the total fall while the number ready for use grows.',
  solved:(s,c)=>arsenal(c).total<16&&arsenal(c).ready>4,
  answer:()=>({dismantle:4,ready:3}),
  why:()=>'Retired stock is dismantled while stored units move into use. The total mixes parts that move opposite ways.',
  real:'Check each part of a total before reading its direction.'},
};
export const miss={
 tap:(s,c)=>c.inflow===9?'The tap is still at 9. Turn it down, but not below what drains away.':'With '+c.inflow+' arriving and '+s.outflow+' leaving, the level does not keep rising.',
 parts:(s,c)=>'The total is '+arsenal(c).total+' and '+arsenal(c).ready+' are ready. You need the total below 16 and the ready count above 4.',
};
export const figures={tank:{inflow:9,outflow:5,show:['inflow']}};
export const button='Run three years';
export const settings=s=>shown([
 ['inflow','Arrivals a year',[[3,'3'],[5,'5'],[7,'7'],[9,'9']]],
 ['dismantle','Dismantled',[[0,'0'],[4,'4']]],
 ['ready','Made ready',[[0,'0'],[3,'3']]],
],s);

export function timeline(g,c){
 if(c.task==='parts'){
  const r=arsenal(c);
  g.slab(-2.4,0,4.6,5.4,C.mist);g.slab(3,0,3.2,5.4,C.blush);g.label('Stored',-2.4,0,-4);g.label('Ready',3,0,-4);
  const unit=(x,z,col)=>g.disc(x,.22,z,.42,.7,col);
  const store=[];for(let i=0;i<12;i++)store.push(unit(-3.8+(i%4)*.95,-1.8+Math.floor(i/4)*1.6,C.steel));
  for(let i=0;i<4;i++)unit(2.4+(i%2)*1.2,-1.8+Math.floor(i/2)*1.6,C.red);
  const total=g.label('Total 16',-2.4,0,4.4,'pill'),ready=g.label('Ready 4',3,0,4.4,'pill');
  return steps(r,tasks.parts.solved(c,c),'Sixteen warheads: twelve stored and four ready. Watch both counts.',[
   a=>{store.slice(0,c.dismantle).forEach(o=>o.visible=false);total.set('Total '+r.total,'pill');return c.dismantle?'Retired warheads are dismantled.':'Nothing is dismantled.'},
   a=>{store.slice(9).slice(0,c.ready).forEach((o,i)=>{o.m.color.set(C.red);const to=[2.4+(i%2)*1.2,.22,1.4+Math.floor(i/2)*1.2];if(a)g.move(o,to,450,.6);else o.position.set(...to)});ready.set('Ready '+r.ready,'pill');return c.ready?'Stored warheads move into use.':'None move into use.'},
   ()=>r.total<16&&r.ready>4?'Fewer in all, more ready.':'The total and the ready part did not split that way.',
  ],1100);
 }
 const r=tank(c);
 g.slab(0,0,4.4,3.4,C.steel,.3);
 const water=g.box(g.root,3.8,1,2.8,.1,g.mat(C.cyan),0,1,0);
 const level=v=>{const h=Math.max(.2,2+(v-100)*.12);water.scale.y=h;water.position.y=.3+h/2};
 level(100);
 g.box(g.root,1.6,.25,.5,.08,g.mat(C.blue),-3,3,0);g.box(g.root,.35,.8,.35,.08,g.mat(C.blue),-2.2,2.6,0);
 g.box(g.root,1.8,.3,.5,.08,g.mat(C.brown),3.2,.35,0);
 g.label('In '+c.inflow,-3.9,0,2.2);g.label('Out '+c.outflow,3.9,0,2.2);
 const tag=g.label('Stock 100',0,0,3.6,'pill');
 const events=[1,2,3].map(i=>a=>{
  if(a){const from=r.levels[i-1];g.tween(400,q=>level(from+(r.levels[i]-from)*q))}else level(r.levels[i]);
  tag.set('Stock '+r.levels[i],'pill');return 'Year '+i+': '+c.inflow+' in, '+c.outflow+' out. The stock is '+r.levels[i]+'.';
 });
 events.push(()=>r.change>0?'The stock still rises while more arrives than leaves.':r.change<0?'Now the drain is faster than the tap, so the stock falls.':'Inflow equals outflow, so the stock holds.');
 return steps(r,c.task?tasks.tap.solved(c,c):true,'The tank holds 100. Watch the level, not only the tap.',events,900);
}
