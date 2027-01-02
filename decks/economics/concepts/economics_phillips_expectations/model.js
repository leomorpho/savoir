// A curve of jobs against price rises that moves up as people learn to expect inflation. Pure rules, then the plane.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,numbers} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative. A surprise adds jobs for one round; once expected, it does not.
export function sim({expected=2,infl=4}){
 const surprise=infl-expected;
 return {surprise,jobs:Math.max(-2,Math.min(2,surprise/2)),next:infl};
}
export const tasks={
 hot:{
  make:r=>{const expected=pick(r,[2,4,6]);return {task:'hot',expected,infl:expected,show:['infl']}},
  q:s=>'Workers and firms expect '+s.expected+'% inflation. What actual rate would lift jobs with a surprise of two points?',
  solved:(s,c)=>c.infl===c.expected+2,
  answer:s=>({infl:s.expected+2}),
  why:s=>'Only the part above what was expected adds jobs. Once '+(s.expected+2)+'% is expected, keeping the boost needs still faster inflation.',
  real:'Trust in a central bank keeps expectations steady, which lowers the cost of ending inflation.'},
 cause:{
  make:r=>({task:'cause',cause:pick(r,[0,1]),tool:0,show:['tool']}),
  q:s=>s.cause?'Prices rise because spending outruns what the economy can make. Which action goes to the cause?':'Prices rise because jammed ports hold up goods, and nothing suggests the rise is becoming a habit. Which action goes to the cause?',
  solved:(s,c)=>c.tool===(c.cause?1:2),
  answer:s=>({tool:s.cause?1:2}),
  why:s=>s.cause?'Higher rates curb spending, which is the source here. Clearing ports would not change how much people spend.':'Rates cannot move goods through a port. They can cost jobs while leaving the cause in place.',
  real:'Demand and supply usually mix, and a supply shock can still justify rates if it threatens to become a habit.'},
};
export const figures={shift:{expected:2,infl:4,show:['expected']}};
export const button='Heat the economy';
export const settings=s=>shown([
 ['expected','Expected inflation',[[2,'Low'],[6,'High']]],
 numbers('infl','Inflation',[2,4,6,8]),
 options('tool','Policy',['Wait','Raise rates','Clear ports']),
],s);
// Right means more jobs, back means faster prices. The curve slopes: more jobs, faster prices.
const X=j=>j*2,Z=p=>3.2-(p-1)*.65;
function curve(g,expected,col){
 const o=g.group(0,0,0);
 for(let j=-2;j<=2;j+=.25){const b=g.group(X(j),.05,Z(expected+j*2),o);g.box(b,.22,.14,.22,.04,g.mat(col),0,0,0)}
 return o;
}
export function timeline(g,c){
 if(c.task==='cause')return cause(g,c);
 const r=sim(c),expected=c.expected;
 g.link([-4.6,3.7],[4.6,3.7],C.mute,.08);g.link([-4.6,3.7],[-4.6,-4.4],C.mute,.08);
 g.label('More jobs →',2.8,0,4.6);g.label('Faster prices',-3.4,0,-4.9);
 const line=curve(g,expected,C.sky);
 const ball=g.ball(0,.4,Z(expected),C.gold,.4);
 const state=g.label('',2.1,0,-5.2,'num none');
 const move=(a,o,to,ms=900)=>{if(a)g.move(o,to,ms,.4);else o.position.set(...to)};
 const events=[
  a=>'Normal jobs, and everyone expects '+expected+'% inflation.',
  a=>{move(a,ball,[X(r.jobs),.4,Z(c.infl)]);return r.surprise>0?'Prices rise faster than expected, so firms hire more.':r.surprise<0?'Prices rise slower than expected, so jobs fall.':'Nothing surprises anyone, so jobs stay normal.'},
  a=>{
   move(a,line,[0,0,Z(c.infl)-Z(expected)]);
   state.set('Now expects '+c.infl+'%','num');
   return 'People learn to expect '+c.infl+'%, and the whole curve shifts.';
  },
  a=>{move(a,ball,[0,.4,Z(c.infl)]);return 'Jobs drift back to normal at the new inflation rate.'},
 ];
 const ok=c.task?tasks.hot.solved(c,c):r.surprise>0;
 events.push(()=>r.surprise>0?(ok?'The jobs boost lasted only while it was a surprise.':'Jobs rose, but not by the surprise asked for.'):'No surprise, no extra jobs.');
 return steps(r,ok,'The curve shows the trade-off for expected inflation.',events,1200);
}
// Goods flow from ship to shop through a port. Either the port jams or spending floods the shop.
function cause(g,c){
 const demand=c.cause===1;
 g.slab(-4,0,2.4,2,C.sky,.12);g.slab(0,0,2,2,C.mist,.12);g.slab(4,0,2.4,2,C.mint,.12);
 g.label('Ships',-4,0,-2.3);g.label('Port',0,0,-2.3);g.label('Shoppers',4,0,-2.3);
 const goods=Array.from({length:5},(_,i)=>{const o=g.group(demand?-4+i*.9:-4+i*.35,.12,0);g.box(o,.5,.5,.5,.05,g.mat(C.wood),0,.25,0);return o});
 const buyers=Array.from({length:demand?5:2},(_,i)=>{const p=g.person(3.3+i*.4,.3+(i%2)*.4,C.purple);p.scale.setScalar(.55);return p});
 const jam=demand?null:g.box(g.group(0,0,0),.25,1.2,1.8,.05,g.mat(C.red),0,.7,0);
 const price=g.label('Prices rising',0,0,3,'num bad');
 const events=[
  a=>{if(demand){buyers.forEach(p=>{if(a)g.hop(p)});return 'Spending runs ahead of what the economy can make.'}if(a)g.shake(goods[4].parent);return 'Goods wait at a jammed port.'},
  a=>{
   if(c.tool===1){buyers.forEach((p,i)=>{if(i>1&&demand){p.visible=false}else p.m.color.set(C.grey)});return demand?'Higher rates cool spending, so demand falls back.':'Higher rates cool spending, but the port stays jammed.'}
   if(c.tool===2){if(jam){if(a)g.tween(500,q=>jam.position.y=.7+2*q);else jam.position.y=2.7;return 'The port clears, and goods can move.'}return 'Nothing is jammed, so clearing ports changes nothing.'}
   return 'Nothing is done yet.';
  },
  a=>{
   const fixed=tasks.cause.solved(c,c);
   if(fixed&&!demand)goods.forEach((o,i)=>{if(a)g.move(o,[3+i*.4,.12,-.4],700,.6);else o.position.set(3+i*.4,.12,-.4)});
   price.set(fixed?'Pressure eases':'Still rising','num '+(fixed?'':'bad'));
   return fixed?'The cause is removed, and price pressure eases.':'The cause is still there, and prices keep rising.';
  },
 ];
 const ok=tasks.cause.solved(c,c);
 events.push(()=>ok?'The remedy matched the cause.':'The remedy missed the cause of the price rise.');
 return steps(c,ok,'Prices are rising. First find out why.',events,1200);
}
export const miss={
 hot:(s,c)=>c.infl===c.expected?'Inflation equal to what is expected surprises nobody, so jobs do not rise.'
  :c.infl<c.expected?'Inflation below what is expected is a surprise in the wrong direction: jobs fall.'
  :'Jobs rise, but this surprises them by more than two points. The question asks for two.',
 cause:(s,c)=>c.tool===0?'Waiting changes nothing at the source, so price pressure continues.'
  :c.cause?'Clearing ports does nothing about too much spending, which is what pushes prices here.':'Rates curb spending but cannot unclog a port, so goods stay stuck.',
};
