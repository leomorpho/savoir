// One nearest neighbour. Petal width is useful; the sticker number is random noise.
// The board is drawn to the model's own distance, with equal units in both directions.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {samples} from './data.js';
export const species=row=>row<100?'versicolor':'virginica';
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const spread=a=>Math.sqrt(mean(a.map(v=>(v-mean(a))**2)));
export function run({sample=0,column}){
 const {train,query}=samples[sample];
 const w=train.map(p=>p[1]),t=train.map(p=>p[2]),mw=mean(w),mt=mean(t),sw=spread(w),st=spread(t);
 // What the model measures: width in spreads, the raw numbers, or both columns in spreads.
 const where={
  off:p=>[(p[1]-mw)/sw,0],
  raw:p=>[p[1]-mw,p[2]-mt],
  scaled:p=>[(p[1]-mw)/sw,(p[2]-mt)/st],
 }[column];
 const q=where(query),dist=p=>Math.hypot(where(p)[0]-q[0],where(p)[1]-q[1]);
 const near=train.reduce((a,b)=>dist(b)<dist(a)?b:a);
 return {train,query,where,dist,near,guess:species(near[0]),truth:species(query[0]),start:p=>[(p[1]-mw)/sw,0]};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',sample:r()<.5?0:1,column:'raw',show:['column']}),
  q:()=> 'Each flower carries a random sticker number. Choose how to use it so the new flower gets its true species.',
  solved:(s,c)=>run(c).guess===run(c).truth,
  answer:()=>({column:'off'}),
  why:()=>'The sticker says nothing about species. <kbd>Left out</kbd>, it cannot move the right flower further away.',
  real:'Scaling solves a units problem. It does not turn a useless column into a useful one.'},
 break:{
  make:r=>({task:'break',sample:r()<.5?0:1,column:'off',show:['column']}),
  q:()=> 'Let the sticker number, which means nothing, pick the nearest flower almost by itself.',
  solved:(s,c)=>c.column==='raw',
  answer:()=>({column:'raw'}),
  why:()=>'<kbd>As written</kbd>, sticker numbers are far larger than widths, so they make up nearly all of each distance.',
  real:'Changing the unit of one column can change which examples count as nearest.'},
};
export const figures={demo:{sample:0,column:'raw',show:['column']}};
export const button='Find the nearest';
export const settings=s=>shown([choices('column','Sticker number',{off:'Left out',raw:'As written',scaled:'Scaled'})],s);
export function timeline(g,c){
 const r=run(c),colour=row=>row<100?C.purple:C.cyan;
 const unit={off:2.5,raw:.095,scaled:2}[c.column],up=-1.6,at=([x,y])=>[x*unit,up-y*unit];
 const first=p=>{const [x,y]=r.start(p);return [x*2.5,up-y*2.5]};
 const balls=r.train.map(p=>{const [x,z]=first(p);return g.ball(x,.3,z,colour(p[0]),.14)});
 const [qx,qz]=first(r.query),query=g.ball(qx,.3,qz,C.gold,.19);
 g.label('petal width →',-3.1,0,5.3);
 for(const [x,col,text] of [[-4,C.gold,'new'],[-2.1,C.purple,'versicolor'],[1.4,C.cyan,'virginica']]){
  g.ball(x,.2,6.6,col,.18);g.label(text,x+(text==='new'?.85:1.45),0,6.6)}
 const [ex,ez]=at(r.where(r.query));
 return steps(r,c.task?tasks[c.task].solved(c,c):r.guess===r.truth,
  'Eight known flowers in a row by petal width. Which species is the gold one? Watch its nearest.',[
  a=>{
   r.train.forEach((p,i)=>{const [x,z]=at(r.where(p));place(g,balls[i],x,.3,z,a)});place(g,query,ex,.3,ez,a);
   if(c.column==='off')return 'The sticker number is left out, so only petal width sets how far apart flowers are.';
   g.label('↑ sticker number',-2.9,0,-6.1);
   return c.column==='raw'?'The sticker joins as written. Its big numbers dwarf the widths, which shrink to a sliver.':'The sticker joins, scaled to spread as much as width. Flowers move far apart up and down.'},
  a=>{
   const rad=r.dist(r.near)*unit,ring=g.group(ex,.1,ez),m=g.mat(C.gold);
   for(let i=0;i<40;i++){const t=i/40*Math.PI*2;g.box(ring,rad*.17,.06,.08,.02,m,Math.cos(t)*rad,0,Math.sin(t)*rad).rotation.y=-t-Math.PI/2}
   const [nx,nz]=at(r.where(r.near));g.link([ex,ez],[nx,nz],C.gold,.1);
   g.label('nearest',c.column==='off'?nx:nx+1.3,0,c.column==='off'?nz-1.9:nz,'pill');
   if(a){ring.scale.set(.05,1,.05);g.tween(600,q=>ring.scale.set(q||.05,1,q||.05))}
   return 'The circle reaches the nearest flower, a '+r.guess+'. That becomes the guess.'},
  a=>{
   if(a)g.tint(query.m,colour(r.query[0]));else query.m.color.set(colour(r.query[0]));
   if(r.guess===r.truth)return 'It was a '+r.truth+'. Petal width alone put the right kind of flower nearest.';
   return c.column==='raw'?'It was a '+r.truth+'. A meaningless number chose the neighbour, so the guess is wrong.':'It was a '+r.truth+'. Scaling gave a useless column an equal say, and the guess is wrong.'},
 ],1350);
}
export const miss={
 fix:(s,c)=>c.column==='raw'?'As written, the large sticker numbers make up nearly all of each distance, so the guess follows the sticker.':'Scaled, the noise gets as much say as petal width, and that still brings the wrong flower closest.',
 break:(s,c)=>c.column==='off'?'Left out, the sticker cannot pick anything. Petal width alone decides.':'Scaled, width and sticker count about equally, so the sticker does not decide almost by itself.',
};
