import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
const WEIGHT={little:1,some:2,much:4};
// Values weigh the town's jobs against the higher prices. The price effect is what the evidence says and does not depend on the voter.
export function vote({care,effect='rise',cost=3}){
 const price=effect==='rise'?cost:0;
 return {price,jobs:WEIGHT[care],supports:WEIGHT[care]>price};
}
// The expert's case assumes the winners' gains are taxed and handed back. A voter who doubts that judges otherwise.
export function view({values,belief}){
 return {disagrees:belief==='kept'||values==='other'};
}
export const tasks={
 tip:{
  make(r){return {task:'tip',cost:pick(r,[2,3]),care:'little',effect:pick(r,['rise','flat']),show:['care','effect']}},
  q:()=>'The evidence says a rule raises prices and keeps a town’s jobs. Make a voter support it without denying the evidence.',
  solved:(s,c)=>c.effect==='rise'&&vote({...c,cost:s.cost}).supports,
  answer:()=>({care:'much',effect:'rise'}),
  why:()=>'A voter who values the jobs enough can support the rule while accepting that prices rise. The choice is about who gains and pays.',
  real:'Supporters should own the cost of what they choose.'},
 gap:{
  make(r){return {task:'gap',belief:'rebate',values:pick(r,['same','other']),n:pick(r,[1,2]),show:['belief','values']}},
  q:()=>'An expert favours a trade change, expecting winners’ tax money to reach households. Keep the voter’s values the same, yet get disagreement.',
  solved:(s,c)=>c.values==='same'&&view(c).disagrees,
  answer:()=>({belief:'kept',values:'same'}),
  why:()=>'The voter values what the expert values but doubts the money comes back. Different assumptions, not ignorance, make the gap.',
  real:'A useful conversation is about the assumption, not repeating the verdict.'},
};
export const miss={
 tip:(s,c)=>c.effect==='flat'?'This voter reaches support only by saying prices will not rise. That denies the evidence instead of weighing it.':'The price rise still outweighs the jobs for this voter. Change how much the jobs matter, not the evidence.',
 gap:(s,c)=>c.values==='other'?'The voter now values different things, so the gap is about values, not about the assumption.':'The voter accepts the money will be handed back, so with the same values they agree with the expert.',
};
export const figures={street:{care:'little',effect:'rise',cost:3,show:['care']}};
export const button='Weigh it up';
export const settings=s=>shown([
 choices('care','Jobs matter',{little:'A little',some:'Somewhat',much:'A lot'}),
 choices('effect','Voter says prices',{rise:'Rise',flat:'Stay flat'}),
 choices('belief','Voter thinks tax money',{rebate:'Comes back',kept:'Is kept'}),
 choices('values','Voter’s values',{same:'As expert’s',other:'Different'}),
],s);

export function timeline(g,c){
 if(c.task==='gap'){
  const r=view(c);
  g.slab(-3.4,-2.8,2.6,2,C.steel,1);g.label('Winners',-3.4,0,-5.3);
  g.slab(3.4,-2.8,2.6,2,C.wood,.7);g.label('Households',3.4,0,-5.3);
  g.person(-2.6,2.5,C.blue);g.person(2.6,2.5,C.purple);g.label('Expert',-2.6,0,4.7);g.label('Voter',2.6,0,4.7);
  const coins=[0,1,2].map(i=>g.ball(-3.4+i*.5,1.3,-2.8,C.gold,.3));
  const e=g.label('',-2.4,0,.4),v=g.label('',2.4,0,.4);
  return steps(r,tasks.gap.solved(c,c),'The expert assumes winners’ tax money flows to households. Watch where the voter thinks it goes.',[
   a=>{coins.forEach((o,i)=>place(g,o,c.belief==='rebate'?3+i*.4:-1+i*.5,c.belief==='rebate'?1:.4,-2.8+(c.belief==='kept'?.5:0),a));return c.belief==='rebate'?'The voter expects the money to reach households.':'The voter doubts the money reaches households.'},
   ()=>{e.set('Yes','pill green');return 'The expert supports the change, given that transfer.'},
   ()=>{const agree=c.belief==='rebate'&&c.values==='same';v.set(agree?'Yes':c.values==='other'?'Other reasons':'No','pill '+(agree?'green':'gold'));return agree?'Same assumption and values: the voter agrees.':c.values==='other'?'Values differ, so agreement is not expected.':'Same values, but a different assumption: they disagree.'},
  ],1200);
 }
 const r=vote(c);
 g.box(g.root,.4,1.2,.4,.05,g.mat(C.dark),0,.6,.4);
 const beam=g.group(0,1.25,.4);g.box(beam,7,.16,.4,.05,g.mat(C.steel),0,0,0);
 const stack=(x,n,col)=>{for(let i=0;i<n;i++)g.box(beam,.9,.3,.9,.05,g.mat(col),x,.25+i*.32,0)};
 g.label('Higher prices',-3.2,0,3.4);g.label('Town jobs kept',3.2,0,3.4);
 g.slab(-3,-3.3,2.4,1.5,C.blush,.6);g.slab(3,-3.3,2.4,1.5,C.mint,1.1);g.label('Shop',-3,0,-5.4);g.label('Factory',3,0,-5.4);
 const tag=g.label('',0,0,5.2);
 return steps(r,c.task?tasks.tip.solved(c,c):true,'The evidence sets the price side. The voter’s values set the weight of the jobs.',[
  ()=>{stack(-3,r.price,C.red);return c.effect==='rise'?'The rule raises prices. That is a claim about effects.':'The voter claims prices stay flat, against the evidence.'},
  ()=>{stack(3,r.jobs,C.green);return 'The jobs weigh as much as this voter cares about them.'},
  a=>{const angle=r.supports?-.2:.2;if(a)g.tween(500,q=>{beam.rotation.z=angle*q});else beam.rotation.z=angle;tag.set(r.supports?'Supports the rule':'Opposes the rule','pill');return r.supports?(c.effect==='rise'?'Support, while accepting dearer goods.':'Support, but only by denying the price rise.'):'The price side wins for this voter.'},
 ],1200);
}
