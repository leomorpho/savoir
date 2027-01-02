// Three members on one map, one in a slump, then lenders who may flee. Pure rules, then the drawing.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// idle: how many of six workers in the slumping member end up without work.
export function slump({help,block}){
 return {idle:help!=='none'&&help!==block?1:4};
}
export function panic({backstop,finances}){
 const calm=finances==='sound'?backstop==='bank'||backstop==='repair':backstop==='repair';
 return {calm,spent:backstop==='fund'?1:0};
}
export const tasks={
 cushion:{
  make(r){const block=pick(r,['move','budget']);return {task:'cushion',block,help:'none',show:['help']}},
  q:s=>'One member of a currency union slumps. '+(s.block==='move'?'Language keeps workers from moving.':'There is no shared budget.')+' Which cushion can still soften the job losses?',
  solved:(s,c)=>c.help!=='none'&&c.help!==c.block,
  answer:s=>({help:s.block==='move'?'budget':'move'}),
  why:s=>s.block==='move'?'A shared budget can send help into the slump when workers cannot leave it.':'Workers moving to the booming members eases joblessness when no shared money arrives.',
  real:'Without its own rate or currency, a member leans on whatever other cushions it has.'},
 backstop:{
  make(r){const finances=pick(r,['sound','unsound']);return {task:'backstop',finances,backstop:'none',show:['backstop']}},
  q:s=>s.finances==='sound'?'Lenders flee a member with sound finances only because they expect others to flee. Calm them without spending money.':'A member’s finances are truly unsound and lenders are leaving. What addresses the cause?',
  solved:(s,c)=>panic(c).calm&&(c.finances==='sound'?c.backstop==='bank':c.backstop==='repair'),
  answer:s=>({backstop:s.finances==='sound'?'bank':'repair'}),
  why:s=>s.finances==='sound'?'A central bank able to lend any amount removes the reason to flee, so it may not need to lend.':'A lending promise cannot make unsound finances sound.',
  real:'A promise works only when the one making it can keep it.'},
};
export const figures={
 map:{help:'none',block:'',show:['help']},
 flee:{backstop:'none',finances:'sound',show:['backstop']},
};
export const button='Start the trouble';
export const settings=s=>shown([
 choices('help','Cushion',{none:'None',move:'Workers move',budget:'Shared budget'}),
 choices('backstop','Response',{none:'None',fund:'Small fund',bank:'Central bank',repair:'Fix finances'}),
],s);
export function timeline(g,c){return c.help?map(g,c):lenders(g,c)}
function map(g,c){
 const r=slump(c);
 g.slab(-3.7,-1.6,3,3.2,C.mint);g.slab(0,1,3.6,4.2,C.blush);g.slab(3.7,-1.6,3,3.2,C.mint);
 g.label('Booming',-3.7,0,-4.3);g.label('Slump',0,0,-2.1,'bad');g.label('Booming',3.7,0,-4.3);
 for(const x of [-4.2,-3.2,3.2,4.2])g.person(x,-1.6,C.cyan);
 const at=i=>[-1+(i%3),0,.2+Math.floor(i/3)*1.6];
 const people=Array.from({length:6},(_,i)=>g.person(at(i)[0],at(i)[2],C.cyan));
 const count=g.label('All at work',0,0,4.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.idle<4,'Three members share one money. Watch the workers in the middle one.',[
  a=>{for(let i=0;i<4;i++){people[i].m.color.set(C.off);if(a)g.shake(people[i])}count.set('4 out of work','bad');return 'Demand falls. The member cannot cut its own rate or let its currency fall.'},
  a=>{
   const moved=c.help==='move'&&c.block!=='move',paid=c.help==='budget'&&c.block!=='budget';
   for(let i=0;i<3;i++){
    if(moved){const to=[i<2?-4.6+i*1.4:4.2,0,.6];people[i].m.color.set(C.cyan);if(a)g.move(people[i],to,600,1);else people[i].position.set(...to)}
    if(paid){people[i].m.color.set(C.cyan);const o=g.disc(-1+i,2.4,.2,.25,.12,C.gold);if(a){o.position.x=i?4:-4;g.move(o,[-1+i,2.4,.2],600,1)}}
   }
   count.set(r.idle+' out of work',r.idle>1?'bad':'green');
   return moved?'Some workers take jobs in the booming members.':paid?'The shared budget sends money in, and hiring holds up.':c.help==='none'?'No cushion arrives. Pay and jobs must take the strain.':'That cushion is not open in this case.';
  },
  ()=>r.idle>1?'The slump stays deep.':'The cushion softens the slump.',
 ],950);
}
function lenders(g,c){
 const r=panic(c);
 g.slab(0,-2,3.4,2.4,C.mist);
 const vault=database(g,0,-2,C.blue);
 g.label(c.finances==='sound'?'Sound government':'Unsound government',0,0,-4.6);
 const help=g.label('',0,0,.2);
 const line=[0,1,2,3,4].map(i=>g.person(-2.4+i*1.2,1.6,C.purple));
 const tag=g.label('Lenders',0,0,3.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.calm,'Lenders watch one another. Each fears being the last one left.',[
  a=>{if(a)line.forEach(o=>g.hop(o));return 'A few start for the door, and the others notice.'},
  ()=>{help.set({none:'No help',fund:'Small fund',bank:'Can lend any amount',repair:'Finances repaired'}[c.backstop],c.backstop==='none'?'off':'blue');
   return {none:'Nobody stands ready to lend.',fund:'A small fund steps in, and everyone can see its bottom.',bank:'The central bank promises to lend whatever is needed.',repair:'The government repairs the gap in its finances.'}[c.backstop]},
  a=>{
   if(!r.calm){line.forEach((o,i)=>{const to=[i<3?-5+i*.3:5-(4-i)*.3,0,3+i*.2];if(a)g.move(o,to,600,.6);else o.position.set(...to)});if(a)g.shake(vault);tag.set('Lenders leave','bad')}
   else tag.set('Lenders stay','green');
   return r.calm?(c.backstop==='bank'?'Lenders stay, and nothing had to be spent.':'Lenders stay because the cause is gone.'):'Lenders leave and the government cannot borrow.';
  },
 ],950);
}
export const miss={
 cushion:(s,c)=>c.help==='none'?'No cushion is chosen. The member has no own rate or currency, so jobs take the strain.':c.help==='move'?'Workers cannot move in this case, so this cushion does not reach the jobless.':'There is no shared budget in this case, so no money arrives.',
 backstop:(s,c)=>c.finances==='unsound'?'The finances are still unsound. Lending, or a promise of it, does not close that gap.':c.backstop==='repair'?'The finances were already sound. The trouble is fear of others leaving, which this does not answer.':c.backstop==='fund'?'A small fund can run out, so each lender still wants to leave first.':'Nobody stands ready to lend, so fear of others leaving drives everyone out.',
};
