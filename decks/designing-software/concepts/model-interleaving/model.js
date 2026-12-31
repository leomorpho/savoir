// The picture is the tree of orders a checker explores. Ring bead: read. Block: save. A coin at a branch end: an addition that survived.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';
const other=w=>w==='A'?'B':'A';
export function writes({mode,first}){
 const last=other(first),before=['old'],one=[...before,first];
 const secondRead=mode==='split'?before:one;
 const end=[...secondRead,last];
 return {before,one,secondRead,end,last,lost:end.includes(first)?null:first};
}
// every order of the two reads (r) and saves (s) that the model allows
const ORDERS=['Ar As Br Bs','Ar Br As Bs','Ar Br Bs As','Br Ar As Bs','Br Ar Bs As','Br Bs Ar As'].map(o=>o.split(' '));
const whole=o=>o[0][0]===o[1][0];
export function paths(mode){
 return ORDERS.filter(o=>mode==='split'||whole(o)).map(o=>({order:o,lost:whole(o)?null:o.find(e=>e[1]==='s')[0]}));
}
const pick=r=>r()<.5?'A':'B';
export const tasks={
 fix:{
  make(r){const locked=r()<.5;return {task:'fix',locked,first:pick(r),mode:locked?'split':'atomic',show:['mode']}},
  q:s=>(s.locked?'Both workers hold the same lock from read through save.':'Each worker reads and later saves without a lock.')+' Match the model to the code. Include a race only if possible.',
  solved:(s,c)=>s.locked===(c.mode==='atomic'),
  answer:s=>({mode:s.locked?'atomic':'split'}),
  why:s=>s.locked?'The lock keeps the other worker out until the save. <kbd>One action</kbd> preserves that rule.'
   :'<kbd>Split</kbd> lets both workers read before either saves. The code allows this, so the model must too.',
  real:'An impossible race wastes time. An impossible guarantee hides bugs.'},
 break:{
  make:r=>({task:'break',want:pick(r),mode:'atomic',first:pick(r),show:['mode','first']}),
  q:s=>'Two workers each add one. Find a schedule that loses '+s.want+'’s addition and keeps '+other(s.want)+'’s.',
  solved:(s,c)=>writes(c).lost===s.want,
  answer:s=>({mode:'split',first:s.want}),
  why:s=>'<kbd>Split</kbd> allows both reads of the old value. <kbd>'+s.want+'</kbd> saves first, then '+other(s.want)+' writes over that result.',
  real:'A short failing schedule gives you an order of events to reproduce in a test.'},
};
export const figures={counter:{mode:'split',first:'A',show:['mode']}};
export const button='Try both updates';
export const settings=s=>shown([
 choices('mode','Read and save',{atomic:'One action',split:'Split'}),
 choices('first','Saves first',{A:'A',B:'B'}),
],s);
export function timeline(g,c){
 const r=writes(c),split=c.mode==='split',all=paths(c.mode);
 const colour={A:C.purple,B:C.cyan};
 const Z=[-5,-3,-.9,1.2,3.2],END=[-3.75,-2.25,-.75,.75,2.25,3.75];
 // a shared beginning is one node, so it sits in the middle of the orders that start with it
 const spot=(o,n)=>{const at=ORDERS.map((p,i)=>p.slice(0,n).join()===o.slice(0,n).join()?END[i]:null).filter(x=>x!==null);
  return [n?at.reduce((a,b)=>a+b)/at.length:0,Z[n]]};
 function bead(e,x,z){
  const col=colour[e[0]];
  if(e[1]==='s')return [{o:brick(g,x,.3,z,.8,.6,.8,col),y:.3}];
  return [{o:g.disc(x,0,z,.48,.24,col),y:0},{o:g.disc(x,.24,z,.24,.08,C.white),y:.24}];
 }
 const lines={};
 function grow(n,a){
  for(const {order:o} of all){
   const key=o.slice(0,n).join();if(lines[key])continue;
   const [px,pz]=spot(o,n-1),[x,z]=spot(o,n),e=o[n-1];
   // a save welded to its read leaves no place for another branch
   const welded=!split&&e[1]==='s';
   lines[key]=g.link([px,pz],[x,z],welded?C.gold:C.grey,welded?.55:.16);
   bead(e,px,pz).forEach(p=>place(g,p.o,x,p.y,z,a));
  }
 }
 g.ball(0,.3,Z[0],C.grey,.3);
 bead('Ar',-3.3,-6.7);g.label('Read',-2,0,-6.7);
 bead('As',1.4,-6.7);g.label('Save',2.7,0,-6.7);
 g.label('A',-3.6,0,Z[1]);g.label('B',3.6,0,Z[1]);
 const ok=c.task?tasks[c.task].solved(c,c):!r.lost;
 return steps(r,ok,'The checker tries every order the model allows. A is purple, B is cyan.',[
  a=>{grow(1,a);return 'Either worker can read first.'},
  a=>{grow(2,a);return split?'A fork: after one read, that worker saves, or the other one reads in the gap.'
   :'Read and save are welded together. The other worker cannot start between them.'},
  a=>{grow(3,a);grow(4,a);
   for(const {order:o,lost} of all){
    const x=spot(o,4)[0];
    ['A','B'].forEach((w,i)=>{const z=4.8+i*1.2;if(lost===w)cross(g,x,.3,z,.9);else g.disc(x,0,z,.5,.22,colour[w])});
   }
   return split?'Each branch ends with the additions that survived. A cross is a lost one.':'Only two orders exist, and both keep both additions.'},
  a=>{
   const o=all.find(p=>p.order[0][0]===c.first&&(!split||p.lost===c.first)).order;
   for(let n=1;n<=4;n++){
    const line=lines[o.slice(0,n).join()];
    line.m.color.set(r.lost?C.red:C.green);line.scale.z=!split&&n%2===0?1:2.6;
    if(a)g.hop(line);
   }
   return r.lost?'The checker reports this path: both read, '+c.first+' saves first, and '+c.first+'’s addition is lost.'
    :'No path loses an addition, because the model leaves no gap to fork from.';
  },
 ],1500);
}
export const miss={
 fix:s=>s.locked?'The model lets both workers read the old count. In this code the shared lock prevents that schedule.'
  :'The model forces the first save before the second read. The code allows both reads first, so the model hides a race.',
 break:(s,c)=>c.mode==='atomic'?'The second worker has to read the first result, so both additions survive.'
  :c.first+' saves first. That is the addition overwritten, while '+s.want+' saves last and keeps its own addition.',
};
