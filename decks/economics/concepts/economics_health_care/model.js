// A bill built as receipts: visits wide, price tall, paperwork on top. Then where a limit bites.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
export function bill({dear,often,paper}){
 const visits=often?5:3,price=dear?3:1,admin=paper?5:1;
 return {visits,price,admin,total:visits*price+admin};
}
const BASE={dear:false,often:false,paper:false};
export function limit({rule}){return {waits:rule===1,priced:rule===2}}
export const tasks={
 gap:{
  make(r){const want=pick(r,['gap','fix']);return want==='gap'
   ?{task:'gap',want,dear:false,often:false,paper:false,show:['dear','often']}
   :{task:'gap',want,dear:true,often:false,paper:true,show:['dear','paper']}},
  q:s=>s.want==='gap'?'The second country has the same number of visits but a far bigger bill. Build that gap.':'Bring the second country’s bill down to the first’s without cutting visits.',
  solved:(s,c)=>c.want==='gap'?c.dear&&!c.often:!c.dear&&!c.paper&&!c.often,
  answer:s=>s.want==='gap'?{dear:true,often:false}:{dear:false,paper:false},
  why:s=>s.want==='gap'?'A higher price on each visit swells the bill with no extra care.':'Both the price and the paperwork were high, so both have to come down.',
  real:'Lower prices mean lower income for someone, so reform is contested.'},
 ration:{
  make(r){const want=pick(r,['wait','charge']);return {task:'ration',want,rule:0,show:['rule']}},
  q:s=>s.want==='wait'?'Patients pay nothing at the desk. Choose the rule whose limit shows up as waiting.':'Choose the limit on use that tends to weigh most on poorer patients.',
  solved:(s,c)=>c.rule===(c.want==='wait'?1:2),
  answer:s=>({rule:s.want==='wait'?1:2}),
  why:s=>s.want==='wait'?'A hospital budget caps what is provided, so some patients wait although no bill arrives.':'A charge at the desk takes more of a poorer person’s money, so it puts them off first.',
  real:'Every system holds back spending somehow. Ask who bears the limit.'},
};
export const figures={
 receipts:{dear:false,often:false,paper:false,show:['dear']},
 door:{rule:1,show:['rule']},
};
export const button='Add up the bill';
export const settings=s=>shown([
 toggle('dear','Price per visit','Low','High'),
 toggle('often','Visits','Same','More'),
 toggle('paper','Paperwork','Light','Heavy'),
 options('rule','Limit used',['None','Hospital budget','Charge at desk']),
],s);
export function timeline(g,c){return c.rule!=null?door(g,c):receipts(g,c)}
function receipts(g,c){
 const a0=bill(BASE),r=bill(c);
 const side=(x,v,late)=>{
  g.slab(x,0,4.4,2.4,C.floor,.1);
  const parts=Array.from({length:v.visits},(_,i)=>{const px=x+(i-(v.visits-1)/2)*.8,o=g.group(px,.1,0);g.box(o,.66,v.price*.85,1,.04,g.mat(late?C.blue:C.sky),0,v.price*.425,0);g.person(px,2.3,C.cyan).scale.setScalar(.6);o.visible=false;return o});
  const admin=page(g,x,v.admin*.22,-2.4,C.gold,{w:1.6,h:v.admin*.4+.3,lines:1});admin.visible=false;
  return {parts,admin};
 };
 const left=side(-2.75,a0,false),right=side(2.75,r,true);
 g.label('First country',-2.75,0,3.9);g.label('Second',2.75,0,3.9);
 const sum=[g.label('',-2.75,0,-4.4),g.label('',2.75,0,-4.4)];
 return steps(r,c.task?tasks[c.task].solved(c,c):r.total===a0.total,'Each block is one visit. Its height is the price.',[
  a=>{for(const s of [left,right])s.parts.forEach(o=>{o.visible=true;if(a)g.hop(o)});return r.visits===a0.visits?'Both countries have the same number of visits.':'The second country has more visits.'},
  a=>{for(const s of [left,right]){s.admin.visible=true;if(a)g.hop(s.admin)}return 'The gold sheet adds the paperwork.'},
  ()=>{sum[0].set('Bill '+a0.total);sum[1].set('Bill '+r.total,r.total>a0.total?'bad':'green');
   return r.total===a0.total?'The two bills match.':r.visits===a0.visits?'The gap comes from price and paperwork, not from more care.':'The bill is bigger here.'},
 ],950);
}
function door(g,c){
 const r=limit(c);
 g.slab(3.5,0,3.6,3.4,C.mist,.1);
 const h=g.group(3.6,.1,-.4);g.box(h,2.4,1.5,1.4,.08,g.mat(C.white),0,.75,0);g.box(h,.8,.25,.08,.02,g.mat(C.blue),0,1.05,.72);g.box(h,.25,.8,.08,.02,g.mat(C.blue),0,1.05,.72);
 const cols=[C.gold,C.purple,C.pink,C.cyan];
 const people=cols.map((col,i)=>g.person(-4.4+i*1.3,1.4,col));
 g.label('Patients',-2.4,0,3.6);g.label('Hospital',3.6,0,-3);
 const note=g.label('',-2,0,-2);
 const ok=c.task?tasks[c.task].solved(c,c):!!c.rule;
 return steps(r,ok,'Four people want care. The two on the left have the least money.',[
  ()=>{note.set(['No limit','Fixed budget','Pay at desk'][c.rule],'blue');return ['Nothing holds use back.','The hospital has a fixed budget and sends no bill.','Each visit now costs money at the desk.'][c.rule]},
  a=>{const go=r.priced?[2,3]:r.waits?[3,2]:[0,1,2,3];
   go.forEach((i,k)=>{const to=[2.2+k*.8,0,1.4];if(a)g.move(people[i],to,600,.6);else people[i].position.set(...to)});
   return r.priced?'Those with more money go in.':r.waits?'The first places fill. Others queue.':'Everyone goes in at once.'},
  ()=>r.priced?'The limit falls on the poorer two, who stay away.':r.waits?'The limit is paid in time: the others wait.':'Use rises, and the bill has to be paid somehow.',
 ],950);
}
export const miss={
 gap:(s,c)=>c.want==='gap'?(c.often?'More visits also raise the bill. The case has the same number of visits.':'With a low price and the same visits, no large gap appears.'):(c.dear?'The price per visit is still high, so the bill stays above the first one.':'Heavy paperwork still adds to the bill. Bring it down too.'),
 ration:(s,c)=>c.rule===0?'With no limit, neither waiting nor a charge holds use back.':c.want==='wait'?'A charge limits use by money. It does not keep care free at the desk.':'A budget limits use through waiting, with no money asked at the desk.',
};
