// Streets beside a river, and a truck that visits only some of them. Then what floats far out at sea.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const STREETS=6;
export function city({streets=2,bins='no'}){return {washed:STREETS-streets,collected:streets}}
export function sea({source='gear',fix='land'}){
 const solved=source==='gear'?fix==='gear':fix==='land';
 return {solved};
}
export const tasks={
 river:{
  make:r=>({task:'river',streets:pick(r,[2,4]),bins:pick(r,['no','yes']),show:['streets','bins']}),
  q:()=>'Every street throws out the same plastic. Keep it from washing into the river.',
  solved:(s,c)=>city(c).washed===0,
  answer:()=>({streets:6}),
  why:()=>'Waste left in the street washes away. Collection decides where it goes first, and a sorting bin nobody empties changes nothing.',
  real:'Collected waste is mostly buried or burned; little is recycled.'},
 patch:{
  make:r=>({task:'patch',source:pick(r,['gear','land']),fix:'bins',show:['fix']}),
  q:s=>s.source==='gear'?'In one stretch of sea, the floating plastic is mostly lost fishing gear. Choose the fix that reaches it.':'Downstream of a city, the floating plastic is mostly street litter that was never collected. Choose the fix that reaches it.',
  solved:(s,c)=>sea(c).solved,
  answer:s=>({fix:s.source==='gear'?'gear':'land'}),
  why:s=>s.source==='gear'?'Gear is lost at sea, so household collection never touches it.':'Litter from streets is stopped by collecting it before rain reaches it.',
  real:'The Pacific patch is a thin scatter that includes much fishing gear.'},
};
export const miss={
 river:(s,c)=>city(c).washed+' streets still get no truck, so their litter washes into the river, whatever is printed on the bins.',
 patch:(s,c)=>c.fix==='bins'?'Sorting bins do not collect anything by themselves, and they do not reach what is already leaking.'
  :c.fix==='land'?'Better collection on land cannot remove gear that was lost at sea.':'Rules for fishing gear do not pick up litter from city streets.',
};
export const figures={streets:{streets:2,bins:'no',show:['streets']}};
export const button='Let it rain';
export const settings=s=>shown([
 ['streets','Streets with a truck',[[0,'0'],[2,'2'],[4,'4'],[6,'6']]],
 choices('bins','Sorting bins',{no:'None',yes:'Handed out'}),
 choices('fix','Fix',{bins:'More bins',land:'Trucks ashore',gear:'Gear rules'}),
],s);
const bottle=(g,x,z,col)=>g.disc(x,.1,z,.2,.3,col);
function streets(g,c){
 const r=city(c),X=i=>-4.2+i*1.55;
 for(let i=0;i<STREETS;i++){g.slab(X(i),-1,1.2,3.4,i<c.streets?C.pale:C.floor,.06);g.box(g.group(X(i),.06,-2.3),.8,.7,.7,.05,g.mat(C.wood),0,.35,0)}
 g.link([-5,2.3],[5,2.3],C.sky,1.2);
 g.label('River',-4.2,0,3.6);g.label('Blue streets: truck calls',0,0,-4);
 const litter=Array.from({length:STREETS},(_,i)=>bottle(g,X(i),-.6,C.purple));
 if(c.bins==='yes')for(let i=0;i<STREETS;i++)g.box(g.group(X(i)+.4,.06,.2),.3,.45,.3,.04,g.mat(C.green),0,.22,0);
 const truck=g.group(-5,.08,.7);g.box(truck,.9,.5,.6,.08,g.mat(C.gold),0,.4,0);
 const tag=g.label('',1,0,3.8,'num none');
 const events=[
  a=>{if(c.streets){const x=X(c.streets-1)+.3;if(a)g.move(truck,[x,.08,.7],900);else truck.position.x=x;litter.slice(0,c.streets).forEach(o=>o.visible=false)}
   return c.streets?'The truck collects from '+c.streets+' streets.':'No truck calls at any street.'},
  a=>{litter.slice(c.streets).forEach((o,i)=>place(g,o,X(c.streets+i)+.4,.14,2.3,a));return r.washed?'Rain carries the rest into the river.':'Rain finds nothing left to carry.'},
  ()=>{tag.set(r.washed+' in river','num');return r.washed?'Uncollected plastic leaks downstream'+(c.bins==='yes'?', bins or no bins.':'.'):'All of it was collected before the rain.'},
 ];
 return steps(r,c.task?tasks.river.solved(c,c):!r.washed,'Six streets drop the same bottle. Watch where each one goes.',events,1100);
}
function ocean(g,c){
 const r=sea(c),gear=c.source==='gear';
 g.slab(1,0,7,4.5,C.pale,.06);g.slab(-4,0,2.2,4.5,C.mint,.16);
 g.label('Land',-4,0,3);g.label('Sea',2,0,3);
 const bits=[[.2,-1],[1.4,.8],[2.5,-.6],[3.4,.9],[.8,.1],[2,-1.4]].map(([x,z])=>gear?g.link([x-.35,z],[x+.35,z+.25],C.night,.14):bottle(g,x,z,C.purple));
 if(gear){g.box(g.group(3.6,.1,-1.7),1.2,.45,.6,.2,g.mat(C.brown),0,.22,0);g.label('Boat',3.6,0,-2.9)}
 const tag=g.label('',0,0,5.4,'num none');
 const events=[
  ()=>gear?'Dark lines are nets and lines lost from boats.':'Bottles are washing out from city streets.',
  a=>{if(c.fix==='bins')for(let i=0;i<3;i++)g.box(g.group(-4,.2,-1.2+i*1.1),.5,.6,.5,.05,g.mat(C.green),0,.3,0);
   else if(c.fix==='land')g.box(g.group(-4,.2,0),1.3,.7,.8,.1,g.mat(C.gold),0,.35,0);
   else g.disc(3.6,.6,-1.7,.28,.5,C.blue);
   return c.fix==='bins'?'More sorting bins are handed out.':c.fix==='land'?'Trucks collect on land before the rain.':'Rules make fishing boats keep hold of their gear.'},
  a=>{if(r.solved)bits.forEach(o=>o.visible=false);else if(a)bits.forEach(o=>g.shake(o));tag.set(r.solved?'Source stopped':'Still leaking','num');return r.solved?'The fix reaches the source, so the leak stops.':'The plastic comes from somewhere the fix never touches.'},
 ];
 return steps(r,c.task?tasks.patch.solved(c,c):r.solved,'Find where the floating plastic comes from.',events,1100);
}
export const timeline=(g,c)=>c.task==='patch'?ocean(g,c):streets(g,c);
