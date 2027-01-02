// A household rich in things that are slow to spend, and a bill that is due now.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {padlock,cross,page} from '../../../../cards/parts.js';
import {pick,money} from '../../kit.js';
export function sim({reserve=0,bill=6,credit=false,recession=true}){
 const cash=Math.min(reserve,bill),rest=bill-cash,borrowed=credit&&!recession?rest:0;
 return {cash,rest,borrowed,forced:rest-borrowed>0,ok:rest===0};
}
export function backup({place='shares'}){return {left:place==='cash',ok:place==='cash'}}
export const tasks={
 pay:{
  make:r=>({task:'pay',bill:pick(r,[6,9]),reserve:0,credit:true,recession:true,show:['reserve','credit']}),
  q:s=>'Income has stopped in a recession and a $'+s.bill+',000 bill is due. Pay it without a forced sale or new debt.',
  solved:(s,c)=>sim(c).ok,
  answer:s=>({reserve:s.bill}),
  why:()=>'Only cash already held covers the bill here. The lender has cut the credit line, and the home and retirement money are slow or costly to use.',
  real:'In calm times credit may be there, which is why it can look like enough.'},
 backup:{
  make:r=>({task:'backup',shock:pick(r,['recession','slump']),place:pick(r,['shares','credit']),show:['place']}),
  q:s=>'A '+(s.shock==='slump'?'slump in your own industry':'recession')+' can cut income, prices and lending together. Keep your backup where it still works then.',
  solved:(s,c)=>backup(c).ok,
  answer:()=>({place:'cash'}),
  why:()=>'Shares fall and lenders pull back in the same bad times that stop your pay. Money already in a cash account does not.',
  real:'Holding cash has a cost: it may earn less than the alternatives.'},
};
export const miss={
 pay:(s,c)=>'Cash covers only '+money(sim(c).cash)+' thousand of the '+money(s.bill)+' thousand bill.'+(c.credit?' The lender cut the credit line when it was needed.':' With no credit either,')+' The rest forces a sale.',
 backup:(s,c)=>c.place==='shares'?'Share prices fell at the same time as the income stopped, so the backup shrank just when it was needed.'
  :'The lender cut the credit line at the same time as the income stopped, so the promised money was not there.',
};
export const figures={bill:{reserve:0,bill:6,credit:false,recession:true,show:['reserve']}};
export const button='The bill arrives';
export const settings=s=>shown([
 choices('reserve','Cash reserve',{0:'None',3:'$3,000',6:'$6,000',9:'$9,000'}).map((v,i)=>i===2?v.map(([k,t])=>[+k,t]):v),
 choices('credit','Credit line',{false:'None',true:'Open'}).map((v,i)=>i===2?v.map(([k,t])=>[k==='true',t]):v),
 choices('place','Backup kept as',{shares:'Shares',credit:'Credit line',cash:'Cash account'}),
],s);
function house(g,x,z){const o=g.group(x,0,z);g.box(o,2,1.3,1.4,.05,g.mat(C.wood),0,.65,0);g.box(o,1.5,1.5,1.5,.04,g.mat(C.brown),0,1.3,0).rotation.z=Math.PI/4;g.box(o,.4,.7,.08,.02,g.mat(C.night),0,.35,.72);return o}
function bills(g,c){
 const r=sim(c);
 const home=house(g,-3.6,-1.8);g.label('Home',-3.6,3.4,-1.8);
 g.box(g.group(0,0,-1.8),1.5,1.6,1.2,.2,g.mat(C.lilac),0,.8,0);padlock(g,0,1.6,-1.6,C.steel);g.label('Retirement',0,3.4,-1.8);
 g.slab(3.6,-1.8,2.4,1.6,C.mint,.1);g.label('Cash',3.6,2.4,-1.8);
 const coins=Array.from({length:c.reserve/3},(_,i)=>g.disc(3.6,.12+i*.28,-1.8,.55,.24,C.green));
 const billTag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{const p=page(g,0,.9,2,C.blush,{w:1.6,h:1.8});if(a){p.position.y=3;g.move(p,[0,.9,2],500)}billTag.set('Bill $'+c.bill+',000','num');return 'Income has stopped, and a bill is due now.'},
  a=>{coins.slice(0,r.cash/3).forEach((o,i)=>place(g,o,-.4+i*.4,.12+i*.28,2.6,a));return r.cash?'Cash pays $'+r.cash+',000 at once.':'There is no cash to pay with.'},
  a=>{if(!c.credit)return r.rest?'No credit line is open.':'Nothing is left to pay.';
   if(c.recession){cross(g,2.6,1,2,.9).rotation.x=.9;return 'The lender has cut the credit line in the recession.'}return 'The lender covers the rest.'},
  a=>{if(r.forced){if(a)g.shake(home);const s=page(g,-3.6,2.4,-.9,C.red,{w:.9,h:.9});if(a)g.hop(s)}
   return r.forced?'$'+r.rest+',000 is still due. The home or locked savings must be given up cheaply.':'The bill is paid. The home and retirement money are untouched.'},
 ];
 return steps(r,c.task?tasks.pay.solved(c,c):r.ok,'A home and retirement savings, and a bill. Watch what can pay now.',events,1100);
}
function backups(g,c){
 const r=backup(c),at={shares:-3.5,credit:0,cash:3.5};
 for(const [k,x] of Object.entries(at)){g.slab(x,-1,2.8,2.4,k===c.place?C.pale:C.floor,.1);g.label(k==='shares'?'Shares':k==='credit'?'Credit':'Cash',x,0,1)}
 const stacks=Object.entries(at).map(([k,x])=>({k,x,coins:[0,1,2,3].map(i=>g.disc(x,.12+i*.28,-1.2,.55,.24,k==='shares'?C.purple:k==='credit'?C.sky:C.green))}));
 const me=g.person(at[c.place],2.6,C.cyan),tag=g.label('',0,0,4.4,'num none');
 const events=[
  a=>{if(a)g.hop(me);return 'You rely on the '+(c.place==='credit'?'credit line':c.place==='cash'?'cash account':'shares')+' as your backup.'},
  a=>{stacks[0].coins.slice(2).forEach(o=>o.visible=false);if(a)stacks[0].coins.slice(0,2).forEach(o=>g.shake(o));return 'The bad time arrives. Share prices drop.'},
  a=>{stacks[1].coins.forEach(o=>o.visible=false);cross(g,0,.9,-1.2,1.1).rotation.x=.9;return 'Lenders pull back, and the credit line closes.'},
  ()=>{tag.set(r.ok?'Backup holds':'Backup fails','num');return r.ok?'The cash is still all there when income stops.':'What you counted on shrank in the same shock as your income.'},
 ];
 return steps(r,c.task?tasks.backup.solved(c,c):r.ok,'Three kinds of backup. Watch which survive the same bad times.',events,1100);
}
export const timeline=(g,c)=>c.task==='backup'?backups(g,c):bills(g,c);
