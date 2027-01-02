// A block of flats with a queue outside, and plots where the next one may rise. Pure rules, then the street.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// cap: existing rents are limited. owners: whether they keep renting. moves: whether a sitting tenant leaves.
export function sim({cap=false,owners='keep',moves=false}){
 return {sold:owners==='sell'?2:0,free:owners==='keep'&&moves?1:0,safe:cap};
}
export const years=cap=>cap?[6,5,4]:[6,6,6];
// rule: which rents the cap covers. trust: whether builders believe an exemption lasts.
export function next({rule='none',trust=true}){
 return {safe:rule!=='none',built:rule==='none'||(rule==='exempt'&&trust)};
}
export const tasks={
 build:{
  make:r=>({task:'build',town:pick(r,['A growing town','A port city','A university town']),rule:'all',trust:true,show:['rule','trust']}),
  q:s=>s.town+' wants to protect sitting tenants from sharp rises and still have new rental blocks built. Set the rule and how builders see it.',
  solved:(s,c)=>next(c).safe&&next(c).built,
  answer:()=>({rule:'exempt',trust:true}),
  why:()=>'A cap on existing rents protects sitting tenants. New building goes on only if builders trust their rents stay uncapped.',
  real:'New homes take years and may not be where they are needed.'},
 free:{
  make:r=>({task:'free',queue:pick(r,[3,4,5]),cap:true,owners:'sell',moves:false,show:['owners','moves']}),
  q:s=>'A capped block is full and '+s.queue+' people queue. Set up how a flat becomes free for the first person waiting.',
  solved:(s,c)=>sim(c).free===1,
  answer:()=>({owners:'keep',moves:true}),
  why:()=>'A newcomer needs a vacant flat that is still for rent. Sales remove flats, and tenants who stay free none.',
  real:'Under a cap tenants tend to stay longer, which is security for them and fewer openings for others.'},
};
export const figures={
 years:{cap:false,show:['cap']},
 plot:{rule:'all',trust:true,show:['rule']},
};
export const button='Let years pass';
export const settings=s=>shown([
 ['cap','Rent cap',[[false,'None'],[true,'On these flats']]],
 ['owners','Owner',[['keep','Keeps renting'],['sell','Sells']]],
 ['moves','One tenant',[[false,'Stays'],[true,'Moves out']]],
 ['rule','Cap covers',[['none','No cap'],['all','All buildings'],['exempt','Old ones only']]],
 ['trust','Builders',[[true,'Trust it'],[false,'Doubt it']]],
],s);
function block(g,n=6){
 g.box(g.group(-1.9,0,-1.6),4.7,3.2,.5,.08,g.mat(C.steel),0,1.6,0);
 return Array.from({length:n},(_,i)=>{const x=-3.4+(i%3)*1.5,y=.9+Math.floor(i/3)*1.4;
  const o=g.group(x,y,-1.3);o.m=g.mat(C.sky);g.box(o,1,.9,.12,.05,o.m,0,0,0);return o});
}
function plots(g,c){
 const r=next(c),task=tasks[c.task];
 block(g).forEach(o=>o.m.color.set(r.safe?C.mint:C.sky));
 g.label('Homes already let',-1.9,0,.6);g.slab(3.2,-1.6,2.4,2.4,C.wood,.08);g.label('Empty plot',3.2,0,.6);
 const tenant=g.person(-3,2.2,C.cyan),builder=g.person(3.2,2.2,C.gold);
 g.label('Sitting tenant',-3,0,3.5);g.label('Builder',3.2,0,3.5);
 const note=g.label('',0,0,4.9,'num none');
 const events=[
  a=>{if(a)g.hop(tenant);return r.safe?'Existing rents are capped. Sitting tenants are protected from sharp rises.':'No cap. A sitting tenant’s rent can jump.'},
  a=>{if(a)g.hop(builder);return c.rule==='none'?'The builder expects market rents on new flats.':c.rule==='all'?'New flats would be capped too.':c.trust?'New flats are exempt, and the builder believes it will last.':'New flats are exempt on paper, but the builder expects that to change.'},
  a=>{if(r.built){const o=g.group(3.2,.08,-1.6);g.box(o,1.8,2.4,1.5,.1,g.mat(C.sky),0,1.2,0);if(a){o.scale.y=.01;g.tween(600,q=>{o.scale.y=q||.01})}note.set('New flats built','num')}else{cross(g,3.2,1,-1.6,1.3).rotation.x=Math.PI/2.6;note.set('Nothing built','num bad')}return r.built?'The new block is worth building.':'The expected rent does not justify building.'},
 ];
 events.push(()=>r.safe&&r.built?'Tenants are protected and new homes still come.':r.built?'Homes are built, but sitting tenants have no protection.':'Sitting tenants are protected, and later arrivals get no new block.');
 return steps(r,task?task.solved(c,c):r.safe&&r.built,'A let block and an empty plot. Watch what each side does.',events,1000);
}
export function timeline(g,c){
 if('rule' in c)return plots(g,c);
 const flats=block(g),task=tasks[c.task],n=c.queue??3;
 const queue=Array.from({length:n},(_,i)=>g.person(-2+i*1.2,2.2,C.purple));
 g.label('Waiting for a flat',.4,0,3.5);
 const note=g.label('6 flats to rent',3.5,0,-1.4,'num');
 const gone=i=>{flats[i].m.color.set(C.off)};
 if(!('owners' in c)){
  const counts=years(c.cap),r={left:counts.at(-1)};
  const events=counts.map((k,i)=>a=>{for(let j=k;j<6;j++)gone(j);note.set(k+' flats to rent','num'+(k<6?' bad':''));if(i){const p=g.person(-2+(n+i-1)*1.2-((n+i-1)>5?6:0),2.2+((n+i-1)>5?1.1:0),C.purple);if(a)g.hop(p)}return 'Year '+(i+1)+': '+k+' flats are for rent'+(c.cap&&k<6?', as owners sell or convert.':'.')});
  events.push(()=>c.cap?'Sitting tenants stayed protected, while those searching faced fewer flats.':'Rents could jump on sitting tenants, but no flat left the rental stock.');
  return steps(r,!c.cap,'Blue windows are flats for rent. Dark ones have left the rental stock.',events,900);
 }
 const r=sim(c);
 const events=[
  a=>{if(c.owners==='sell'){gone(4);gone(5);note.set('4 flats to rent','num bad');return 'The owner sells two flats. Their buyers live in them.'}return 'All six flats stay for rent, under the cap.'},
  a=>{if(c.moves){flats[0].m.color.set(c.owners==='keep'?C.green:C.off);return c.owners==='keep'?'A sitting tenant moves out, leaving a flat to let.':'A tenant moves out, but that flat is sold too.'}return 'Every sitting tenant stays, protected from rises.'},
  a=>{if(r.free){place(g,queue[0],-3.4,0,-.4,a);note.set('1 housed','num')}return r.free?'The first person waiting gets the free flat.':'Nobody in the queue gets a flat.'},
 ];
 events.push(()=>r.free?'A home opened because one was vacated and still let.':'Protection for those inside, and no opening for those outside.');
 return steps(r,task.solved(c,c),n+' people wait while the capped block is full.',events,900);
}
export const miss={
 build:(s,c)=>{if(tasks.build.solved(s,c))return '';return c.rule==='none'?'With no cap new blocks are built, but sitting tenants are left open to sharp rises.':c.rule==='all'?'Capping future rents on new flats can make a project not worth doing, so nothing new is built.':'The exemption only works if builders believe it will last. These ones doubt it, so nothing is built.'},
 free:(s,c)=>sim(c).free?'':c.owners==='sell'?'The flats the owner sells leave the rental stock, so no vacancy reaches the queue.':'All sitting tenants stay, so no flat becomes vacant for anyone in the queue.',
};
