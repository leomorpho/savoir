// Node A is the leader and wears the crown. The model may let node B be crowned too. The checker's rule: never two crowns.
// promo: the model allows B's promotion ('on') or a barrier blocks it ('off'). old: A 'down' gives up its crown first, or 'stays' crowned.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick} from '../../../../cards/parts.js';
export function check({promo,old}){
 const promoted=promo==='on',crowns=promoted&&old==='stays'?2:1;
 return {promoted,crowns,pass:crowns<2};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const DESIGN={down:'In the design, A gives up leadership before B is promoted.',stays:'In the design, nothing makes A give up leadership when B is promoted.'};
export const tasks={
 fix:{
  make(r){const design=pick(r,['down','stays']),[promo,old]=pick(r,[['off','down'],['off','stays'],['on',design==='down'?'stays':'down']]);
   return {task:'fix',design,promo,old,show:['promo','old']}},
  q:s=>DESIGN[s.design]+' Make the check test this design, so that its result means something.',
  solved:(s,c)=>c.promo==='on'&&c.old===s.design,
  answer:s=>({promo:'on',old:s.design}),
  why:s=>s.design==='down'?'<kbd>Allowed</kbd> makes the promotion happen, and <kbd>Steps down</kbd> matches the design. Now green says something.'
   :'<kbd>Allowed</kbd> and <kbd>Stays</kbd> match the design. The check goes red, and that is a real fault in the design.',
  real:'A check is worth as much as the cases it reaches and how well its steps match the system.'},
 break:{
  make(r){const want=pick(r,['hollow','fail']);return want==='hollow'?{task:'break',want,promo:'on',old:'stays',show:['promo','old']}
   :{task:'break',want,promo:'off',old:pick(r,['down','stays']),show:['promo','old']}},
  q:s=>s.want==='hollow'?'Get a green check while the model still lets A keep its crown.':'Make the checker find two leaders at once.',
  solved:(s,c)=>s.want==='hollow'?c.old==='stays'&&check(c).pass:!check(c).pass,
  answer:s=>({promo:s.want==='hollow'?'off':'on',old:'stays'}),
  why:s=>s.want==='hollow'?'With <kbd>Blocked</kbd>, B is never promoted. The rule is never put to the test, so it cannot fail.'
   :'<kbd>Allowed</kbd> lets B be promoted and <kbd>Stays</kbd> leaves A crowned, so the checker can reach the bad state.',
  real:'Ask of every green check: did the case it is about ever happen?'},
};
export const figures={rule:{promo:'off',old:'stays',show:['promo']}};
export const button='Run the check';
export const settings=s=>shown([
 choices('promo','Promoting B',{off:'Blocked',on:'Allowed'}),
 choices('old','Old leader A',{down:'Steps down',stays:'Stays'}),
],s);
export function timeline(g,c){
 const r=check(c),A=-2.3,B=2.3,Z=-.6,TOP=2.6,SPARE=5.6;
 g.label('Checker',-.6,0,-6);
 const lamp=g.ball(1.4,.6,-6,C.white,.6);
 g.label('Node A',A,0,1.1);
 g.label('Node B',B,0,1.1);
 g.person(A,Z,C.blue);g.person(B,Z,C.cyan);
 // a gold band with three points, moved as one
 const SPIKES=[-.45,0,.45];
 const crown=(x,y,z)=>[g.disc(x,y,z,.7,.25,C.gold),...SPIKES.map(d=>g.ball(x+d,y+.4,z,C.gold,.2))];
 const move=(parts,x,y,z,a)=>parts.forEach((o,i)=>place(g,o,x+(i?SPIKES[i-1]:0),y+(i?.4:0),z,a));
 const first=crown(A,TOP,Z),next=crown(B,.3,SPARE);
 if(!r.promoted)brick(g,B,.5,3.1,3,.9,.35,C.red);
 const task=c.task&&tasks[c.task],ok=task?task.solved(c,c):r.promoted&&r.pass;
 return steps(r,ok,'The checker looks for one bad case: two leaders at once. A leads now.',[
  a=>{
   if(!r.promoted){move(next,B,.3,4.6,a);if(a)next.forEach(o=>g.shake(o));return 'The model blocks the promotion. The new crown never reaches B.'}
   if(c.old==='down'){move(first,A,.3,SPARE,a);return 'B is about to be promoted, so A first gives up its crown.'}
   return 'B is about to be promoted. A keeps its crown.';
  },
  a=>{
   if(r.promoted)move(next,B,TOP,Z,a);
   return !r.promoted?'So there is never a moment with a second leader to look at.':r.crowns>1?'B is crowned too. Now two nodes lead at once.':'B is crowned. Only one node leads.';
  },
  a=>{
   lamp.m.color.set(r.pass?C.green:C.red);if(a)g.hop(lamp);
   if(!r.promoted)return 'Green, but it proves nothing: the case the rule is about never happened.';
   return r.pass?'Green: B was promoted and the rule held, in this model. The code must still match it.':'Red: the checker found two leaders. That is what the check is for.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>c.promo==='off'?'The promotion is still blocked. The checker never reaches the case, so its green light says nothing about the design.'
  :'The model now lets A behave differently from the design. This result is about another system.',
 break:(s,c)=>s.want==='hollow'?(c.old==='down'?'This is green, but A gives up its crown here. The task was to keep that fault in the model and still get green.'
   :'The promotion happened with A still crowned, so the checker saw two leaders and went red.')
  :c.promo==='off'?'B was never promoted, so there was never a second leader to find. The check stayed green.'
  :'A gave up its crown before B was promoted, so there was only ever one leader.',
};
