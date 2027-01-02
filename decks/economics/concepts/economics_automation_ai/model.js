// Ten packers followed one by one, and a firm that needs fewer beginners. Pure rules, then the people.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// how: what happened to ten packers five years later. The town total recovers either way.
export const fate=how=>({moved:how==='most'?8:2,stuck:how==='most'?2:8,total:10});
// speed: forms one new clerk handles with the tool, compared with before. demand: how many times as many forms customers want.
export function sim({speed=2,demand=1}){return {need:Math.round(6*demand/speed),before:6}}
export const tasks={
 follow:{
  make:r=>({task:'follow',how:pick(r,['most','few']),measure:'total',verdict:'yes',show:['measure','verdict']}),
  q:()=>'A packing machine took ten packers’ jobs. Five years on, choose what to look at, then say whether most of those packers got comparable work.',
  solved:(s,c)=>c.measure==='people'&&c.verdict===(c.how==='most'?'yes':'no'),
  answer:s=>({measure:'people',verdict:s.how==='most'?'yes':'no'}),
  why:s=>'Only following the same people answers this. Here '+fate(s.how).moved+' of 10 found such work, while the town total was the same.',
  real:'Keeping a job can still mean lower pay, so earnings matter as well as headcount.'},
 hiring:{
  make:r=>({task:'hiring',speed:pick(r,[2,3]),demand:1,show:['demand']}),
  q:s=>'With an AI tool a new clerk handles '+s.speed+' times as many forms. The firm used to hire 6 beginners. How much must demand for forms grow to keep hiring 6?',
  solved:(s,c)=>sim(c).need===6,
  answer:s=>({demand:s.speed}),
  why:s=>'Each clerk does '+s.speed+' times the work, so demand must also grow '+s.speed+' times. Less than that means fewer beginners.',
  real:'Early evidence on AI and hiring is descriptive and unsettled.'},
};
export const figures={
 packers:{how:'few',measure:'total',show:['measure']},
 door:{speed:2,demand:1,show:['demand']},
};
export const button='Bring in the machine';
export const settings=s=>shown([
 ['measure','Look at',[['total','Town job total'],['output','Boxes packed'],['people','The same packers']]],
 ['verdict','Most recovered',[['yes','Yes'],['no','No']]],
 ['demand','Forms wanted',[[1,'As before'],[2,'2× as many'],[3,'3× as many']]],
],s);
function office(g,c){
 const r=sim(c),{speed,demand}=c;
 g.slab(0,-1.3,9.6,3,C.mist,.1);g.label('Clerks’ office',0,0,-3.7);
 g.box(g.group(3.9,0,2.2),.3,1.7,1,.05,g.mat(C.wood),0,.85,0);g.label('Way in',3.9,0,3.6);
 const young=Array.from({length:6},(_,i)=>g.person(-4+i*1.1,2.6,C.cyan));
 const forms=n=>Array.from({length:n},(_,i)=>g.box(g.group(-4.2+(i%9)*1.05,.1,-2.1+Math.floor(i/9)*.8),.65,.14,.55,.03,g.mat(C.white),0,.07,0).parent);
 forms(6);
 const tag=g.label('6 beginners wanted',-1.2,0,4.4,'num');
 const events=[
  a=>{badge(g,'spark',0,1.7,-1.4,'blue');return 'The tool arrives. One new clerk now handles '+speed+' times as many forms.'},
  a=>{const all=forms(6*demand);if(a)all.forEach(f=>g.hop(f));return demand===1?'Customers want the same number of forms as before.':'Customers now want '+demand+' times as many forms.'},
  a=>{young.slice(0,r.need).forEach((p,i)=>place(g,p,-3.8+i*1.4,0,-.7,a));tag.set(r.need+' beginners wanted','num'+(r.need<6?' bad':''));return 'The firm needs '+r.need+' beginners. '+(r.need<6?6-r.need+' never get in.':'All six get in.')},
 ];
 events.push(()=>r.need<6?'Nobody was dismissed, yet a route into the trade narrowed.':'Demand grew enough to keep the route open.');
 return steps(r,r.need===6,'Six beginners wait at the door, each a clerk the firm used to hire.',events,900);
}
export function timeline(g,c){
 if('speed' in c)return office(g,c);
 const f=fate(c.how),task=tasks[c.task];
 g.slab(-2.4,-.6,4.6,4.4,C.mist,.1);g.slab(2.6,-.6,4.4,4.4,C.pale,.1);
 g.label('Packing bench',-2.4,0,-3.6);g.label('Comparable work',2.6,0,-3.6);
 const at=i=>[-4.1+(i%4)*1.15,0,-2+Math.floor(i/4)*1.45];
 const packers=Array.from({length:10},(_,i)=>g.person(at(i)[0],at(i)[2],C.purple));
 const total=g.label('Town jobs 10',0,0,3.9,'num');
 const events=[
  a=>{const box=g.group(-.2,0,1.9);g.box(box,1.1,1,.9,.1,g.mat(C.steel),0,.5,0);if(a)g.hop(box);packers.forEach((p,i)=>p.position.y=0);total.set('Town jobs 0 of the old 10','num bad');packers.forEach(p=>p.m.color.set(C.grey));return 'Year 0: a machine packs the boxes. All ten packing jobs end.'},
  a=>{packers.slice(0,f.moved).forEach((p,i)=>{p.m.color.set(C.purple);place(g,p,1.1+(i%4)*1.1,0,-2+Math.floor(i/4)*1.45,a)});return 'Some packers find comparable work.'},
  a=>{const others=Array.from({length:10-f.moved},(_,i)=>{const n=f.moved+i;return g.person(1.1+(n%4)*1.1,-2+Math.floor(n/4)*1.45,C.cyan)});if(a)others.forEach(o=>g.hop(o));total.set('Town jobs 10','num');return 'Year 5: newcomers to town fill the other new jobs. The total is 10 again.'},
  ()=>{
   if(c.measure==='people'){packers.slice(f.moved).forEach(p=>p.m.color.set(C.red));return 'Following the packers: '+f.moved+' found comparable work, '+f.stuck+' did not.'}
   packers.forEach(p=>p.m.color.set(C.cyan));
   return c.measure==='total'?'The total shows 10 jobs. It cannot say who holds them.':'More boxes get packed. That says nothing about the ten people.';
  },
 ];
 events.push(()=>task?'You answer '+(c.verdict==='yes'?'yes':'no')+', looking at '+({total:'the town total',output:'boxes packed',people:'the same packers'})[c.measure]+'.':c.measure==='people'?'A recovered total can hide people who never moved.':'This measure looks fine and hides what happened to each packer.');
 const ok=task?task.solved(c,c):c.measure==='people';
 return steps(f,ok,'Ten purple packers. Watch where each one goes, and what the total says.',events,1000);
}
export const miss={
 follow:(s,c)=>tasks.follow.solved(s,c)?'':c.measure==='total'?'The town total recovered, but newcomers can hold the new jobs. It says nothing about the ten packers.':c.measure==='output'?'Boxes packed measures what the machine produces, not what happened to the people it replaced.':'You followed the right people but read them wrongly: '+fate(c.how).moved+' of the ten found comparable work.',
 hiring:(s,c)=>{const n=sim(c).need;return n===6?'':n<6?'Demand grew less than output per clerk, so only '+n+' beginners are needed and '+(6-n)+' never get in.':'Demand grew more than needed here: the firm would want '+n+' beginners, more than the 6 it hired before.'},
};
