// The same new load, spread or packed into one town, and two estimates that draw different boundaries.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
const CENTRES=5,BASE=3;
// A line carries 5 units, or 7 once upgraded. Each centre adds 1.
export function grid({layout='one',line='old'}){
 const towns={one:1,two:2,five:5}[layout],loads=Array.from({length:towns},(_,i)=>BASE+Math.floor(CENTRES/towns)+(i<CENTRES%towns?1:0));
 const cap=line==='new'?7:5,over=loads.some(l=>l>cap);
 return {towns,loads,cap,over};
}
export function estimate({boundary='computers',year='early'}){return {total:(boundary==='cooling'?4:3)+(year==='late'?1:0)}}
export const tasks={
 lines:{
  make:r=>({task:'lines',layout:'one',line:pick(r,['old','new']),show:['layout','line']}),
  q:()=>'Five new data centres each add one unit of load. Connect them all without overloading any town’s line.',
  solved:(s,c)=>!grid(c).over,
  answer:()=>({layout:'five',line:'old'}),
  why:()=>'The world total is the same each time. What matters is how much lands on each line and what it can carry.',
  real:'A global share cannot show the room on one local line.'},
 match:{
  make:r=>({task:'match',...pick(r,[{target:'cooling',when:'late'},{target:'computers',when:'late'},{target:'cooling',when:'early'}]),boundary:'computers',year:'early',show:['boundary','year']}),
  q:s=>'Another careful estimate covers '+(s.target==='cooling'?'computers and cooling':'computers only')+' for the '+(s.when==='late'?'later':'earlier')+' year. Make yours comparable.',
  solved:(s,c)=>c.boundary===s.target&&c.year===s.when,
  answer:s=>({boundary:s.target,year:s.when}),
  why:()=>'Two totals can differ without either being wrong. They compare only when they cover the same things and the same year.',
  real:'Check the boundary and the year before calling a figure mistaken.'},
};
export const miss={
 lines:(s,c)=>grid(c).towns===1?'All five centres landed on one town, and even an upgraded line cannot carry that load.'
  :'Three centres landed on one of two towns, which is more than the old line there can carry.',
 match:(s,c)=>c.boundary!==s.target?'Your estimate covers different equipment from theirs, so the gap mixes a boundary with any real difference.'
  :'The equipment matches, but the years differ, so the gap may only be growth between them.',
};
export const figures={town:{layout:'one',line:'old',show:['layout']}};
export const button='Switch them on';
export const settings=s=>shown([
 choices('layout','Centres placed',{one:'One town',two:'Two towns',five:'Five towns'}),
 choices('line','Town lines',{old:'As they are',new:'Upgraded'}),
 choices('boundary','Count',{computers:'Computers',cooling:'Plus cooling'}),
 choices('year','For',{early:'Earlier year',late:'Later year'}),
],s);
function towns(g,c){
 const r=grid(c),n=r.towns,X=i=>n===1?0:n===2?-2.4+i*4.8:-4+i*2;
 g.link([-4.6,-2.6],[4.6,-2.6],C.night,.2);
 const w=n===5?1.6:2.6;
 const lines=r.loads.map((_,i)=>{g.slab(X(i),.6,w,2.2,C.floor,.08);return g.link([X(i),-2.6],[X(i),-.4],C.steel,.28)});
 const world=g.group(-4.4,.08,3.2);g.box(world,.5,.45,.5,.03,g.mat(C.green),0,.22,0);
 g.label('World demand: tiny rise',-1.4,0,3.4);
 g.label('Local lines carry '+r.cap,0,0,-3.7);
 const tags=r.loads.map((_,i)=>g.label('',X(i),0,2.2,'num none'));
 const homes=r.loads.map((_,i)=>g.box(g.group(X(i),.08,1.2),.8,.6,.6,.05,g.mat(C.wood),0,.3,0));
 const events=[
  a=>{r.loads.forEach((l,i)=>{const count=l-BASE;for(let k=0;k<count;k++){const o=g.group(X(i)-(n===5?.3:.9)+(k%(n===5?2:3))*(n===5?.6:.9),.08,-.1+Math.floor(k/(n===5?2:3))*.6);g.box(o,.5,.5,.45,.04,g.mat(C.purple),0,.25,0);if(a)g.hop(o)}});return 'The same five centres are placed and switched on.'},
  a=>{r.loads.forEach((l,i)=>{tags[i].set(l+'','num');if(l>r.cap){lines[i].m.color.set(C.red);cross(g,X(i),.8,-1.4,.9).rotation.x=.9;if(a)g.shake(lines[i])}else lines[i].m.color.set(C.green)});return r.over?'A line is asked to carry more than it can.':'Every line stays within what it can carry.'},
  ()=>'The world total rose by the same small amount either way.',
 ];
 return steps(r,c.task?tasks.lines.solved(c,c):!r.over,'Each town already uses '+BASE+' units. Watch each local line.',events,1100);
}
function compare(g,c){
 const mine=estimate(c),theirs=estimate({boundary:c.target,year:c.when});
 g.slab(0,0,8.5,2,C.floor,.08);
 g.label('Yours',-2.2,0,2.3);g.label('Theirs',2.2,0,2.3);
 const stack=(x,boundary,year,a)=>{let y=.08;const add=(h,col)=>{const o=g.group(x,y,0);g.box(o,1.6,h-.05,1,.04,g.mat(col),0,h/2,0);y+=h;if(a)g.hop(o)};add(1.5,C.blue);if(boundary==='cooling')add(.7,C.cyan);if(year==='late')add(.7,C.gold)};
 g.label('<span style="color:'+C.blue+'">■</span> computers <span style="color:'+C.cyan+'">■</span> cooling <span style="color:'+C.gold+'">■</span> growth',0,0,-3.8);
 const tag=g.label('',0,0,3.9,'num none');
 const events=[
  a=>{stack(-2.2,c.boundary,c.year,a);return 'Your total covers what you chose to count.'},
  a=>{stack(2.2,c.target,c.when,a);return 'The other estimate, with its own boundary and year.'},
  ()=>{const ok=c.boundary===c.target&&c.year===c.when;tag.set(ok?'Comparable':'Not alike','num');return ok?'Same boundary, same year: now a gap would mean something.':'The two count different things, so their gap proves no error.'},
 ];
 return steps({mine,theirs},c.task?tasks.match.solved(c,c):true,'Two careful estimates. Watch what each one includes.',events,1100);
}
export const timeline=(g,c)=>c.task==='match'?compare(g,c):towns(g,c);
