// One buried pipe over the years, then one set of wires shared by several sellers.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {cross,badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
const YEARS=3;
export function pipe({rule='cap'}){
 const cracks=rule==='cap'?YEARS:0,saved=rule==='cap'?YEARS:rule==='checked'?1:0,wasted=rule==='guaranteed'?YEARS:0;
 return {cracks,saved,wasted,sound:rule==='checked'};
}
export function grid({wires='one',sellers='one'}){return {waste:wires==='two',choice:sellers==='many'}}
export const tasks={
 upkeep:{
  make:r=>({task:'upkeep',owner:pick(r,['private','public']),rule:pick(r,['cap','guaranteed']),show:['rule']}),
  q:s=>'A '+s.owner+' firm owns the only water pipe. Keep it sound without paying for needless work.',
  solved:(s,c)=>pipe(c).sound,
  answer:()=>({rule:'checked'}),
  why:s=>'A '+s.owner+' owner can still put off repairs. Checked upkeep duties deal with that, and no blank cheque invites overspending.',
  real:'Regulators check quality with imperfect information, so no rule is perfect.'},
 split:{
  make:r=>({task:'split',...pick(r,[{wires:'one',sellers:'one'},{wires:'two',sellers:'one'},{wires:'two',sellers:'many'}]),show:['wires','sellers']}),
  q:()=>'Give homes a choice of electricity company without building the network twice.',
  solved:(s,c)=>!grid(c).waste&&grid(c).choice,
  answer:()=>({wires:'one',sellers:'many'}),
  why:()=>'One set of wires stays a regulated monopoly. Several firms can sell power through it and compete.',
  real:'Splitting is harder where parts need close coordination, as with trains and track.'},
};
export const miss={
 upkeep:(s,c)=>c.rule==='cap'?'The price cap lets the owner keep what it does not spend. Repairs slipped, and the damage grew out of sight.'
  :'A guaranteed return pays for spending whether it is needed or not, so the owner replaces sound pipe at the households’ cost.',
 split:(s,c)=>c.wires==='two'?'Two sets of wires down the same street duplicate a costly network that one could have served.'
  :'One network is right, but one seller uses it. Homes still have no choice of electricity company.',
};
export const figures={cap:{rule:'cap',owner:'private',show:['rule']}};
export const button='Let the years pass';
export const settings=s=>shown([
 choices('rule','Rule',{cap:'Price cap only',checked:'Cap and checked upkeep',guaranteed:'Return on all spending'}),
 choices('wires','Wires',{one:'One set',two:'Two sets'}),
 choices('sellers','Power sellers',{one:'One',many:'Several'}),
],s);
const house=(g,x,z)=>{const o=g.group(x,0,z);g.box(o,1,.8,.9,.05,g.mat(C.wood),0,.4,0);const roof=g.box(o,.8,.8,1,.04,g.mat(C.brown),0,.8,0);roof.rotation.z=Math.PI/4;return o};
function water(g,c){
 const r=pipe(c);
 for(const x of [-3.6,-1.2,1.2,3.6])house(g,x,-2.9);
 const seg=Array.from({length:6},(_,i)=>{const o=g.group(-4+i*1.6,0,.1);g.box(o,1.5,.5,.6,.2,g.mat(C.sky),0,.25,0);g.box(o,.18,.64,.74,.05,g.mat(C.steel),.74,.3,0);return o});
 g.label('Buried pipe',-3,0,1.6);const saved=g.label('',2.6,0,1.6);g.label('Homes',0,2.2,-2.9);
 const year=g.label('',0,0,3.9,'num none');
 let coins=0;
 const coin=(a,col)=>{const o=g.disc(1.7+(coins%4)*.7,.05+Math.floor(coins/4)*.18,2.8,.3,.15,col);coins++;if(a)g.hop(o)};
 const events=Array.from({length:YEARS},(_,y)=>a=>{
  year.set('Year '+(y+1),'num');const at=[1,4,2][y];
  if(c.rule==='cap'){coin(a,C.gold);const x=cross(g,-4+at*1.6,.62,.1,.6);if(a)g.hop(x);saved.set('Owner keeps');
   return c.owner==='public'?'Bills stay low for now. A repair waits, and a crack opens.':'Skipping a repair saves money. A crack opens unseen.'}
  if(c.rule==='checked'){const w=badge(g,'wrench',-4+at*1.6,1.1,.1,'green');if(!y)coin(a,C.gold);if(a)g.hop(seg[at]);saved.set('Owner keeps');
   return 'An inspector checks. The weak section is repaired in time.'}
  const o=seg[at];o.children[0].material=g.mat(C.gold);if(a)g.hop(o);coin(a,C.red);saved.set('Homes pay extra');
  return 'Sound pipe is replaced, because every pound spent earns a return.';
 });
 events.push(()=>r.sound?'The pipe is sound, and money is not spent just to earn a return.':c.rule==='cap'?'Bills looked fine, but the pipe is failing. Damage appears years later.':'The pipe is new, but households paid for work they did not need.');
 return steps(r,c.task?tasks.upkeep.solved(c,c):r.sound,'A '+(c.owner||'private')+' owner runs the only pipe. Watch repairs and money over three years.',events,1000);
}
function power(g,c){
 const r=grid(c),cols=[C.purple,C.cyan,C.pink];
 const homes=[-3,0,3].map(x=>house(g,x,2.6));g.label('Homes',0,0,4.3);
 const n=c.sellers==='many'?3:1;
 const plants=Array.from({length:n},(_,i)=>{const x=n===1?0:-3+i*3,o=g.group(x,0,-3.2);g.box(o,1.6,.9,1.1,.06,g.mat(cols[i]),0,.45,0);g.box(o,.3,.8,.3,.04,g.mat(C.steel),.45,1.2,0);return o});
 g.label(n===1?'One seller':'Several sellers',0,2.5,-3.2);
 const lines=(dz,col)=>{g.link([-4,dz],[4,dz],col,.22);for(const x of [-3,0,3]){g.link([x,dz],[x,2.1],col,.1)}for(const p of plants)g.link([p.position.x,-2.6],[p.position.x,dz],col,.1)};
 const events=[
  a=>{lines(-.6,C.night);g.label('Wires',-4.4,0,.3);return 'One network carries power to every home.'},
  a=>{if(c.wires==='two'){lines(.6,C.red);return 'A second network is built beside it. The cost is doubled.'}return 'No second network is dug up the same street.'},
  a=>{homes.forEach((h,i)=>{const dot=g.ball(h.position.x,2,2.6,cols[r.choice?[1,0,2][i]:0],.28);if(a)g.hop(dot)});
   return r.choice?'Each home picks a seller. The shared wires stay regulated.':'Every home must buy from the one seller.'},
 ];
 return steps(r,c.task?tasks.split.solved(c,c):r.choice&&!r.waste,'Wires are costly to copy. Sellers are not. Watch what gets built.',events,1100);
}
export const timeline=(g,c)=>c.task==='split'?power(g,c):water(g,c);
