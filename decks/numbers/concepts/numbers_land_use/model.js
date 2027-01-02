// One harvest flowing to plates by three routes, then what a flat field and a steep hill can give.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// to: 0 people, 1 animals, 2 fuel. Twelve sacks of grain, illustrative.
export const flow=({to})=>({plates:[12,4,0][to]});
// use: 0 nothing, 1 crops, 2 grazing.
export function ground({steep,use}){return {food:use===1?(steep?0:4):use===2?1:0}}
export const tasks={
 plates:{
  make(r){const want=pick(r,['most','none']);return {task:'plates',want,to:1,show:['to']}},
  q:s=>s.want==='most'?'One grain harvest: send it where it fills the most plates.':'One grain harvest: send it where it puts no food on any plate.',
  solved:(s,c)=>c.to===(c.want==='most'?0:2),
  answer:s=>({to:s.want==='most'?0:2}),
  why:s=>s.want==='most'?'Grain eaten directly loses nothing to an animal’s own living and moving.':'Grain burned as fuel cannot also be eaten or fed to animals.',
  real:'A harvest has competing destinations.'},
 hill:{
  make(r){const steep=pick(r,[true,false]);return {task:'hill',steep,use:0,show:['use']}},
  q:s=>s.steep?'A steep, dry hill is not suitable for ploughing. How can it give food?':'A flat field can be ploughed. Which use gives the most food from it?',
  solved:(s,c)=>c.use===(c.steep?2:1),
  answer:s=>({use:s.steep?2:1}),
  why:s=>s.steep?'Animals can turn grass people cannot eat into food where crops fail.':'On land that can be ploughed, food crops give people more than grazing.',
  real:'Ending grazing would not turn every pasture into a vegetable field.'},
};
export const figures={
 harvest:{to:1,show:['to']},
 slope:{steep:true,use:1,show:['use']},
};
export const button='Harvest';
export const settings=s=>shown([
 options('to','Grain goes to',['People','Animals','Fuel']),
 options('use','Land used for',['Nothing','Crops','Grazing']),
],s);
export function timeline(g,c){return c.to!=null?harvest(g,c):slope(g,c)}
function harvest(g,c){
 const r=flow(c);
 g.slab(-4,0,2.4,3,C.mist,.1);g.slab(0,0,2.4,3,C.floor,.1);g.slab(4,0,2.4,3.8,C.mint,.1);
 const sacks=Array.from({length:12},(_,i)=>{const o=g.group(-4.6+(i%3)*.6,.1+Math.floor(i/6)*.5,-.4+Math.floor(i%6/3)*.8);g.box(o,.48,.44,.6,.15,g.mat(C.gold),0,.22,0);return o});
 const mid=g.group(0,.1,0);
 if(c.to===1){g.box(mid,1.4,.9,.8,.3,g.mat(C.white),0,.65,0);g.box(mid,.6,.6,.6,.2,g.mat(C.brown),.75,1.2,0);for(const x of [-.5,.5])g.box(mid,.2,.5,.6,.05,g.mat(C.dark),x,.25,0)}
 else if(c.to===2){g.box(mid,1,1.5,1,.1,g.mat(C.red),0,.75,0);g.box(mid,.3,.3,.3,.05,g.mat(C.dark),.35,1.65,0)}
 const plates=Array.from({length:12},(_,i)=>g.disc(3.2+(i%3)*.8,.15,-1.35+Math.floor(i/3)*.9,.32,.08,C.white));
 g.label('Harvest',-4,0,-3.4);g.label(['Straight through','Animals','Fuel tank'][c.to],0,0,-3.4);g.label('Plates',4,0,-3.4);
 const note=g.label('',0,0,3.9);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.plates>4,'Twelve sacks of grain can go only one way each.',[
  a=>{sacks.forEach((o,i)=>{const to=[-.5+(i%3)*.5,c.to===0?.2+Math.floor(i/6)*.5:1.9,0];if(a)g.move(o,to,550,1);else o.position.set(...to)});return ['The grain stays food.','The grain is fed to animals.','The grain goes into fuel.'][c.to]},
  a=>{sacks.forEach(o=>o.visible=false);plates.slice(0,r.plates).forEach(o=>{o.m.color.set(C.gold);if(a)g.hop(o)});return c.to===1?'The animal uses much of the energy to live and move.':c.to===2?'It is burned, not eaten.':'Nothing is lost to an extra step here.'},
  ()=>{note.set(r.plates+' of 12 plates filled',r.plates>4?'green':'bad');return r.plates===12?'The most food reaches people this way.':r.plates?'Only part returns as meat or milk.':'No plate is filled.'},
 ],950);
}
function slope(g,c){
 const r=ground(c);
 const hill=g.group(-1.8,0,0);g.box(hill,5,.5,4,.1,g.mat(c.steep?C.wood:C.mint),0,.25,0);
 if(c.steep){hill.rotation.z=.32;hill.position.y=.9}
 const on=Array.from({length:8},(_,i)=>{const o=g.group(-1.8+(i%4-1.5)*1.1,(c.steep?.9+(i%4-1.5)*1.1*.34:0)+.5,-.9+Math.floor(i/4)*1.8);
  if(c.use===1){for(const x of [-.2,.2])g.box(o,.12,.8,.12,.03,g.mat(C.gold),x,.4,0)}
  else if(c.use===2&&i%2===0){g.box(o,.7,.45,.45,.2,g.mat(C.white),0,.35,0);g.box(o,.3,.3,.3,.1,g.mat(C.dark),.4,.55,0)}
  o.visible=false;return o});
 g.slab(4,0,2.4,3,C.mist,.1);
 const food=Array.from({length:4},(_,i)=>{const o=g.disc(3.5+(i%2),.15,-.5+Math.floor(i/2),.38,.3,C.green);o.visible=false;return o});
 g.label(c.steep?'Steep dry hill':'Flat field',-1.8,0,-3.8);g.label('Food',4,0,-3.8);
 const note=g.label('',0,0,4.2);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.food>0,'What a piece of land can give depends on what it is.',[
  a=>{on.forEach(o=>{o.visible=true;if(a)g.hop(o)});return ['The land is left alone.','It is ploughed and sown.','Animals graze the grass.'][c.use]},
  a=>{if(c.use===1&&c.steep){on.forEach(o=>o.visible=false);if(a)g.shake(hill)}food.slice(0,r.food).forEach(o=>{o.visible=true;if(a)g.hop(o)});return c.use===1&&c.steep?'Crops fail on the steep, dry slope.':r.food?'Food comes off the land.':'No food comes off it.'},
  ()=>{note.set(r.food>1?'Much food':r.food?'Some food':'No food',r.food?'green':'bad');return c.use===2?'Grazing turns grass into a modest amount of food.':r.food?'Crops on flat land feed the most people.':'This use gives nothing here.'},
 ],950);
}
export const miss={
 plates:(s,c)=>c.to===1?'Feeding animals returns only part of the grain’s energy, so this is neither the most nor none.':c.want==='most'?'Fuel puts no grain on a plate. Food eaten directly fills the most.':'Grain eaten by people fills every plate, the opposite of what was asked.',
 hill:(s,c)=>c.use===0?'Leaving the land alone gives no food, whatever the ground is like.':c.steep?'The slope cannot be ploughed well, so crops give no food there.':'Grazing gives less food than crops on a field that can be ploughed.',
};
