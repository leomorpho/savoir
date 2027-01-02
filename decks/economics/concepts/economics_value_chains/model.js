// A phone built from parts of three countries and assembled in a fourth. Pure rules, then the map of parts.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
export const PARTS=['Chip','Screen','Design'];
const VALUE=[45,30,15],ASSEMBLY=10,SITES=['Country D','Country E'];
// Illustrative values that add to a $100 phone. site: where final assembly happens. method: what the trade record credits.
export function sim({site=0,sole=0,second=0,stop=true}){
 const factory=VALUE.reduce((a,b)=>a+b,ASSEMBLY);
 const halted=stop&&second!==sole+1;
 return {factory,record:factory,added:ASSEMBLY,halted,site};
}
export const tasks={
 exposure:{
  make:r=>{const sole=pick(r,[0,1,2]);return {task:'exposure',sole,site:0,second:0,show:['site','second']}},
  q:s=>'The '+PARTS[s.sole].toLowerCase()+' has a single maker in one country, and that maker stops. Which change keeps phones being finished?',
  goals:[{t:'phones keep being finished when the sole maker stops',ok:c=>!sim(c).halted}],
  solved:(s,c)=>!sim(c).halted,
  answer:s=>({second:s.sole+1}),
  why:s=>'Moving assembly changes the shipping label, not where the '+PARTS[s.sole].toLowerCase()+' comes from. A second maker of that part removes the bottleneck.',
  real:'A cheap part with one maker can matter more than a dear one with many.'},
 credit:{
  make:r=>({task:'credit',site:pick(r,[0,1]),sole:pick(r,[0,1,2]),guess:0,show:['guess']}),
  q:s=>'Final assembly in '+SITES[s.site]+' ships a $100 phone, adding $10 of work to $90 of imported parts. How much of the value did '+SITES[s.site]+' itself add?',
  solved:(s,c)=>c.guess===1,
  answer:()=>({guess:1}),
  why:()=>'The record books the whole $100 as an export, but the country added only the assembly. The rest was made elsewhere.',
  real:'Value-added figures spread the credit out, although they are estimates.'},
};
export const figures={move:{site:0,sole:0,second:0,stop:false,show:['site']}};
export const button='Build the phone';
export const settings=s=>shown([
 options('site','Assembly',SITES),
 options('second','Second maker of',['Nothing',...PARTS]),
 options('guess','Assembly added',['Choose','$10','$55','$100']),
],s);
const colours=[C.cyan,C.pink,C.gold];
export function timeline(g,c){
 const r=sim({...c,stop:c.task==='exposure'}),solving=c.task;
 const HX=[-4,-2,0],site=c.site?3.9:2.1,SZ=1.2;
 HX.forEach((x,i)=>{
  g.slab(x,-3,1.6,1.5,C.mist,.12);
  g.box(g.group(x,.12,-3),.8,.35,.8,.05,g.mat(colours[i]),0,.18,0);
  g.label(PARTS[i],x,0,-4.6);
 });
 [2.1,3.9].forEach((x,i)=>{
  g.slab(x,SZ,1.6,1.9,i===c.site?C.mint:C.floor,.12);
  g.label(i?'E':'D',x,0,SZ+1.9);
 });
 if(c.second){const x=HX[c.second-1];g.box(g.group(x,.12,-1.4),.7,.3,.7,.05,g.mat(colours[c.second-1]),0,.15,0);g.label('Second',x,0,-.4)}
 const export_=g.label('',0,0,5.8,'num none');
 const phone=g.group(site,.14,SZ);
 const move=(o,to,a)=>{if(a)g.move(o,to,700,.9);else o.position.set(...to)};
 const pieces=[];
 const events=PARTS.map((name,i)=>a=>{
  const blocked=solving==='exposure'&&i===c.sole;
  if(blocked){
   for(const dz of [-.5,.5])g.box(g.group(HX[i],.6,-3),1.3,.14,.16,.03,g.mat(C.red),0,0,0).rotation.y=dz>0?.7:-.7;
   if(c.second!==i+1)return name+': its only maker stops. No part leaves.';
  }
  const from=blocked?[HX[i],.14,-1.4]:[HX[i],.14,-3];
  const o=g.group(...from);g.box(o,.8,.3,.8,.05,g.mat(colours[i]),0,.15,0);
  move(o,[site,.14+pieces.length*.34,SZ],a);pieces.push(o);
  return blocked?name+' arrives from the second maker.':name+' travels to assembly. It was made elsewhere.';
 });
 events.push(a=>{
  if(r.halted)return 'Assembly cannot finish a phone with a part missing.';
  const cap=g.group(site,.14+pieces.length*.34,SZ);g.box(cap,.95,.16,.95,.04,g.mat(C.purple),0,.08,0);
  export_.set((c.site?'E':'D')+' exports '+money(r.record),'num');export_.at(site-1,0,5.8);
  return 'The last country ships it. The record books the whole price to it.';
 });
 const ok=solving==='exposure'?!r.halted:solving==='credit'?tasks.credit.solved(c,c):true;
 events.push(()=>solving==='exposure'?(ok?'A second maker keeps phones coming.':'A missing part still halts the phone.'):
  solving==='credit'?(ok?'The country added $10; the record shows $100.':'The record is not what the country added.'):
  'The export bar moves with assembly. The parts stay where they are made.');
 return steps(r,ok,'Three parts start in different places. Assembly is in '+(c.site?'E':'D')+'.',events,1000);
}
export const miss={
 exposure:(s,c)=>'Moving assembly leaves the '+PARTS[c.sole].toLowerCase()+' with its one maker. With that maker stopped, the phone still cannot be finished.'
   +(c.second?' Another part’s second maker does not help.':''),
 credit:(s,c)=>c.guess===0?'No amount was chosen. Separate the assembly work from the parts that arrived from elsewhere.'
  :c.guess===2?'$55 mixes parts into the answer. The country only assembled: the chip, screen and design were made elsewhere.'
  :'$100 is the whole factory price the record books. Most of it was made in other countries before assembly.',
};
