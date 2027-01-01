// Recycling and a growing stock. Hypothetical amounts of material put into products in six periods.
import {C} from '../../../../cards/stage.js';
import {pick} from '../../kit.js';
import {DodecahedronGeometry,ExtrudeGeometry,Shape} from 'three';
const MADE={growing:[2,4,6,8,10,12],slow:[6,7,8,9,10,11],steady:[10,10,10,10,10,10]};
// Material made in one period comes back as scrap life periods later, and only a share is recovered.
export function sim({growth,rec,life}){
 const made=MADE[growth],demand=made[5],back=made[5-life],scrap=back*rec;
 return {made,demand,back,scrap,ore:Math.max(0,demand-scrap)};
}
const HALF={half:r=>r.scrap>=r.demand/2,quarter:r=>r.scrap<=r.demand/4};
const WANT={half:'at least half',quarter:'at most a quarter'};
export const tasks={
 share:{
  make(r){const [growth,want]=pick(r,[['growing','half'],['growing','quarter'],['slow','half']]);return {task:'share',growth,want,rec:want==='half'?.5:1,life:want==='half'?4:2,show:['rec','life']}},
  q:s=>'Products are still being built '+(s.growth==='slow'?'slightly':'much')+' faster every period. Make scrap cover '+WANT[s.want]+' of what is built now.',
  solved:(s,c)=>HALF[s.want](sim(c)),
  answer:s=>s.want==='half'?{rec:1,life:2}:{rec:.5,life:4},
  why:s=>s.want==='half'?'Short-lived products come back soon, when less was built long ago than now, and careful recovery keeps more.':'Long-lived products come back from a time of much smaller output, and weak recovery loses half of that.',
  real:'Scrap supply reflects what was built long ago and how well it is recovered.'},
 ore:{
  make(r){const life=pick(r,[2,4]);return {task:'ore',life,want:pick(r,['none',life===2?4:8,5]),growth:'growing',rec:.5,show:['growth','rec']}},
  q:s=>'Products last '+s.life+' periods. '+(s.want==='none'?'Make new ore unnecessary this period.':'Make the ore needed this period exactly '+s.want+' units.'),
  solved:(s,c)=>sim(c).ore===(s.want==='none'?0:s.want),
  answer:s=>s.want==='none'?{growth:'steady',rec:1}:s.want===5?{growth:'steady',rec:.5}:{growth:'growing',rec:1},
  why:s=>s.want==='none'?'Only a stock that has stopped growing, with full recovery, can be fed by its own waste.':'Ore fills the gap between what is built now and what comes back from the past.',
  real:'A growing stock cannot be fed by its own waste.'},
};
export const figures={
 lag:{growth:'growing',rec:1,life:2,show:['growth']},
 recover:{growth:'steady',rec:.5,life:2,show:['rec']},
};
export const button='Build this period';
import {steps,shown,choices} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('growth','Production',{growing:'Growing',steady:'Steady'}),
 ['rec','Recovery',[[.5,'50%'],[1,'100%']]],['life','Product life',[[2,'2'],[4,'4']]],
],s);
// Material is steel beams. Each period's beams stay locked in its building until the building is taken down.
const Z=4.6,BW=.56,BH=.24,TOWN=5.6,SITE=1;
const still=o=>{o.traverse(m=>{m.castShadow=m.receiveShadow=false});return o};
export function timeline(g,c){
 const r=sim(c),wall=g.group(0,0,Z),old=5-c.life;
 const box=(x,y,w,h,col,{d=.3,z=0,p=wall}={})=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.box(o,w,h,d,.02,o.m,0,0,0);still(o);return o};
 const shape=(geo,col,x,y,z=0,p=wall)=>{const o=g.group(x,y,z,p);o.m=g.mat(col);g.put(o,geo,o.m);still(o);return o};
 const label=(t,x,y,cls)=>g.label(t,x,y,Z+.4,cls);
 // a steel beam seen end on: two flanges and a web. part: how much of a unit it is
 const beam=(x,y,col,part=1,z=0)=>{
  const o=g.group(x,y,z,wall),m=g.mat(col),w=(BW-.06)*part;
  for(const [dy,bw,h] of [[.07,w,.07],[0,w*.4,.1],[-.07,w,.07]])g.box(o,bw,h,.3,.01,m,0,dy,0);
  o.m=m;return still(o);
 };
 // place i in a two-wide frame, counted from the bottom; dx shifts a part unit into its half of the place
 const place=(x,y,i,dx=0)=>[x+((i%2)-.5)*BW+dx,y+Math.floor(i/2)*BH+BH/2];
 const frame=(x,y,n,col)=>{
  const h=Math.ceil(n/2)*BH+.08;
  for(const s of [-1,0,1])box(x+s*(BW+.02),y+h/2,.05,h,col,{d:.36,z:-.05});
  box(x,y-.04,BW*2+.2,.08,col,{d:.5});
 };
 // the town: buildings still in use, newest on the left, the oldest about to come down
 const ages=Array.from({length:c.life},(v,k)=>k+1),step=c.life===2?3.2:2.1,x0=c.life===2?-1.6:-3.15;
 let leaving=[],roof,oldX;
 ages.forEach(age=>{
  const x=x0+(age-1)*step,n=r.made[5-age],h=Math.ceil(n/2)*BH+.08,due=age===c.life;
  frame(x,TOWN,n,C.mute);
  const beams=Array.from({length:n},(v,i)=>beam(...place(x,TOWN,i),C.steel));
  const top=shape(new ExtrudeGeometry(new Shape().moveTo(-.75,0).lineTo(.75,0).lineTo(0,.5).closePath(),{depth:.4,bevelEnabled:false}),C.brown,x,TOWN+h,-.2);
  label(n+'<i>'+age+(age===1?' period':' periods')+'</i>',x,TOWN-.65);
  if(due){leaving=beams;roof=top;oldX=x}
 });
 label('in use',-4.7,TOWN+.6);
 // the site being built now: empty places until something fills them
 const rows=Math.ceil(r.demand/2),siteH=rows*BH+.08;
 frame(0,SITE,r.demand,C.blue);
 const slots=Array.from({length:r.demand},(v,i)=>{const [x,y]=place(0,SITE,i);return [box(x,y,BW-.1,.05,C.mute,{d:.05,z:-.1}),x,y]});
 slots.forEach(s=>s[0].visible=false);
 const need=label('new building',0,SITE-.55);
 // where lost material ends up, and where new material comes from
 const skip=new Shape().moveTo(-.75,.75).lineTo(.75,.75).lineTo(.55,0).lineTo(-.55,0).closePath();
 shape(new ExtrudeGeometry(skip,{depth:.5,bevelEnabled:false}),C.off,3.9,SITE-.08,-.25);
 label('lost',3.9,SITE-.55);
 const ore=[[-4.35,.3,.36],[-3.8,.25,.3],[-4.05,.68,.28]].map(([x,y,s])=>{const o=shape(new DodecahedronGeometry(s),C.brown,x,SITE-.08+y);return o});
 label('new ore',-4.05,SITE-.55);
 const fly=(o,to,a,delay=0)=>{
  if(!a){o.position.set(to[0],to[1],.1);return}
  g.wait(delay).then(()=>g.move(o,[to[0],to[1],.1],600,.5)).catch(()=>{});
 };
 // what fills place i from a supply that runs from `from` to `to` units
 const share=(i,from,to)=>Math.max(0,Math.min(i+1,to)-Math.max(i,from));
 const centre=(i,from,part)=>(Math.max(i,from)-i+part/2-.5)*(BW-.06);
 const events=[
  a=>{
   slots.forEach(s=>s[0].visible=true);need.set('needs '+r.demand);
   if(a)slots.forEach(s=>g.hop(s[0]));
   return 'This period needs '+r.demand+' units of material.';
  },
  a=>{
   roof.visible=false;
   leaving.forEach(o=>o.visible=false);
   let lost=0;
   leaving.forEach((v,i)=>{
    const [x,y]=place(oldX,TOWN,i);
    // every unit splits into what is recovered and what is lost, keeping the totals exact
    const good=share(i,0,r.scrap),bad=share(i,r.scrap,r.back);
    if(good){const o=beam(x,y,C.green,good,.1);fly(o,[slots[i][1]+centre(i,0,good),slots[i][2]],a,i*60)}
    if(bad){const o=beam(x,y,C.red,bad,.1),n=lost++;fly(o,[3.9+((n%2)-.5)*.5,SITE+.55+Math.floor(n/2)*BH],a,i*60)}
   });
   return 'Products from '+c.life+' periods ago wear out. Green is recovered, red is lost.';
  },
  a=>{
   let k=0;
   slots.forEach(([,x,y],i)=>{
    const part=share(i,r.scrap,r.demand);
    if(part){const o=beam(-4.05,SITE+.5,C.brown,part,.3);fly(o,[x+centre(i,r.scrap,part),y],a,k++*90)}
   });
   return r.ore?'Brown is new ore filling the rest: '+r.ore+' units.':'Scrap covers everything this period.';
  },
 ];
 events.push(()=>r.ore?'Scrap gave '+r.scrap+' of '+r.demand+'. The rest is still new material.':'Scrap covers all '+r.demand+' units.');
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.ore===0,'Each building holds the steel of the period that built it. It stays locked in until the building comes down.',events,1600);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 share:(s,c)=>{
  const r=sim(c),gave='Scrap gives '+r.scrap+' of the '+r.demand+' units, ';
  if(c.want==='half')return gave+'less than half. '+(c.life===4?'These products were built long ago, when much less was built'+(c.rec<1?', and half is lost.':'.'):'Half of the old material is lost in recovery.');
  return gave+'more than a quarter. '+(c.life===2?'These products were built recently, when much was already being built.':'Full recovery brings back everything in the old products.');
 },
 ore:(s,c)=>{
  const r=sim(c);
  if(c.want==='none')return 'Scrap gives '+r.scrap+' of the '+r.demand+' units, so new ore is still needed. '+(c.growth==='growing'?'Output keeps growing, so old products cannot keep up.':'Half of the old material is lost.');
  return r.ore?'Scrap gives '+r.scrap+' of the '+r.demand+' units, so '+r.ore+' units of new ore are needed, not '+c.want+'.'
   :'Scrap covers all '+r.demand+' units, so no new ore is needed. The task asks for exactly '+c.want+' units of ore.';
 },
};
