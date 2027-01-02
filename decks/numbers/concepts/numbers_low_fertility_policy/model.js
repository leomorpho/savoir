import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// A household's births across five years. Without a payment: years 1 and 4.
export function plan({response}){
 const years=response==='earlier'?[0,1]:response==='extra'?[0,1,3]:[0,3];
 return {years,next:years.filter(y=>y===1).length,total:years.length};
}
// Career time a second child takes from the mother, out of 10 hours.
export const cost=({care,childcare})=>(care==='shared'?5:10)-(childcare==='offered'?(care==='shared'?2:3):0);
export const tasks={
 jump:{
  make(r){const goal=pick(r,['moved','added']);return {task:'jump',goal,response:'none',show:['response']}},
  q:s=>s.goal==='moved'?'A payment arrives. Make births jump next year without making the family any larger.':'A payment arrives. Make births jump next year and the family larger in the end.',
  solved:(s,c)=>c.response===(s.goal==='moved'?'earlier':'extra'),
  answer:s=>({response:s.goal==='moved'?'earlier':'extra'}),
  why:s=>s.goal==='moved'?'A planned birth moves forward, leaving a later year empty. The total is unchanged.':'A birth is added and the planned ones still happen, so the total rises.',
  real:'Follow completed families against a group that got no payment.'},
 share:{
  make(r){return {task:'share',care:'mother',childcare:'none',n:pick(r,[1,2]),show:['care','childcare']}},
  q:()=>'Lower the career time another child costs the mother as far as these settings allow.',
  solved:(s,c)=>cost(c)===3,
  answer:()=>({care:'shared',childcare:'offered'}),
  why:()=>'Sharing home care halves her load, and childcare takes more of what remains.',
  real:'One payment need not solve every cause of low birth rates.'},
};
export const miss={
 jump:(s,c)=>c.response==='none'?'The payment changes nothing here, so there is no jump to interpret.':s.goal==='moved'?'A birth was added, so the family is larger, not just earlier.':'The birth only moved forward, so the family ends the same size.',
 share:(s,c)=>'She still gives up '+cost(c)+' of 10 hours. One change alone leaves part of the cost in place.',
};
export const figures={calendar:{response:'none',show:['response']}};
export const button='Pay the bonus';
export const settings=s=>shown([
 choices('response','The couple',{none:'Keeps plan',earlier:'Moves a birth',extra:'Adds a birth'}),
 choices('care','Home care',{mother:'Mother only',shared:'Shared'}),
 choices('childcare','Childcare',{none:'None',offered:'Offered'}),
],s);

export function timeline(g,c){
 if(c.task==='share'){
  const n=cost(c);
  g.person(-4.2,0,C.purple);g.label('Mother',-4,0,2.4);g.person(4.2,0,C.blue);g.label('Partner',4,0,2.4);
  const blocks=[];for(let i=0;i<10;i++)blocks.push(g.box(g.root,.9,.7,.9,.1,g.mat(C.gold),-2+(i%5)*1,.4,-1+Math.floor(i/5)*1.1));
  const tag=g.label('Her cost 10 hours',0,0,-3.6,'pill');
  return steps({},tasks.share.solved(c,c),'Ten gold blocks are the care hours another child adds.',[
   a=>{if(c.care==='shared')blocks.slice(5).forEach((o,i)=>{o.material.color.set(C.blue);const to=[-2+i,.4,1.9];if(a)g.move(o,to,400,.5);else o.position.set(...to)});return c.care==='shared'?'The partner takes half of the hours.':'All the hours fall on the mother.'},
   a=>{const own=c.care==='shared'?5:10;if(c.childcare==='offered')blocks.slice(n,own).forEach(o=>o.material.color.set(C.mint));return c.childcare==='offered'?'Childcare covers some of her hours.':'No childcare takes any hours.'},
   ()=>{tag.set('Her cost '+n+' hours','pill');return 'Career time she gives up: '+n+' of 10 hours.'},
  ],1200);
 }
 const r=plan(c);
 for(let y=0;y<5;y++){g.slab(-4+y*2,0,1.7,2.4,y===1?C.pale:C.mist);g.label('Year '+(y+1),-4+y*2,0,2.4)}
 const tag=g.label('',0,0,4.2),was=g.label('Plan: 2 births',0,0,-3.6);
 const old=[0,3].map(y=>g.disc(-4+y*2,.22,0,.5,.3,C.mute));
 return steps(r,c.task?tasks.jump.solved(c,c):true,'Grey discs are the planned births. Year 2 is the year after the payment.',[
  a=>{old.forEach(o=>o.visible=false);r.years.forEach((y,i)=>{const o=g.disc(-4+y*2,.22,0,.55,.45,C.cyan);if(a){const x=o.position.x;o.position.x=c.response==='earlier'&&y===1?2:x;g.move(o,[x,.22,0],500,.8)}});return c.response==='earlier'?'The later birth moves up to year 2.':c.response==='extra'?'A birth is added in year 2.':'The plan stays as it was.'},
  ()=>{tag.set('Year 2: '+r.next+' · Total: '+r.total,'pill');return 'Year 2 has '+r.next+' births. The family ends with '+r.total+'.'},
  ()=>c.response==='earlier'?'A jump, then a gap. The family is no larger.':c.response==='extra'?'A jump, and a larger family.':'No jump and no change.',
 ],1200);
}
