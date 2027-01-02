// Who holds the rate lever decides what firms expect before any rate changes. Pure rules, then the election road.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {flag,page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// holder 0: government with a sincere promise. 1: government, no promise. 2: independent officials.
export function sim({holder=0}){return {raised:holder!==2}}
export const design=({goal=1,tools=0})=>({voters:goal===0,insulated:tools===1});
export const tasks={
 promise:{
  make:r=>({task:'promise',months:pick(r,[3,6,12]),holder:0,show:['holder']}),
  q:s=>'An election is '+s.months+' months away. Who should hold the interest rate lever so that firms do not raise prices ahead of it?',
  solved:(s,c)=>!sim(c).raised,
  answer:()=>({holder:2}),
  why:()=>'A sincere promise leaves the government able to cut rates. Officials it cannot easily override remove that option, so the promise is believable.',
  real:'The link between independence and lower inflation is seen mainly in rich countries.'},
 split:{
  make:r=>{const [goal,tools]=pick(r,[[1,0],[0,0],[1,1]]);return {task:'split',goal,tools,show:['goal','tools']}},
  q:()=>'A country wants voters to have a say and also wants believable low inflation. Who should set the goal, and who should choose the tools?',
  goals:[
   {t:'voters keep a say over what is wanted',ok:c=>design(c).voters},
   {t:'rate timing is out of election reach',ok:c=>design(c).insulated}],
  solved:(s,c)=>design(c).voters&&design(c).insulated,
  answer:()=>({goal:0,tools:1}),
  why:()=>'Elected leaders set the goal, which keeps the political choice with voters. Officials choose how to reach it, away from election timing.',
  real:'How fully this answers the objection is argued.'},
};
export const figures={lever:{holder:0,show:['holder']}};
export const button='Approach the vote';
export const settings=s=>shown([
 options('holder','Rate lever',['Government, sincere','Government, silent','Independent bank']),
 options('goal','Goal set by',['Elected leaders','Officials']),
 options('tools','Tools chosen by',['Elected leaders','Officials']),
],s);
const lever=(g,x,z)=>{g.box(g.group(x,0,z),.7,.3,.7,.08,g.mat(C.dark),0,.15,0);const a=g.group(x,.3,z);g.box(a,.16,1,.16,.05,g.mat(C.blue),0,.5,0);g.box(a,.34,.34,.34,.1,g.mat(C.blue),0,1,0);return a};
export function timeline(g,c){
 if(c.task==='split')return split(g,c);
 const r=sim(c);
 g.slab(0,1.6,10.4,.8,C.off,.1);flag(g,3.8,.3,C.purple);g.label('Election',3.8,0,-.9);
 const holder=c.holder===2?-3.4:0;
 g.person(holder,-2.6,c.holder===2?C.green:C.cyan);
 const arm=lever(g,holder+1.2,-2.6);
 g.label(c.holder===2?'Officials':'Government',holder,0,-4.4);
 const firms=[0,1,2].map(i=>{const o=g.group(-3.6+i*2.4,0,3.3);g.box(o,1.2,.8,.9,.07,g.mat(C.wood),0,.4,0);return o});
 g.label('Firms set prices',-1.2,0,4.9);
 const tags=firms.map((o,i)=>{const t=g.group(-3.6+i*2.4,.9,3.3);g.box(t,.7,.4,.5,.05,g.mat(C.gold),0,.2,0);return t});
 const walk=g.ball(-4.8,.35,1.6,C.pink,.35);
 const events=[
  a=>{if(a)g.move(walk,[-1,.35,1.6],700);else walk.position.x=-1;
   return c.holder===2?'Officials hold the lever, and the government cannot easily override them.':c.holder===0?'The government promises no cut before the vote, and means it.':'The government keeps the lever and says nothing.'},
  a=>{
   if(r.raised){tags.forEach((t,i)=>{if(a)g.tween(500,q=>{t.position.y=.9+1.1*q;t.scale.y=1+q});else{t.position.y=2;t.scale.y=2}});return 'Firms know a cut may tempt it, so they raise prices ahead of the vote.'}
   tags.forEach(t=>{if(a)g.hop(t)});return 'Firms believe no cut is coming, so they keep prices level.';
  },
  a=>{if(a)g.move(walk,[3.2,.35,1.6],800);else walk.position.x=3.2;
   if(r.raised&&a)g.tween(500,q=>arm.rotation.z=-.7*q);else if(r.raised)arm.rotation.z=-.7;
   return r.raised?'As the vote nears, the temptation to pull the lever remains.':'The vote passes with the lever out of the government’s reach.'},
 ];
 const ok=c.task?tasks.promise.solved(c,c):!r.raised;
 events.push(()=>r.raised?'Prices rose before any rate changed.':'The promise is believable because it cannot easily be broken.');
 return steps(r,ok,'Watch the price tags as the election approaches.',events,1200);
}
// Two jobs, two desks: a goal page and a lever, each given to voters’ leaders or to officials.
function split(g,c){
 const r=design(c),E=-3.2,O=3.2;
 for(const [x,col,name] of [[E,C.mint,'Elected'],[O,C.pale,'Officials']]){g.slab(x,0,4,4,col,.15);g.label(name,x,0,-3.2);g.person(x,-.7,x<0?C.purple:C.green)}
 const gx=c.goal?O:E,tx=c.tools?O:E;
 const goal=page(g,0,.8,2.6,C.white,{w:1.2,h:1.4}),tool=lever(g,0,1);
 g.label('Goal',-1,0,3.8);g.label('Tool',1,0,3.8);
 const move=(a,o,to)=>{if(a)g.move(o,to,700,.8);else o.position.set(...to)};
 const events=[
  a=>{move(a,goal,[gx-1,.8,1.2]);return c.goal?'Officials choose the goal.':'Elected leaders choose the goal, and voters can judge it.'},
  a=>{move(a,tool,[tx+1,.3,1.2]);return c.tools?'Officials choose the tools, free of election timing.':'Elected leaders pull the lever and may time it for votes.'},
 ];
 const ok=tasks.split.solved(c,c);
 events.push(()=>ok?'Voters have a say, and rate timing is shielded.':!r.voters?'Voters lose their say over the goal.':'The lever is back with those facing elections.');
 return steps(r,ok,'Two jobs must be given out: the goal and the tool.',events,1200);
}
export const miss={
 promise:(s,c)=>c.holder===0?'A sincere promise still leaves the government able to cut, and firms know it, so they raise prices ahead.'
  :'The government still holds the lever, so firms expect it may cut rates and raise prices ahead.',
 split:(s,c)=>c.goal?'Officials now set the goal too, so voters lose their say over what is wanted.'
  :'Elected leaders still choose the tools, so rates can be timed for an election.',
};
