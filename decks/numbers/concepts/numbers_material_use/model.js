// A town filling with long-lasting stock, material per dollar against total, and imports that hide a pile.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const PLOTS=15;
// Yearly new steel: building empty plots, then replacing worn pieces.
export function town({stage=0}){
 const built=[0,4,9,15,15][stage],flow=[1,4,5,2,2][stage];
 return {built,flow};
}
export function total({growth='slow',need='much'}){
 const t=(growth==='fast'?1.5:1.1)*(need==='slight'?.9:.6);
 return {total:Math.round(t*100),up:t>1};
}
export function trade({goods='same',count='home'}){
 const made=goods==='same'?6:3,home=1;
 return {home,abroad:made-home,seen:count==='all'?made:home,planet:made};
}
export const tasks={
 rise:{
  make:r=>({task:'rise',...pick(r,[{growth:'slow',need:'much'},{growth:'fast',need:'much'},{growth:'slow',need:'slight'}]),show:['growth','need']}),
  q:()=>'Make the total material use rise, even though each dollar of output needs less than before.',
  solved:(s,c)=>total(c).up,
  answer:()=>({growth:'fast',need:'slight'}),
  why:()=>'The total is output times need per dollar. If output grows faster than the need shrinks, the total rises.',
  real:'A better ratio is not the same as a smaller pile.'},
 imports:{
  make:r=>({task:'imports',...pick(r,[{goods:'same',count:'home'},{goods:'fewer',count:'home'},{goods:'same',count:'all'}]),show:['goods','count']}),
  q:()=>'A country has moved its smelting abroad. Record what it really uses, and make the planet’s use fall.',
  solved:(s,c)=>c.count==='all'&&c.goods==='fewer',
  answer:()=>({goods:'fewer',count:'all'}),
  why:()=>'Imports carry materials with them. Only a count that includes them shows it, and only buying less shrinks the pile here.',
  real:'A saving on home territory may only be a move.'},
};
export const miss={
 rise:(s,c)=>c.growth==='slow'?'Output grew too slowly to outrun the falling need per dollar, so the total went down.'
  :'Need per dollar fell sharply enough to outweigh the extra output, so the total went down.',
 imports:(s,c)=>c.count!=='all'?'Only home smelting was counted. The material in imported goods is invisible, whatever the planet uses.'
  :'The count now shows the imports, but the country still buys as much, so the planet’s pile is unchanged.',
};
export const figures={town:{stage:1,show:['stage']}};
export const button='Build the town';
export const settings=s=>shown([
 ['stage','Time in the town',[[1,'Early'],[2,'Building'],[3,'Built'],[4,'Later']]],
 choices('growth','Output grows',{slow:'A little',fast:'A lot'}),
 choices('need','Need per dollar',{slight:'Bit lower',much:'Much lower'}),
 choices('goods','Goods bought',{same:'Same',fewer:'Fewer'}),
 choices('count','Count',{home:'Home only',all:'Plus imports'}),
],s);
function building(g,c){
 const r=town(c);
 const plot=i=>[-4.4+(i%5)*1.2,-2+Math.floor(i/5)*1.3];
 for(let i=0;i<PLOTS;i++)g.slab(...plot(i),1,1.05,C.floor,.06);
 g.label('Town',-2,0,2.4);g.label('New steel a year',3.5,0,2.4);
 const tag=g.label('',3.5,0,-3,'num none');
 let have=0,pile=[];
 const events=Array.from({length:c.stage},(_,k)=>a=>{
  const now=town({stage:k+1});
  while(have<now.built){const [x,z]=plot(have++),o=g.group(x,.06,z);g.box(o,.7,.65,.7,.05,g.mat(C.wood),0,.32,0);if(a)g.hop(o)}
  pile.forEach(o=>g.remove(o));
  pile=Array.from({length:now.flow},(_,i)=>{const o=g.group(3.5,.08+i*.42,0);g.box(o,1.6,.36,.8,.03,g.mat(C.steel),0,.18,0);if(a)g.hop(o);return o});
  tag.set(now.flow+' units','num');
  return ['Few homes stand. Steel goes into the first ones.','Homes and rail go up fast, and the yearly pile swells.','The plots are full. Steel now mainly replaces wear.','Years later, the stock stands and the pile stays small.'][k];
 });
 return steps(r,true,'Homes last for years. Watch the yearly pile as plots fill.',events,1000);
}
function ratio(g,c){
 const r=total(c);
 g.slab(0,0,9.6,2,C.floor,.08);
 g.label('Per dollar',-3.2,0,2.3);g.label('Dollars',0,0,2.3);g.label('Total',3.2,0,2.3);
 const col=(x,v,colour,a)=>{const h=v*.022,o=g.group(x,.08,0);g.box(o,1.5,h,1,.04,g.mat(colour),0,h/2,0);if(a)g.tween(500,q=>o.scale.y=q||.001)};
 const rail=g.group(0,.08+100*.022,.6);g.box(rail,9.2,.07,.07,.02,g.mat(C.mute),0,0,0);
 g.label('Grey line: before',0,0,-3.9);
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{col(-3.2,c.need==='slight'?90:60,C.cyan,a);return 'Each dollar now needs '+(c.need==='slight'?'a bit':'much')+' less material.'},
  a=>{col(0,c.growth==='fast'?150:110,C.purple,a);return 'Output has grown '+(c.growth==='fast'?'a lot.':'a little.')},
  a=>{col(3.2,r.total,r.up?C.red:C.green,a);tag.set(r.up?'Total up':'Total down','num');return r.up?'More dollars outrun the smaller need. Total use rose.':'The smaller need outweighs growth. Total use fell.'},
 ];
 return steps(r,c.task?tasks.rise.solved(c,c):true,'Each column is set against the same grey line, the level before.',events,1100);
}
function ships(g,c){
 const r=trade(c);
 g.slab(-2.8,0,4,3,C.mint,.08);g.slab(2.8,0,4,3,C.mist,.08);
 g.label('Home',-2.8,0,2.4);g.label('Abroad',2.8,0,2.4);
 const tag=g.label('',0,0,3.9,'num none');
 const cube=(x,i,col,a)=>{const o=g.group(x-.8+(i%3)*.8,.08,-.6+Math.floor(i/3)*.9);g.box(o,.65,.55,.65,.06,g.mat(col),0,.28,0);if(a)g.hop(o);return o};
 const events=[
  a=>{cube(-2.8,0,C.steel,a);for(let i=0;i<r.abroad;i++)cube(2.8,i,C.steel,a);return 'Goods bought here are mostly smelted and made abroad.'},
  a=>{g.link([2.4,-2.1],[-2.4,-2.1],C.blue,.18);g.label('Imports',0,0,-2.9);return 'The goods are shipped home, and their material with them.'},
  ()=>{tag.set('Recorded: '+r.seen,'num');return c.count==='home'?'The record shows only '+r.home+', though '+r.planet+' were used up.':'The record shows all '+r.planet+' that its buying used.'},
 ];
 return steps(r,c.task?tasks.imports.solved(c,c):true,'Each cube is material used to make what this country buys.',events,1100);
}
export const timeline=(g,c)=>c.task==='rise'?ratio(g,c):c.task==='imports'?ships(g,c):building(g,c);
