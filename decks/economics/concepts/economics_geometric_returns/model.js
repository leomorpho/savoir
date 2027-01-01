// The same average, two paths. Pure rules first, then the two fields of dollars.
import {Mesh,Shape,ShapeGeometry,Vector2,Vector3} from 'three';
import {C} from '../../../../cards/stage.js';
import {shown,steps} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const YEARS=4;
// swing: how far each year lands above or below the average, in percent. avg: the average yearly return. down: the bad year comes first.
export function sim({swing,avg=0,down=false}){
 const path=[100],steady=[100];
 for(let y=0;y<YEARS;y++){
  const up=(y%2===0)!==down;
  path.push(path[y]*(1+(avg+(up?swing:-swing))/100));
  steady.push(steady[y]*(1+avg/100));
 }
 return {path,steady,end:path[YEARS],flat:steady[YEARS]};
}
const swings=[[10,'10%'],[20,'20%'],[30,'30%'],[40,'40%']];
// The smallest offered average that still gets the money back.
const lowest=swing=>[0,2,4,6,8].find(avg=>sim({swing,avg}).end>=100);
export const tasks={
 lift:{
  make:r=>({task:'lift',swing:pick(r,[20,30,40]),avg:0,down:r()<.5,show:['avg']}),
  q:s=>'Money swings '+s.swing+'% above and below its average each year, for four years. Find the smallest offered average that gets back the starting $100.',
  solved:(s,c)=>c.avg===lowest(s.swing),
  answer:s=>({avg:lowest(s.swing)}),
  why:()=>'The swing drags the compound rate below the average. A wider swing needs a larger average to cover that gap.',
  real:'Two records with the same average can end far apart when one of them swings much more.'},
 keep:{
  make:r=>({task:'keep',swing:40,avg:0,down:r()<.5,keep:pick(r,[95,90,80]),show:['down','swing']}),
  q:s=>'The average return is zero. Find the widest swing that still keeps at least $'+s.keep+' of $100 after four years.',
  solved:(s,c)=>sim(c).end>=c.keep&&(c.swing===40||sim({...c,swing:c.swing+10}).end<c.keep),
  answer:s=>({swing:{95:10,90:20,80:30}[s.keep]}),
  why:()=>'Each wider swing widens the drag. Which year comes first changes nothing, because the growth factors give the same product.',
  real:'With no money moving in or out, the order of the same returns cannot change the final amount.'},
};
export const figures={
 drag:{swing:30,avg:0,down:false,show:['swing']},
};
export const button='Run four years';
export const settings=s=>shown([
 ['swing','Swing',swings],
 ['avg','Average',[[0,'0%'],[2,'2%'],[4,'4%'],[6,'6%'],[8,'8%']]],
 ['down','First year',[[false,'Gain'],[true,'Loss']]],
],s);
// A flat drawing that faces the camera: x goes right and y up, in board units from the middle.
function sheet(g){
 const root=g.group(0,.55,0);root.quaternion.copy(g.cam.quaternion);root.translateZ(8);root.updateMatrixWorld(true);
 const live=g.group(0,0,0,root),mats={};
 const poly=(points,colour,z=0)=>{
  const o=new Mesh(new ShapeGeometry(new Shape(points.map(p=>new Vector2(...p)))),mats[colour]||=g.mat(colour));
  o.position.z=z;live.add(o);
 };
 const dot=(x,y,r,colour,z)=>poly(Array.from({length:20},(_,i)=>[x+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]),colour,z);
 const line=(points,w,colour,z=0)=>points.slice(1).forEach(([x,y],i)=>{
  const [a,b]=points[i],l=Math.hypot(x-a,y-b)||1,dx=(b-y)/l*w/2,dy=(x-a)/l*w/2;
  poly([[a+dx,b+dy],[a-dx,b-dy],[x-dx,y-dy],[x+dx,y+dy]],colour,z);
  dot(a,b,w/2,colour,z);dot(x,y,w/2,colour,z);
 });
 const world=(x,y)=>new Vector3(x,y,0).applyMatrix4(root.matrixWorld).toArray();
 const text=(s,x,y,cls='')=>{const t=g.label(s,...world(x,y),cls);t.to=(a,b)=>t.at(...world(a,b));return t};
 const clear=()=>{live.children.forEach(o=>o.geometry.dispose());live.clear()};
 return {poly,dot,line,text,clear};
}
// One square is one dollar, ten in a row. A percentage takes its share of the squares that are there now.
const SIZE=.42;
function field(d,x,before,now,q,colour){
 const was=Math.round(before),is=Math.round(now),kept=Math.min(was,is),change=Math.abs(is-was);
 for(let i=0;i<Math.max(was,is);i++){
  const cx=x+(i%10-4.5)*SIZE,cy=-3.55+(Math.floor(i/10)+.5)*SIZE;
  let h=.165,fill=colour;
  if(i>=kept){
   const when=(i-kept)/change*.5;
   if(is>was){const grow=Math.max(0,Math.min(1,(q-when)*2.4));if(!grow)continue;h*=grow;fill=C.green}
   else{fill=C.red;h*=1-Math.min(1,q/(.6+when*.6));if(h<.002)continue}
  }
  d.poly([[cx-h,cy-h],[cx+h,cy-h],[cx+h,cy+h],[cx-h,cy+h]],fill);
 }
}
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],d=sheet(g);
 const ok=task?task.solved(c,c):r.end>=r.flat-.5;
 const captions=r.path.slice(1).map((v,i)=>{
  const move=Math.round((v/r.path[i]-1)*100);
  return 'Year '+(i+1)+': '+(move<0?'down ':'up ')+Math.abs(move)+'%, applied to '+(i?money(r.path[i])+', not to $100.':'the $100 start.');
 });
 d.text('Steady average',-2.75,4.75);d.text('Swinging',2.75,4.75);
 const sums=[-2.75,2.75].map(x=>d.text('',x,3.8,'num'));
 const moves=[-2.75,2.75].map(x=>d.text('',x,-4.35,'none'));
 const sides=[[r.steady,C.mute,-2.75],[r.path,C.blue,2.75]];
 const draw=(n,q)=>{
  d.clear();
  sides.forEach(([values,colour,x],k)=>{
   const before=values[Math.max(0,n-1)],now=values[n],diff=Math.round(now)-Math.round(before);
   field(d,x,before,now,q,colour);
   sums[k].set(money(q<.5?before:now),'num');
   moves[k].set(!n?'':diff?(diff>0?'+':'\u2212')+'$'+Math.abs(diff)+' this year':'no change',n?'':'none');
  });
  // the $100 start
  const y=-3.55+10*SIZE;
  for(const x of [-2.75,2.75])d.line([[x-2.1,y],[x+2.1,y]],.07,C.dark,.05);
 };
 d.text('$100',0,-3.55+10*SIZE);
 draw(0,1);
 const events=captions.map((text,i)=>a=>{
  if(a)g.tween(900,q=>draw(i+1,q));else draw(i+1,1);
  return text;
 });
 events.push(()=>'Swinging ends at '+money(r.end)+', steady at '+money(r.flat)+'. The same average did not give the same money.');
 return steps(r,ok,'Both average <b>'+c.avg+'%</b> a year. One square is $1. Guess which side ends higher.',events,1200);
}
