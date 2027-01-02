// One kitchen with four ways of looking at it, then one cheap pot and two bodies.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// trouble: 0 worry and skipped meals, 1 weeks of little food, 2 years of poor food.
// check: 0 national supply model, 1 questions, 2 child's weight, 3 child's height.
export function look({trouble,check}){return {sees:check===trouble+1,right:trouble+1}}
export function pot({enough,rich}){return {child:enough&&rich,stunted:!rich||!enough,obesity:enough&&!rich,hungry:!enough}}
const TROUBLE=['A mother sometimes skips meals and worries about buying food.','A child eats too little for a few weeks.','A child’s food is poor for years.'];
export const tasks={
 notice:{
  make(r){const trouble=pick(r,[0,1,2]);return {task:'notice',trouble,check:0,show:['check']}},
  q:s=>TROUBLE[s.trouble]+' Which check is built to notice it?',
  solved:(s,c)=>look(c).sees,
  answer:s=>({check:s.trouble+1}),
  why:s=>['Questions about worry and skipped meals reach what a national estimate cannot.','Weight can fall and recover within weeks.','Height builds over years, so it records long shortfalls.'][s.trouble],
  real:'No single figure shows every kind of food trouble.'},
 pot:{
  make(r){const want=pick(r,['both','well']);return {task:'pot',want,enough:want==='both'?false:true,rich:want==='both',show:['enough','rich']}},
  q:s=>s.want==='both'?'One household pot: leave a child stunted while a parent has obesity.':'One household pot: give enough energy and what a child needs to grow.',
  solved:(s,c)=>c.want==='both'?c.enough&&!c.rich:c.enough&&c.rich,
  answer:s=>({enough:true,rich:s.want==='well'}),
  why:s=>s.want==='both'?'Plenty of cheap energy with little protein, vitamins or minerals can do both.':'Growth needs protein, vitamins and minerals as well as energy.',
  real:'Looking only at calories would miss what the child needs.'},
};
export const figures={
 checks:{trouble:0,check:0,show:['check']},
 pot:{enough:true,rich:false,show:['rich']},
};
export const button='Take the measure';
export const settings=s=>shown([
 options('check','Check used',['Supply','Questions','Weight','Height']),
 toggle('enough','Calories','Too few','Plenty'),
 toggle('rich','Nutrients','Lacking','Enough'),
],s);
export function timeline(g,c){return c.check!=null?kitchen(g,c):meal(g,c)}
function kitchen(g,c){
 const r=look(c);
 g.slab(0,-.8,10.4,3.2,C.floor,.1);
 // silo, questionnaire, scale, height mark
 const silo=g.disc(-3.9,.1,-.8,.9,1.6,C.steel);
 const sheet=page(g,-1.3,.8,-.8,C.white,{w:1.2,h:1.4});
 const scale=g.group(1.3,.1,-.8);g.box(scale,1.3,.35,1.1,.08,g.mat(C.blue),0,.18,0);
 const mark=g.group(3.9,.1,-.8);g.box(mark,.25,2,.25,.04,g.mat(C.wood),0,1,0);for(let i=1;i<5;i++)g.box(mark,.7,.07,.1,.02,g.mat(C.dark),.25,i*.4,0);
 const tools=[silo,sheet,scale,mark];
 ['Supply','Questions','Weight','Height'].forEach((t,i)=>g.label(t,-3.9+i*2.6,0,-3.9,i===c.check?'blue':''));
 const person=g.person(0,3,C.cyan);if(c.trouble){person.scale.setScalar(.75)}
 const note=g.label(['Worried mother','Weeks of little','Years of poor food'][c.trouble],0,0,4.9);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.sees,TROUBLE[c.trouble],[
  a=>{const o=tools[c.check];if(a)g.hop(o);const to=[-3.9+c.check*2.6,0,1.6];if(a)g.move(person,to,700,.4);else person.position.set(...to);return ['A model looks at the nation’s food and how it may be shared.','Someone asks about worry and skipped meals.','The child is weighed.','The child’s height is compared with age.'][c.check]},
  ()=>{if(!r.sees)cross(g,-3.9+c.check*2.6,2.9,-.8,1.1);return r.sees?'This check picks the trouble up.':'This check can miss it.'},
  ()=>r.sees?'Each measure answers its own question.':['A national average can look fine while one home struggles.','This check is not aimed at this trouble.','This check is not aimed at this trouble.'][c.check?1:0],
 ],950);
}
function meal(g,c){
 const r=pot(c);
 g.slab(0,0,10.4,3.4,C.mist,.1);
 const vat=g.disc(0,.1,0,1.1,.9,C.dark);
 const food=g.disc(0,1.01,0,.95,.08,c.rich?C.green:C.gold);food.visible=false;
 const child=g.person(-3.6,0,C.cyan);child.scale.setScalar(.7);
 const parent=g.person(3.6,0,C.purple);
 g.label('Child',-3.6,0,2.6);g.label('Parent',3.6,0,2.6);
 const left=g.label('',-3,0,-3.6),right=g.label('',3,0,-3.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.child,'One pot feeds a child and a parent.',[
  a=>{food.visible=true;if(a)g.shake(vat);return c.enough?(c.rich?'Plenty of food, with the nutrients needed.':'Plenty of cheap energy, but little else.'):(c.rich?'Good food, but not enough of it.':'Too little food, and poor at that.')},
  a=>{if(!r.stunted){if(a)g.tween(700,q=>child.scale.setScalar(.7+.25*q));else child.scale.setScalar(.95)}else if(a)g.shake(child);left.set(r.stunted?'Stunted':'Grows',r.stunted?'bad':'green');return r.stunted?'The child fails to grow as expected.':'The child grows.'},
  a=>{if(r.obesity){if(a)g.tween(700,q=>parent.scale.set(1+.6*q,1,1+.6*q));else parent.scale.set(1.6,1,1.6)}right.set(r.obesity?'Obesity':r.hungry?'Hungry':'Fed',r.obesity||r.hungry?'bad':'green');return r.obesity?'The parent gains too much weight on the same pot.':r.hungry?'The parent goes short too.':'The parent is fed.'},
 ],950);
}
export const miss={
 notice:(s,c)=>['A national supply estimate is not made person by person, so this home can be missed.','Questions about worry do not measure a child’s body over this span.','Weight can drop and recover in weeks, so it is not the measure for this.','Height changes slowly, so it is not built to show this.'][c.check],
 pot:(s,c)=>!c.enough?'With too little energy, the parent goes hungry and the child cannot grow.':c.want==='both'?'With enough nutrients the child can grow, so this is not the double problem.':'Energy without protein, vitamins or minerals leaves the child stunted.',
};
