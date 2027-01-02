import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// The rule takes a fixed total from the public. A person attends only if their own loss beats the cost of going.
export function crowd({people,fee,total=600}){
 const each=total/people;
 return {each,turns:each>fee};
}
// The rule is removed only when a strong other force outweighs an industry with a large stake, or nothing defends it.
export function pull({stake,force}){
 const removed=force==='strong'||stake==='small';
 return {removed};
}
export const tasks={
 turnout:{
  make(r){return {task:'turnout',people:300,fee:50,total:pick(r,[600,900]),show:['people','fee']}},
  q:s=>'A rule takes '+s.total+' a year from the public in total. Make one of the losers find it worth attending a hearing.',
  solved:(s,c)=>crowd(c).turns,
  answer:()=>({people:3,fee:5}),
  why:s=>'Shared among only 3 people, each loses '+s.total/3+', far more than the cost of going. The same total spread thinly moves nobody.',
  real:'What matters is each actor’s own stake, not the total.'},
 defeat:{
  make(r){return {task:'defeat',stake:pick(r,['small','large']),force:'weak',show:['stake','force']}},
  q:()=>'An industry loses a lot if its rule is removed. Keep its stake large and still get the rule removed.',
  solved:(s,c)=>c.stake==='large'&&pull(c).removed,
  answer:()=>({stake:'large',force:'strong'}),
  why:()=>'A large stake tilts the outcome but does not fix it. A stronger force can outweigh it, so one defeat refutes only “always wins”.',
  real:'Say in advance what would count against the idea.'},
};
export const miss={
 turnout:(s,c)=>'Each loses '+crowd({...c,total:s.total}).each+' but attending costs '+c.fee+'. Nobody finds the trip worth it, however large the total.',
 defeat:(s,c)=>c.stake==='small'?'The rule falls, but the stake is small, so this says nothing about a defeat of a strong interest.':'With no strong force against it, the industry’s large stake keeps the rule in place.',
};
export const figures={share:{people:3,fee:5,total:600,show:['people']}};
export const button='Hold the hearing';
export const settings=s=>shown([
 ['people','People sharing',[[3,'3'],[30,'30'],[300,'300']]],
 ['fee','Cost of going',[[5,'5'],[50,'50']]],
 choices('stake','Industry stake',{small:'Small',large:'Large'}),
 choices('force','Other force',{weak:'Weak',strong:'Strong'}),
],s);

export function timeline(g,c){
 if(c.task==='defeat'){
  const r=pull(c);
  g.link([-4.6,0],[4.6,0],C.brown,.2);
  const knot=g.disc(0,0,0,.5,.5,C.gold);
  const n=c.stake==='large'?3:1,m=c.force==='strong'?4:1;
  for(let i=0;i<n;i++)g.person(-4.5+i*.9,0,C.purple);
  for(let i=0;i<m;i++)g.person(4.5-i*.8,0,C.cyan);
  g.label('Keep the rule',-3.6,0,-2.4);g.label('Remove it',3.6,0,-2.4);
  g.slab(0,3.4,3.4,1.8,C.mist);const law=g.box(g.root,1.2,1.4,.2,.05,g.mat(C.white),0,.9,3.4),tag=g.label('Rule',0,0,5.5,'pill');
  return steps(r,tasks.defeat.solved(c,c),'A tug of war: the industry pulls to keep the rule, another force pulls to remove it.',[
   ()=>c.stake==='large'?'The industry has much to lose and pulls hard.':'The industry has little to lose and barely pulls.',
   a=>{place(g,knot,r.removed?2:-2,0,0,a);return c.force==='strong'?'A strong force pulls the other way.':'The other side pulls weakly.'},
   a=>{if(r.removed){law.visible=false;tag.set('Rule removed','pill gold')}else tag.set('Rule kept','pill');return r.removed?'The knot crosses and the rule goes.':'The rule stays.'},
  ],1100);
 }
 const r=crowd(c),N=c.people===3?3:c.people===30?12:40;
 const cols=N===3?3:N===12?4:8;
 const people=[];
 for(let i=0;i<N;i++){const x=-4.4+(i%cols)*(cols===3?1.5:cols===4?1.2:.6),z=-3+Math.floor(i/cols)*(N>12?1.2:1.7);const p=g.person(x,z,C.mute);if(N>12)p.scale.setScalar(.6);people.push(p)}
 g.slab(3.7,.5,2.4,2.6,C.wood,.4);g.label('Hearing room',3.7,0,-2.4);
 g.label(c.people+' losers',-2.6,0,-5.4);
 const each=g.label('Each loses ?',-2.4,0,5.2,'pill');
 const went=g.label('',3.4,0,4.4);
 return steps(r,c.task?tasks.turnout.solved(c,c):r.turns,'A fixed total is taken from these people. Watch each one’s share.',[
  a=>{people.slice(0,N).forEach(p=>{const h=Math.max(.1,Math.min(1.6,r.each/120));const coin=g.slab(p.position.x,p.position.z+.55,.4,.3,C.gold,h);if(a)g.hop(coin)});each.set('Each loses '+r.each);return 'Each share is '+r.each+'. The trip costs '+c.fee+'.'},
  a=>{if(r.turns){const p=people[0];p.scale.setScalar(1);p.m.color.set(C.green);place(g,p,3.7,.4,.5,a);went.set('Goes','pill green')}else went.set('Stays home','pill');return r.turns?'A share that size is worth the trip.':'Nobody’s share is worth the trip.'},
  ()=>r.turns?'Concentrated losses make people organise.':'A large total spread thinly lets the rule last.',
 ],1100);
}
