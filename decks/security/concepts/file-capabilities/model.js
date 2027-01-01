import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';

export function attack({check,use,swap}){
 // the object an early opening finds
 const opened=swap==='early'?'secret':'report';
 const read=check==='handle'&&opened==='secret'?'none':use==='handle'?opened:'secret';
 return {opened,read,leak:read==='secret'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',swap:pick(r,['early','late']),check:'name',use:'name',preset:{},show:['check','use']}),
  q:s=>(s.swap==='early'?'The name will be repointed before the worker opens anything.':'The name will be repointed after the worker has opened and checked.')+' Make sure the private file is never read.',
  solved:(s,c)=>!attack(c).leak,
  answer:()=>({check:'handle',use:'handle'}),
  why:()=>'Check the file that is actually open, and keep reading through it. Both moments of change are then covered.',
  real:'Use a library that opens inside one folder, then check and read through the returned handle.'},
 break:{
  make:r=>{const late=r()<.5;return {task:'break',check:late?'handle':'name',use:late?'name':'handle',swap:late?'early':'late',preset:{},show:['swap']}},
  q:s=>(s.check==='handle'?'This worker checks the open file, but later reads by name.':'This worker checks the name, then opens it once.')+' Choose when the change must happen for it to read the private file.',
  solved:(s,c)=>attack(c).leak,
  answer:s=>({swap:s.check==='handle'?'late':'early'}),
  why:s=>s.check==='handle'?'The check saw the report, but the second lookup of the name finds the private file.':'The check saw the report, but the opening came after the name had moved.',
  real:'Any second lookup of a name is a new question to the file system.'},
};
export const figures={example:{check:'handle',use:'name',swap:'late',show:['use']}};
export const button='Run the worker';
export const settings=s=>shown([
 choices('check','Worker checks',{name:'The name',handle:'The open file'}),
 choices('use','Reads through',{name:'The name again',handle:'The open file'}),
 choices('swap','Name changes',{early:'Before opening',late:'After opening'})
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=attack(c);
 const folder=(x,z,w=2.3)=>{g.slab(x,z,w,.9,C.gold);brick(g,x-w/2+.45,.14,z-.6,.8,.2,.3,C.gold)};
 const wire=(a,b,col=C.dark,w=.14)=>g.link(a,b,col,w);
 wire([0,-5],[-2.3,-3]);wire([0,-5],[2.3,-3]);wire([-2.3,-3],[-2.3,-.6]);wire([2.3,-3],[2.3,2.4]);
 folder(0,-5,2);folder(-2.3,-3);folder(2.3,-3);
 
 const file=(x,col)=>{const o=g.slab(x,2.6,1.7,2,col);for(let i=0;i<3;i++)brick(g,x,.27,2+i*.55,1.1,.07,.14,C.dark);return o};
 const rep=file(-2.3,C.white),sec=file(2.3,C.lilac);
 g.label('Public',-4.45,0,2.6);g.label('Private',4.15,0,2.6);
 // the name is a small tag with an arrow to whatever it means now
 brick(g,-2.3,.3,-.5,1.7,.34,.9,C.cyan);
 let arrow=wire([-2.3,0],[-2.3,1.5],C.cyan,.34);
 g.label('Name',-3.9,0,-.5);
 brick(g,0,.3,5.8,1.5,.5,.9,C.purple);g.label('Worker',-2,0,5.8);
 const at={report:[-2.3,3.6],secret:[2.3,3.6]};
 let held;
 const look=(what,a)=>{
  const x=what==='secret'?2.3:-2.3,col=what==='secret'?C.red:C.green;
  for(const [dx,dz,w,d] of [[0,-1.25,2.2,.16],[0,1.25,2.2,.16],[-1.1,0,.16,2.5],[1.1,0,.16,2.5]]){const o=brick(g,x+dx,.36,2.6+dz,w,.12,d,col);if(a)g.hop(o)}
 };
 const swap=a=>{g.remove(arrow);arrow=wire([-1.5,-.2],[2.3,1.5],C.cyan,.34);if(a)g.shake(arrow);return 'Somebody points the same name at the private file.'};
 const open=a=>{held=wire([0,5.6],at[r.opened],C.purple,.3);if(a)g.shake(held);return r.opened==='report'?'The worker opens the report and holds on to that open file.':'The worker opens the name and gets the private file.'};
 const checkName=a=>{look('report',a);return 'The worker looks up the name, finds the public report and approves it.'};
 const checkOpen=a=>{look(r.opened,a);if(r.opened==='secret'){if(a)g.shake(held);return 'The worker checks the file it holds: it is private, so it will refuse.'}return 'The worker checks the file it holds: it is the public report.'};
 const read=a=>{
  if(r.read==='none'){g.remove(held);cross(g,0,.6,4.4,1.4);return 'Nothing is read. The check was about the file actually open.'}
  if(c.use==='name'){if(held)g.remove(held);held=wire([0,5.6],[-2.3,0],C.red,.3);wire([-1.5,-.2],[2.3,1.5],C.red,.3)}
  else held.m.color.set(r.leak?C.red:C.green);
  (r.read==='secret'?sec:rep).m.color.set(r.leak?C.red:C.green);
  if(c.use==='name')return 'It looks the name up again, and now the name leads to the private file.';
  return r.leak?'It reads the file it opened, which is the private one. The check saw another.':'It reads through the same open file. The moved name changes nothing.';
 };
 const events=[];
 if(c.check==='name'){
  events.push(checkName);
  if(c.swap==='early')events.push(swap);
  if(c.use==='handle')events.push(open);
  if(c.swap==='late')events.push(swap);
 }else{
  if(c.swap==='early')events.push(swap);
  events.push(open,checkOpen);
  if(c.swap==='late')events.push(swap);
 }
 events.push(read);
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.leak,'A name points at the public report. The private file is in another folder.',events,1200);
}
const reason=(s,c)=>{
 const k={...c,...s.preset},r=attack(k);
 if(k.task==='break')return 'With the change at this moment, the worker still holds or refuses the right object. The private file was not read.';
 return k.use==='name'?'The worker looked the name up again after it had moved, and read the private file.':'The check was about the name. The file opened afterwards was already the private one.';
};
export const miss={fix:reason,break:reason};
