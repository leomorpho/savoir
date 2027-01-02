// A cheese lorry at a border, and a tariff promise weighed against a lobby. Pure rules, then the road and the scale.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {page,flag} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// route 0: outside the shared market with zero tariff. 1: inside it. 2: outside and taxed.
export function sim({route=0,lorries=4}){
 const forms=route===1?0:3,tariff=route===2;
 return {forms,tariff,wait:forms*lorries+(tariff?lorries:0)};
}
// The promise holds when breaking it would cost exporters, who then fight the lobby.
export const promise=({treaty,respond,lobby})=>({holds:treaty&&respond,push:lobby,defence:treaty&&respond?lobby+1:0});
export const tasks={
 border:{
  make:r=>({task:'border',lorries:pick(r,[3,4,5]),route:0,show:['route']}),
  q:s=>'A firm sends '+s.lorries+' lorries of cheese a week into a neighbouring market. The tariff is zero, but its country has left the shared market. What change removes the forms and checks?',
  solved:(s,c)=>c.route===1,
  answer:()=>({route:1}),
  why:()=>'Shared membership removes the forms, proof of origin and product checks. A zero tariff removes only the tax, and a tariff would add one.',
  real:'Fixed paperwork weighs most on small firms.'},
 promise:{
  make:r=>({task:'promise',lobby:pick(r,[2,3,4]),treaty:false,respond:false,show:['treaty','respond']}),
  q:s=>'A steel lobby pushes with strength '+s.lobby+' for a tariff. The government wants its low tariff promise to be believed. What arrangement is needed?',
  goals:[
   {t:'breaking the promise is possible to punish',ok:c=>c.treaty},
   {t:'partners would really answer',ok:c=>c.respond}],
  solved:(s,c)=>promise(c).holds,
  answer:()=>({treaty:true,respond:true}),
  why:()=>'With a treaty and partners who answer, a tariff would hit exporters. They now push back against the lobby, so refusing it is believable.',
  real:'A court that cannot hear appeals weakens the promise.'},
};
export const figures={road:{route:1,lorries:4,show:['route']}};
export const button='Send the lorries';
export const settings=s=>shown([
 options('route','Border',['Zero tariff, outside','Shared market','Outside, taxed']),
 toggle('treaty','Treaty','None','Signed'),
 toggle('respond','Partners','Stay silent','Answer back'),
],s);
const lorry=(g,x,z)=>{
 const o=g.group(x,0,z);g.box(o,1.15,.75,.85,.06,g.mat(C.white),-.15,.65,0);g.box(o,.5,.55,.85,.08,g.mat(C.blue),.72,.52,0);
 for(const a of [-.45,.6])g.box(o,.3,.3,.95,.1,g.mat(C.dark),a,.2,0);
 g.box(o,.4,.3,.86,.03,g.mat(C.gold),-.15,.7,0);return o;
};
export function timeline(g,c){
 if(c.task==='promise')return scale(g,c);
 const r=sim(c),n=c.lorries||4;
 g.slab(0,.6,11,1.6,C.off,.1);
 const post=g.group(1.2,0,.6);g.box(post,.18,1.4,.18,.05,g.mat(C.steel),0,.7,-1.1);g.box(post,.18,1.4,.18,.05,g.mat(C.steel),0,.7,1.1);
 const bar=g.box(post,.14,.14,2.2,.04,g.mat(C.red),0,1.1,0);
 g.label('Border',1.2,0,-1.9);g.label('Cheese maker',-3.4,0,-1.9);g.label('Market',3.9,0,-1.9);
 const trucks=Array.from({length:n},(_,i)=>lorry(g,-4.4+i*.01,.6));
 trucks.forEach((t,i)=>t.visible=i===0);
 const total=g.label('',0,0,4.3,'num none');
 const move=(a,o,x)=>{if(a)g.move(o,[x,0,.6],500);else o.position.x=x};
 const events=[
  a=>{
   trucks.forEach((t,i)=>{t.visible=true;move(a,t,-.7-i*1.1)});
   return r.tariff?'Lorries queue at a border that taxes each load.':r.forms?'The tariff reads zero, yet each lorry stops here.':'Inside the shared market, no paperwork waits at the border.';
  },
  a=>{
   for(let k=0;k<r.forms;k++){const p=page(g,-.4+k*.65,a?3:.7,2.7,C.white,{w:.5,h:.75,lines:3});p.rotation.x=-.5;if(a)g.move(p,[-.4+k*.65,.5,2.7],500)}
   if(r.tariff){const tag=g.group(2.3,.2,-.7);g.box(tag,.7,.4,.7,.05,g.mat(C.gold),0,.2,0)}
   total.set(r.wait?'Delay '+r.wait:'No delay','num');
   return r.tariff?'Forms and a tax pile up on top of one another.':r.forms?'Forms, origin proof and product checks take time.':'No forms are needed: the rules are already shared.';
  },
  a=>{
   const through=r.wait===0?n:r.tariff?Math.ceil(n/2):n-1;
   if(!r.wait){if(a)g.tween(400,q=>bar.position.y=1.1+q);else bar.position.y=2.1}
   trucks.forEach((t,i)=>{if(i<through)move(a,t,4.6-i*1.1<1.9?1.9+ (through-1-i)*.9:4.6-i*1.1);else move(a,t,-.7-(i-through)*1.1)});
   return r.wait?'Some lorries are still waiting. Small firms feel this most.':'Every lorry reaches the market.';
  },
 ];
 const ok=c.task?tasks.border.solved(c,c):true;
 events.push(()=>!r.wait?'No tariff and no checks: trade is easy.':r.tariff?'A tax is added to the same checks.':'Zero tariff still left a long queue.');
 return steps(r,ok,'Watch what happens at the border when the tariff is set.',events,1100);
}
// A seesaw: the lobby on one side, exporters on the other. The flag shows where the tariff ends up.
function scale(g,c){
 const r=promise(c);
 g.box(g.group(0,0,.4),.7,.9,1.2,.1,g.mat(C.dark),0,.45,0);
 const beam=g.group(0,1,.4);g.box(beam,8,.18,1.4,.05,g.mat(C.wood),0,0,0);
 g.label('Steel lobby',-3.4,0,2.6);g.label('Exporters',3.4,0,2.6);
 for(let i=0;i<r.push;i++)g.box(beam,.8,.55,.9,.06,g.mat(C.pink),-3.2,.38+i*.57,0);
 const post=flag(g,0,-3,C.red);const say=g.label('',0,0,-4.4,'num none');
 const tilt=(a,to)=>{if(a)g.tween(700,q=>beam.rotation.z=to*q);else beam.rotation.z=to};
 const events=[
  a=>{tilt(a,.17);return 'The lobby pushes for a tariff, and nothing opposes it yet.'},
  a=>{
   if(c.treaty){const p=page(g,-1.6,a?4:1.2,-2.4,C.white,{w:1,h:1.3,lines:3});if(a)g.move(p,[-1.6,.65,-2.4],500)}
   return c.treaty?'A treaty is signed. Raising the tariff now breaks it.':'No treaty binds the government.';
  },
  a=>{
   if(r.defence){
    const coins=Array.from({length:r.defence},(_,i)=>g.box(beam,.8,.55,.9,.06,g.mat(C.green),3.2,(a?3:0)+.38+i*.57,0));
    if(a)coins.forEach((o,i)=>g.move(o,[3.2,.38+i*.57,0],600));
    tilt(a,-.05);return 'Retaliation would hit exporters, so they join the fight.';
   }
   return c.treaty?'Partners would not answer, so exporters have no reason to fight.':c.respond?'Without a treaty there is nothing to break.':'Nobody backs the government.';
  },
  a=>{
   const up=r.holds?0:1.4;if(up){if(a)g.tween(500,q=>post.position.y=up*q);else post.position.y=up}
   say.set(r.holds?'Tariff stays low':'Tariff rises','num');
   return r.holds?'The government can credibly refuse protection.':'The promise is not believed: the tariff rises.';
  },
 ];
 const ok=tasks.promise.solved(c,c);
 events.push(()=>ok?'Exporters now guard the promise.':c.treaty?'A treaty with silent partners restrains little.':'Without a treaty, the lobby wins.');
 return steps(r,ok,'Who pushes on the government?',events,1100);
}
export const miss={
 border:(s,c)=>c.route===2?'A tariff adds a tax on top of the same forms and checks. It does not make crossing the border easier.'
  :'The tariff is already zero. Forms, proof of origin and product checks remain outside the shared market.',
 promise:(s,c)=>!c.treaty?'There is no treaty to break, so raising the tariff costs nothing and the lobby can win.'
  :'A treaty alone does not bind: if partners stay silent, exporters face no cost and do not fight the lobby.',
};
