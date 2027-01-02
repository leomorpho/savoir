// A furniture town loses its plant while jobs grow far away. Pure rules, then ten years on a map.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const PEOPLE=8;
// Illustrative. tied: home owners with narrow skills, or a costly move. Who can still leave or switch?
export function sim({tied=true,lost=6}){
 const leave=tied?1:4,found=tied?0:2,idle=lost-leave-found;
 return {leave,found,idle:Math.max(0,idle),slow:tied};
}
// sells: 0 only the goods that now face imports, 1 also machines to the rising exporter, 2 only buys cheaper goods.
export function balance({sells=0,lost=4}){
 const gained=sells===1?lost:0;
 return {gained,net:gained-lost};
}
export const tasks={
 forecast:{
  make:r=>({task:'forecast',tied:pick(r,[true,false]),lost:pick(r,[6,7]),guess:0,show:['guess']}),
  q:s=>'Imports close a town’s main plant while jobs grow far away. Its workers '+(s.tied?'own homes there, care for relatives and have narrow skills.':'rent, move often and have skills many industries want.')+' What is the most reasonable forecast for the town?',
  solved:(s,c)=>c.guess===(c.tied?1:2),
  answer:s=>({guess:s.tied?1:2}),
  why:s=>s.tied?'Homes, ties and narrow skills make moving and switching costly, so most stay and employment can remain low for years.':'Low costs of moving and switching let many find other work, so the damage is likely to be shorter.',
  real:'Check what a place makes, how exposed it is and how easily workers can switch.'},
 sells:{
  make:r=>({task:'sells',lost:pick(r,[3,4,5]),sells:0,show:['sells']}),
  q:s=>'A rising exporter takes '+s.lost+' thousand furniture jobs from a country. What else would the country have to sell to that exporter for total jobs to stay roughly even?',
  solved:(s,c)=>c.sells===1,
  answer:()=>({sells:1}),
  why:()=>'Selling the exporter machines creates jobs elsewhere that can offset the lost ones, even though the people and places differ.',
  real:'Research suggests Germany’s job numbers came out roughly even for a reason like this.'},
};
export const figures={town:{tied:true,lost:6,show:['tied']}};
export const button='Watch ten years';
export const settings=s=>shown([
 toggle('tied','Moving','Easy','Costly'),
 options('guess','The town',['Choose','Stays low for years','Recovers faster','Everyone leaves']),
 options('sells','Sells to it',['Furniture only','Machines too','Nothing more']),
],s);
export function timeline(g,c){
 if(c.task==='sells')return trade(g,c);
 const r=sim(c),lost=c.lost||6;
 g.slab(-3,0,3.8,4.4,C.mist,.12);g.slab(3.4,0,3.2,4.4,C.mint,.12);
 g.label('Furniture town',-3,0,-3.4);g.label('Growing region',3.4,0,-3.4);
 const plant=g.group(-3,.12,-1.4),walls=g.mat(C.wood);g.box(plant,2.2,.9,1,.08,walls,0,.45,0);
 for(const x of [-.6,.4])g.box(plant,.3,.6,.3,.06,g.mat(C.brown),x,1.15,0);
 const spot=i=>[-4.3+(i%4)*.85,.12,.3+Math.floor(i/4)*1];
 const dots=Array.from({length:PEOPLE},(_,i)=>g.person(spot(i)[0],spot(i)[2],C.purple));
 dots.forEach(p=>p.scale.setScalar(.7));
 const year=g.label('Year 0',0,0,3.9,'num');
 const move=(a,o,to)=>{if(a)g.move(o,to,700,1.1);else o.position.set(...to)};
 const events=[
  a=>{if(a)g.tint(walls,C.off);else walls.color.set(C.off);
   dots.slice(0,lost).forEach(p=>p.m.color.set(C.grey));year.set('Year 1','num');
   return 'Imported furniture takes the orders, and the plant closes.'},
  a=>{
   for(let i=0;i<r.leave;i++)move(a,dots[i],[2.4+i*.65,.12,.5]);
   year.set('Year 3','num');
   return r.slow?'Moving is costly. Few leave for the growing region.':'Moving is easier, and many workers leave for new jobs.';
  },
  a=>{
   for(let i=r.leave;i<r.leave+r.found;i++)dots[i].m.color.set(C.green);
   year.set('Year 10','num');
   return r.slow?'Most of those who stayed still have no new work.':'Some switch to other work without moving.';
  },
 ];
 const ok=c.task?tasks.forecast.solved(c,c):true;
 events.push(()=>(r.idle?r.idle+' of '+lost+' are still without work after ten years.':'The town has recovered most of its work.')+(c.task&&!ok?' The forecast missed.':''));
 return steps(r,ok,c.tied?'Grey figures lost their jobs. Costs of moving are high.':'Grey figures lost their jobs. Moving is easy.',events,1300);
}
// Two industries as job towers: furniture shrinks, machines grow only if the exporter buys them.
function trade(g,c){
 const r=balance(c),lost=c.lost;
 const cube=(x,y,col)=>{const o=g.group(x,y,0);g.box(o,1.2,.55,1,.05,g.mat(col),0,.28,0);return o};
 const fur=Array.from({length:lost},(_,i)=>cube(-2.6,i*.6,C.wood));
 g.label('Furniture jobs',-2.6,0,1.8);g.label('Machine jobs',2.6,0,1.8);
 g.slab(2.6,0,2,1.6,C.floor,.06);
 const net=g.label('',0,0,3.6,'num none');
 const events=[
  a=>{fur.forEach(o=>{if(a)g.tween(600,q=>o.scale.setScalar(1-.97*q));else o.visible=false});return 'Imports take the furniture jobs.'},
  a=>{
   for(let i=0;i<r.gained;i++){const o=cube(2.6,a?4+i*.6:i*.6,C.cyan);if(a)g.move(o,[2.6,.06+i*.6,0],600)}
   return c.sells===1?'The exporter buys machines, so machine jobs grow.':c.sells===2?'Cheaper goods help buyers, but make no new jobs here.':'Nothing else is sold to the exporter.';
  },
  a=>{net.set('Total '+(r.net?r.net+' thousand':'about even'),'num');return r.net?'The loss is not offset.':'Gains in one industry match losses in another.'},
 ];
 const ok=tasks.sells.solved(c,c);
 events.push(()=>ok?'Total jobs are about even, yet the furniture town still lost.':'Total jobs fall: nothing new is sold to the exporter.');
 return steps(r,ok,'A rising exporter enters. Watch jobs in two industries.',events,1200);
}
export const miss={
 forecast:(s,c)=>!c.guess?'No forecast chosen. Think about what stops these workers from moving or switching.'
  :c.guess===3?'Moving costs something for everyone, and not all leave. Look at homes, ties and skills to judge the town.'
  :c.tied?'Homes, relatives and narrow skills keep most in place, so quick recovery is unlikely here.':'These workers rent, move often and switch easily, so a decade of low employment is less likely.',
 sells:(s,c)=>c.sells===2?'Cheaper imports help shoppers but do not employ the lost furniture workers, so the total still falls.'
  :'Without anything new to sell the exporter, furniture losses are not matched by gains anywhere.',
};
