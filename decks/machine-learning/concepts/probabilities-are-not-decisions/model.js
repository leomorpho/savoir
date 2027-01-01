import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export function run({cost,act}){
 const open=8,ship=2*cost,cheaper=open<ship?'open':'ship';
 return {open,ship,cheaper,act:act||cheaper};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['act'],cost:r()<.5?9:7,act:'ship'}),
  q:s=>'A shipped broken parcel costs '+s.cost+' coins. Choose the cheaper action.',
  solved:(s,c)=>run(c).act===run(c).cheaper,
  answer:s=>({act:'open'}),
  why:s=>'Two broken parcels would cost '+2*s.cost+' coins. Opening all wastes only 8.',
  real:'Set the flagging threshold from the costs of both mistakes.'},
 break:{
  make:r=>({task:'break',show:['act'],cost:r()<.5?2:3,act:'open'}),
  q:s=>'A shipped broken parcel costs '+s.cost+' coins. Choose the cheaper action.',
  solved:(s,c)=>run(c).act===run(c).cheaper,
  answer:s=>({act:'ship'}),
  why:s=>'Shipping costs '+2*s.cost+' coins. Opening all wastes 8 on sound parcels.',
  real:'A high cost of checking raises the threshold for acting.'}
};
export const figures={demo:{show:['cost'],cost:9}};
export const button='Weigh the losses';
export const settings=s=>shown([['cost','Broken parcel costs',[[2,'2 coins'],[9,'9 coins']]],
 choices('act','Action',{ship:'Ship all',open:'Open all'})],s);
export function timeline(g,c){
 const t=run(c),broken=i=>i===3||i===6,px=i=>(i-4.5)*.8;
 const parcels=Array.from({length:10},(_,i)=>g.slab(px(i),-5,.66,.8,C.steel,.5));
 g.label('2 in 10 broken',0,1.6,-6);
 g.slab(0,0,.7,1.5,C.dark,1.1);
 const beam=g.group(0,1.3,0);g.box(beam,7.6,.24,.7,.05,g.mat(C.mute),0,0,0);
 const pan=sx=>{const o=g.group(sx,.2,0,beam);o.m=g.mat(C.pale);g.box(o,2.6,.18,2,.05,o.m,0,0,0);return o};
 const pans={ship:pan(-2.8),open:pan(2.8)};
 g.label('Ship all',-2.8,0,2.6);g.label('Open all',2.8,0,2.6);
 const block=(side,n,from,a)=>{const o=g.group(from,.0,-5,beam);g.box(o,.56,.34,.56,.05,g.mat(C.gold),0,0,0);
  place(g,o,(side==='ship'?-2.8:2.8)+(n%3-1)*.66,.48+Math.floor(n/3)*.38,0,a)};
 return steps(t,c.task?tasks[c.task].solved(c,c):true,'Each gold block is 1 lost coin. A broken parcel costs '+c.cost+' if shipped.',[
  a=>{parcels.forEach((o,i)=>{if(broken(i))o.m.color.set(C.red)});pans[t.act].m.color.set(C.blue);return 'About 2 in 10 are broken, but nobody can see which in advance.'},
  a=>{let n=0;for(const i of [3,6])for(let k=0;k<c.cost;k++)block('ship',n++,px(i),a);
   return 'Ship all: each broken parcel drops '+c.cost+' coins on the left.'},
  a=>{let n=0;for(let i=0;i<10;i++)if(!broken(i))block('open',n++,px(i),a);
   return 'Open all: each sound parcel drops 1 wasted coin on the right.'},
  a=>{const to=t.ship>t.open?.14:-.14;
   if(a)g.tween(500,q=>{beam.rotation.z=to*q});else beam.rotation.z=to;
   const good=t.act===t.cheaper;pans[t.act].m.color.set(good?C.green:C.red);
   return (t.act==='open'?'Open all loses '+t.open:'Ship all loses '+t.ship)+' coins, '+(good?'the lighter side. It is the cheaper choice.':'the heavier side. It is the dearer choice.')}
 ],1200);
}
export const miss={
 fix:(s,c)=>'Shipping all lets 2 broken parcels through at '+s.cost+' coins each. That outweighs opening all.',
 break:(s,c)=>'Opening all wastes 8 coins on sound parcels. Two broken ones would cost only '+2*s.cost+' coins.'
};
