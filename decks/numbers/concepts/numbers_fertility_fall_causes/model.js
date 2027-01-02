import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Births per woman in six successive periods, illustrative.
const LINE=[6,5,4,3,2.5,2.2];
export const before=marker=>Math.round((LINE[0]-LINE[marker])/(LINE[0]-LINE[5])*100);
// A comparison can isolate access only if one village gets it and a similar one does not.
export const test=({access,compare})=>access==='door'&&compare==='neighbour';
export const tasks={
 marker:{
  make(r){return {task:'marker',goal:pick(r,['early','late']),marker:2,show:['marker']}},
  q:s=>s.goal==='late'?'Place the rule after the whole fall, so it cannot explain any of it.':'Place the rule early enough that most of the fall came after it.',
  solved:(s,c)=>s.goal==='late'?before(c.marker)===100:before(c.marker)<40,
  answer:s=>({marker:s.goal==='late'?5:1}),
  why:s=>s.goal==='late'?'A rule that arrives after a change cannot have caused it.':'Arriving early, the rule could be one cause, but timing alone does not show that it was.',
  real:'Compare trends before, after and in places without the rule.'},
 village:{
  make(r){return {task:'village',access:'none',compare:'nothing',n:pick(r,[1,2]),show:['access','compare']}},
  q:()=>'Set up a test that can show what offering contraception at the door does to births.',
  solved:(s,c)=>test(c),
  answer:()=>({access:'door',compare:'neighbour'}),
  why:()=>'The neighbouring village shows what would have happened without the offer, so the gap can be credited to access.',
  real:'A real local effect can still explain only part of a national change.'},
};
export const miss={
 marker:(s,c)=>'By this point '+before(c.marker)+'% of the fall had already happened. '+(s.goal==='late'?'The rule still precedes part of it.':'That leaves too little of it after the rule.'),
 village:(s,c)=>c.access==='none'?'Nobody is offered anything, so there is no effect of access to observe.':'Without a similar village for comparison, births might have fallen anyway.',
};
export const figures={timing:{marker:3,show:['marker']}};
export const button='Place the rule';
export const settings=s=>shown([
 ['marker','Rule starts in period',[[1,'2'],[2,'3'],[3,'4'],[5,'6']]],
 choices('access','Offer',{none:'Nothing',door:'At the door'}),
 choices('compare','Compare with',{nothing:'No one',neighbour:'Neighbour'}),
],s);

export function timeline(g,c){
 if(c.task==='village'){
  const village=(x,name)=>{g.slab(x,0,4,4.2,C.mint);g.label(name,x,0,-3.4);for(let i=0;i<4;i++){const h=x-1+(i%2)*2,z=-1+Math.floor(i/2)*2;g.box(g.root,.9,.6,.8,.05,g.mat(C.wood),h,.5,z);g.box(g.root,1,.2,.9,.06,g.mat(C.brown),h,.9,z)}};
  village(-2.8,'Village one');if(c.compare==='neighbour')village(2.8,'Neighbour');
  const a1=g.label('',-2.8,0,3.6),a2=g.label('',2.8,0,3.6);
  return steps({},tasks.village.solved(c,c),'Watch what each village gets and what can be learned from the births.',[
   a=>{if(c.access==='door')for(let i=0;i<4;i++){const o=g.disc(-3.8+(i%2)*2.6,0,-.4+Math.floor(i/2)*2,.25,.5,C.blue);if(a)g.hop(o)}return c.access==='door'?'Contraception is offered at each door in village one.':'Nothing is offered.'},
   ()=>{a1.set('Births '+(c.access==='door'?'fall more':'fall'),'pill');if(c.compare==='neighbour')a2.set('Births fall','pill');return c.access==='door'?'Births in village one fall by more, here about a sixth extra.':'Births fall, as the national trend does.'},
   ()=>test(c)?'The gap between similar villages shows the effect of access.':'There is no gap to credit to access.',
  ],1300);
 }
 const X=i=>-4.6+i*1.75,H=v=>v*.55;
 g.link([X(0)-.5,0],[X(5)+.5,0],C.steel,.12);
 for(let i=0;i<6;i++)g.label(String(i+1),X(i),0,2.2);
 g.label('Births per woman',0,0,-4.4);
 const tag=g.label('',0,0,4.2);
 const events=LINE.map((v,i)=>a=>{const o=g.box(g.root,.9,H(v),.9,.08,g.mat(i<=c.marker?C.blue:C.steel),X(i),H(v)/2,0);if(a)g.hop(o);return 'Period '+(i+1)+': '+v+' births per woman.'});
 events.push(a=>{g.box(g.root,.18,4.2,1.4,.04,g.mat(C.red),X(c.marker)+.6,2.1,0);tag.set('Rule starts','pill bad');return 'The red post marks when the rule begins.'});
 events.push(()=>{tag.set(before(c.marker)+'% fell before','pill');return before(c.marker)===100?'All of the fall came first. The rule explains none of it.':before(c.marker)+'% of the fall came before the rule, so it cannot explain that part.'});
 return steps({},c.task?tasks.marker.solved(c,c):true,'Birth rates fall over six periods. Blue columns come before any rule.',events,650);
}
