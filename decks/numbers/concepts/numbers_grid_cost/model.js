// Demand and solar across a day, then a still winter week that needs something else.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const DEMAND=[2,3,4,4,5,3],SUN=[0,2,5,5,1,0];
// Illustrative units. Storage carries surplus to later hours, starting full from the day before.
export function day({many,store}){
 let bank=0;
 const supply=SUN.map(v=>v*(many?2:1));
 if(store)bank=Math.min(8,Math.max(0,supply.reduce((a,v)=>a+v,0)-DEMAND.reduce((a,v)=>a+v,0))+2);
 const rows=supply.map((s,i)=>{
  const d=DEMAND[i],extra=Math.max(0,s-d),need=Math.max(0,d-s),used=store?Math.min(bank,need):0;
  if(store)bank=Math.min(12,bank+extra-used);
  return {d,s,short:need-used,extra:store?0:extra};
 });
 return {rows,short:rows.reduce((a,r)=>a+r.short,0),wasted:rows.reduce((a,r)=>a+r.extra,0)};
}
// source: 0 more panels, 1 backup plant, 2 lines from elsewhere. out: the one that cannot be used.
export function week({source,out}){return {covered:source>0&&source!==out}}
export const tasks={
 day:{
  make(r){const want=pick(r,['on','waste']);return {task:'day',want,many:false,store:want==='waste',show:['many','store']}},
  q:s=>s.want==='on'?'Keep every hour of this day supplied.':'Show a day with surplus power thrown away and hours still dark.',
  solved:(s,c)=>c.want==='on'?day(c).short===0:day(c).wasted>0&&day(c).short>0&&c.many,
  answer:s=>({many:true,store:s.want==='on'}),
  why:s=>s.want==='on'?'Enough panels make the energy, and storage moves it to the hours without sun.':'More panels add noon power beyond demand while nights stay dark.',
  real:'A low price per unit does not cover every hour.'},
 week:{
  make(r){const out=pick(r,[1,2]);return {task:'week',out,source:0,show:['source']}},
  q:s=>'A cold, dull, windless week. '+(s.out===1?'There is no backup plant.':'The lines to other places are full.')+' What can still fill the gap?',
  solved:(s,c)=>week(c).covered,
  answer:s=>({source:s.out===1?2:1}),
  why:s=>(s.out===1?'Lines can bring power from places with different weather.':'A backup plant can run when the sun and wind do not.')+' More panels give little in dull weather.',
  real:'Resources for rare gaps may sit idle much of the year and still cost money.'},
};
export const figures={
 day:{many:false,store:false,show:['many']},
 week:{source:0,out:0,show:['source']},
};
export const button='Run the grid';
export const settings=s=>shown([
 toggle('many','Solar panels','Few','Many'),
 toggle('store','Storage','None','Battery'),
 options('source','Added supply',['More panels','Backup plant','Lines']),
],s);
export function timeline(g,c){return c.source!=null?still(g,c):hours(g,c)}
function hours(g,c){
 const r=day(c),X=i=>-4.25+i*1.7,H=.3;
 g.slab(0,0,10.6,2,C.floor,.1);
 const cols=r.rows.map((row,i)=>{
  const o=g.group(X(i),.1,0),used=row.d-row.short;
  if(used)g.box(o,1.15,used*H,1.1,.04,g.mat(C.green),0,used*H/2,0);
  if(row.short)g.box(o,1.15,row.short*H,1.1,.04,g.mat(C.red),0,used*H+row.short*H/2,0);
  if(row.extra)g.box(o,1.15,row.extra*H,1.1,.04,g.mat(C.gold),0,row.d*H+row.extra*H/2,0);
  o.visible=false;return o;
 });
 g.label('Night',-4,0,2.3);g.label('Noon',0,0,2.3);g.label('Evening',3.8,0,2.3);
 g.label('Red short, gold spare',0,0,4.2);
 const note=g.label('',2.4,0,-4.6);
 const show=(from,to,a)=>cols.slice(from,to).forEach(o=>{o.visible=true;if(a)g.tween(450,q=>o.scale.y=.05+.95*q)});
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.short,'Each column is what the town needs at one time of day.',[
  a=>{show(0,2,a);return 'Night and early morning: little or no sun.'},
  a=>{show(2,4,a);return 'The middle of the day: the panels produce most.'},
  a=>{show(4,6,a);return 'Evening: demand is high as the sun goes.'},
  ()=>{note.set(r.short?'Short '+r.short:'Supplied all day',r.short?'bad':'green');return r.short?(r.wasted?'Power was spare at noon, yet other hours went short.':'There is not enough power for some hours.'):'Every hour is met.'},
 ],950);
}
function still(g,c){
 const r=week(c);
 g.slab(-3.8,0,3,3,C.mist,.1);g.slab(3.2,0,3.4,3,C.floor,.1);
 const town=[0,1].map(i=>{const o=g.group(2.5+i*1.5,.1,0);g.box(o,1.1,.9,1,.05,g.mat(C.off),0,.45,0);g.box(o,.8,.8,.9,.04,g.mat(C.brown),0,.9,0).rotation.z=Math.PI/4;return o});
 const src=g.group(-3.8,.1,0);
 if(c.source===0)for(let i=0;i<3;i++)g.box(src,.8,.1,1.8,.03,g.mat(C.night),-.9+i*.9,.6,0).rotation.z=.5;
 else if(c.source===1){g.box(src,1.6,1,1.3,.06,g.mat(C.steel),0,.5,0);g.box(src,.35,1,.35,.05,g.mat(C.dark),.4,1.4,0)}
 else for(const x of [-.8,.8]){g.box(src,.15,2,.15,.03,g.mat(C.dark),x,1,0);g.box(src,.9,.1,.1,.02,g.mat(C.dark),x,1.9,0)}
 const link=g.link([-2.2,0],[1.5,0],C.grey,.3);
 g.ball(-.6,3,-2.4,C.mute,.8);g.ball(.4,3,-2.4,C.mute,.65);
 g.label(['More panels','Backup plant','Lines in'][c.source],-3.8,0,2.8);g.label('Homes',3.2,0,2.8);
 const note=g.label('',0,0,4.3);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.covered,'A still, dull winter week. The homes are dark.',[
  a=>{if(a)g.shake(src);return c.source===0?'Panels get little light under heavy cloud.':c.source===c.out?'This supply cannot be used in this case.':c.source===1?'The idle backup plant starts up.':'Power is drawn from elsewhere.'},
  a=>{if(r.covered){link.m.color.set(C.gold);town.forEach(o=>{o.children[0].material.color.set(C.gold);if(a)g.hop(o)})}note.set(r.covered?'Lights on':'Still short',r.covered?'green':'bad');return r.covered?'The homes are supplied.':'The gap remains.'},
 ],1000);
}
export const miss={
 day:(s,c)=>{const r=day(c);return c.want==='on'?'This leaves '+r.short+' units short. Panels must make enough and storage must move it to dark hours.':!c.many?'With few panels there is no large noon surplus to throw away.':'Storage carries the noon surplus into the night, so this is not the wasted and dark day.'},
 week:(s,c)=>c.source===0?'More panels give little under a dull sky, so the gap remains.':'That supply is the one ruled out in this case, so the gap remains.',
};
