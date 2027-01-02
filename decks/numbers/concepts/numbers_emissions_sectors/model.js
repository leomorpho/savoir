// A power station wired to its users, above a chart of sectors. Pure rules, then the wires.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
export const NAMES=['Power','Industry','Transport','Buildings'];
// Illustrative parts of one total. count 0: power stays at the station. 1: it is passed to the users.
export function sim({count=0}){return {bars:count?[0,42,30,28]:[34,25,26,15]}}
export const top=c=>{const b=sim(c).bars;return b.indexOf(Math.max(...b))};
const CASES=['cement kilns release CO2 from the raw material itself','jets leave contrails and nitrogen oxides high up'];
export const tasks={
 chart:{
  make:r=>{const want=pick(r,[0,1]);return {task:'chart',want,count:want?0:1,show:['count']}},
  q:s=>'Using the same data, you want a chart that puts '+(s.want?'industry':'electricity')+' first. How should electricity emissions be counted?',
  solved:(s,c)=>top(c)===c.want,
  answer:s=>({count:s.want}),
  why:s=>s.want?'Passing power emissions to users adds them to industry, which then comes first. Nothing in the air changes.':'Counted at the power station, electricity is the largest direct source. The charts differ only in where it is filed.',
  real:'Check where electricity is placed before picking a target.'},
 remain:{
  make:r=>({task:'remain',kind:pick(r,[0,1]),tool:0,show:['tool']}),
  q:s=>'Power stations go fully clean, yet '+CASES[s.kind]+'. Which kind of change reaches that part?',
  solved:(s,c)=>c.tool===c.kind+1,
  answer:s=>({tool:s.kind+1}),
  why:s=>s.kind?'Warming from contrails and nitrogen oxides happens at altitude, so clean power on the ground does not reach it.':'Part of cement’s CO2 comes out of the raw material, so the material or its chemistry has to change.',
  real:'Look beyond fuel CO2 for cement and aviation.'},
};
export const figures={wires:{count:0,show:['count']}};
export const button='Draw the chart';
export const settings=s=>shown([
 ['count','Power counted',[[0,'At the station'],[1,'At the users']]],
 options('tool','Change',['Cleaner power','New cement chemistry','Less warming aloft']),
],s);
const grow=(g,o,h,a)=>{const to=Math.max(h,.01);if(!a){o.scale.y=to;return}const from=o.scale.y;g.tween(700,q=>o.scale.y=from+(to-from)*q)};
const column=(g,x,z,col)=>{const o=g.group(x,.1,z);g.box(o,1.3,1,1,.04,g.mat(col),0,.5,0);o.scale.y=.01;return o};
export function timeline(g,c){
 if(c.task==='remain')return remain(g,c);
 const r=sim(c),X=i=>-3.6+i*2.4,H=.07;
 g.box(g.group(-3.6,0,-3.6),1.8,1,1.2,.08,g.mat(C.steel),0,.5,0);
 g.box(g.group(-4,0,-3.6),.35,1.8,.35,.08,g.mat(C.dark),0,.9,0);
 g.label('Power station',-2.9,0,-5.4);
 for(const i of [1,3]){g.box(g.group(X(i),0,-3.6),1.2,.8,1,.06,g.mat(C.wood),0,.4,0);g.link([-2.7,-3.6+(i-2)*.3],[X(i)-.6,-3.6+(i-2)*.3],C.mute,.07)}
 const smoke=Array.from({length:4},(_,i)=>g.ball(-4,2.3+i*.1,-3.6+i*.25,C.grey,.3));
 const cols=NAMES.map((n,i)=>{g.label(n,X(i),0,2.4+(i%2)*.9);return column(g,X(i),.8,i?C.sky:C.gold)});
 const events=[
  a=>{sim({count:0}).bars.forEach((v,i)=>grow(g,cols[i],v*H,a));return 'Fuel burned at the station releases the smoke.'},
  a=>{
   if(!c.count){smoke.forEach(o=>{if(a)g.hop(o)});return 'This chart files that smoke under power.'}
   smoke.forEach((o,i)=>{const to=[X(i%2?3:1),2+i*.1,-3.6];if(a)g.move(o,to,700,.8);else o.position.set(...to)});
   r.bars.forEach((v,i)=>grow(g,cols[i],v*H,a));
   return 'This chart passes the smoke down the wires to users.';
  },
 ];
 const ok=c.task?tasks.chart.solved(c,c):true;
 events.push(()=>NAMES[top(c)]+' ranks first. The air holds the same gas.');
 return steps(r,ok,'One power station, several users, one sector chart.',events,1200);
}
// A clean power station, and a source it does not reach.
function remain(g,c){
 const jet=c.kind===1;
 g.slab(-3.2,0,2.6,2.2,C.mint,.15);g.box(g.group(-3.2,0,0),1.6,1,1.2,.08,g.mat(C.green),0,.6,0);
 g.label('Clean power',-3.2,0,2.4);g.label(jet?'Jet':'Cement kiln',2.6,0,2.4);
 g.link([-2,0],[1.2,0],C.mute,.1);
 const y=jet?3:0;
 const body=g.group(2.6,y,0);
 g.box(body,jet?2.2:1.6,jet?.45:1.2,jet?.45:1.2,.2,g.mat(C.steel),0,.6,0);
 if(jet)g.box(body,.5,.1,2.4,.04,g.mat(C.steel),0,.6,0);
 const puffs=Array.from({length:4},(_,i)=>g.ball(jet?1-i*.7:2.6+(i%2)*.4,jet?3.6:1.8+i*.45,0,jet?C.white:C.grey,.32));
 const events=[
  a=>{puffs.forEach(o=>{if(a)g.hop(o)});return jet?'High up, the jet leaves contrails and other gases.':'The kiln releases CO2 from the stone, not only fuel.'},
  a=>{
   if(c.tool===c.kind+1){puffs.forEach(o=>{if(a)g.tween(700,q=>o.scale.setScalar(1-.8*q));else o.scale.setScalar(.2)});return jet?'A change aimed at effects aloft reaches this warming.':'Changing the chemistry reaches the raw-material CO2.'}
   return c.tool===0?'Cleaner power changes nothing here.':'That change is aimed at a different source.';
  },
 ];
 const ok=tasks.remain.solved(c,c);
 events.push(()=>ok?'The change reaches the part clean power missed.':'This part of the warming is still there.');
 return steps(c,ok,'Power is already clean. What remains?',events,1200);
}
export const miss={
 chart:(s,c)=>(c.count?'Passing power emissions to users empties the power bar, so industry ranks first instead.':'With power counted at the station, electricity ranks first, not industry.'),
 remain:(s,c)=>c.tool===0?'Cleaner power does not reach this part, because it does not come from making electricity.'
  :'That change targets the other source. Look at where this warming actually arises.',
};
