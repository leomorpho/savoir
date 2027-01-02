// Luck streaks among many funds, a fair benchmark, and the active group as one slice of the market.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers} from '../../../../cards/steps.js';
import {rng} from '../../../../cards/rng.js';
import {pick} from '../../kit.js';
const YEARS=3;
// Coin flips: each year half of the remaining winners keep winning.
export function luck({pool=8}){const left=[pool];for(let i=0;i<YEARS;i++)left.push(left[i]/2);return {left,winners:left[YEARS]}}
export function test({tilt=3,fee=1,bench='market',fees=false}){
 const market=6,fund=market+tilt-(fees?fee:0),mark=market+(bench==='tilted'?tilt:0),gap=fund-mark;
 return {fund,mark,gap,fair:bench==='tilted'&&fees};
}
export function group({research='same',fees=true}){
 const gross=6,fee=fees?1:0,swing=research==='better'?2:1;
 return {a:gross+swing-fee,b:gross-swing-fee,active:gross-fee,index:gross};
}
export const tasks={
 test:{
  make:r=>({task:'test',tilt:pick(r,[2,3]),bench:'market',fees:false,show:['bench','fees']}),
  q:()=>'A fund tilted to cheap, profitable firms looks like it beats the market. Set up a fair test of its manager.',
  solved:(s,c)=>test(c).fair,
  answer:()=>({bench:'tilted',fees:true}),
  why:()=>'Compare with a benchmark that has the same tilts, and count what you keep after fees. Here the apparent edge disappears.',
  real:'Even a fair comparison stays uncertain when the record is short.'},
 group:{
  make:r=>({task:'group',research:pick(r,['same','better']),fees:true,show:['research','fees']}),
  q:()=>'Let the active managers as a group keep as much as index holders do.',
  solved:(s,c)=>group(c).active>=group(c).index,
  answer:()=>({fees:false}),
  why:()=>'Together they hold the market, so before costs they match it. Better research moves money between them; only costs hold the group back.',
  real:'A few managers can still be skilled. Finding them in advance is the hard part.'},
};
export const miss={
 test:(s,c)=>c.bench==='market'?'The broad market does not share the fund’s tilts, so the gap may be those exposures and not the manager’s picking.'
  :'The benchmark matches, but fees were left out. The fund’s return before fees is not what an owner keeps.',
 group:(s,c)=>c.research==='better'?'Better research widened the gap between managers, yet the group average stayed the same. Fees still leave it behind.'
  :'The group holds the market’s gross return and then pays its fees, so it ends below the index holders.',
};
export const figures={flips:{pool:8,show:['pool']}};
export const button='Run the years';
export const settings=s=>shown([
 numbers('pool','Funds flipping coins',[8,64]),
 choices('bench','Compare with',{market:'Broad market',tilted:'Same tilts'}),
 choices('fees','Returns',{false:'Before fees',true:'After fees'}).map((v,i)=>i===2?v.map(([k,t])=>[k==='true',t]):v),
 choices('research','Research',{same:'As now',better:'Much better'}),
],s);
function flips(g,c){
 const {left,winners}=luck(c),n=c.pool,cols=8,rows=n/8,gap=1.05;
 const r=rng(7),order=Array.from({length:n},(_,i)=>i).sort(()=>r()-.5);
 const dots=order.map(i=>g.disc((i%cols-3.5)*gap,0,(Math.floor(i/cols)-(rows-1)/2)*.8,.32,.2,C.blue));
 const tag=g.label(n+' funds',0,0,-4.2,'num');g.label('Blue: won every year so far',0,0,4.3);
 const events=Array.from({length:YEARS},(_,y)=>a=>{
  dots.slice(left[y+1],left[y]).forEach(o=>{o.m.color.set(C.grey);if(a)g.hop(o)});
  tag.set(left[y+1]+(left[y+1]>1?' streaks':' streak'),'num');
  return 'Year '+(y+1)+': by chance, half of those still ahead fall behind.';
 });
 events.push(()=>winners+(winners>1?' funds have':' fund has')+' a three-year streak with no skill at all.'+(n>8?' More funds, more streaks.':''));
 return steps({winners},true,'Every fund here is pure luck. Watch how many still look good.',events,1000);
}
const col=(g,x,h,colour,k=.42)=>{const o=g.group(x,.08,0);g.box(o,1.5,h*k,1.1,.05,g.mat(colour),0,h*k/2,0);return o};
function testing(g,c){
 const r=test(c);
 g.slab(0,0,8,1.8,C.floor,.08);
 g.label('Fund',-2,0,2);g.label('Benchmark',2,0,2);
 const tag=g.label('',0,0,3.7,'num none');
 const events=[
  a=>{const o=col(g,-2,r.fund,C.purple);if(a)g.hop(o);return c.fees?'The fund’s return, after its fee.':'The fund’s return, before its fee is taken.'},
  a=>{const o=col(g,2,r.mark,C.steel);if(a)g.hop(o);return c.bench==='tilted'?'The benchmark holds the same kinds of firms.':'The benchmark is the broad market, with no tilts.'},
  a=>{const rail=g.group(0,.08+r.mark*.42,.68);g.box(rail,7.6,.09,.09,.02,g.mat(C.red),0,0,0);tag.set(r.gap>0?'Fund ahead':r.gap<0?'Fund behind':'No edge','num');
   return r.fair?'Like for like and after fees, no extra is left to call skill.':'The fund looks ahead. Part of that may be tilts or unpaid fees.'},
 ];
 return steps(r,c.task?tasks.test.solved(c,c):r.fair,'Watch how the gap changes with the ruler you hold up.',events,1100);
}
function groups(g,c){
 const r=group(c);
 g.slab(0,0,10,1.8,C.floor,.08);
 g.label('Picker 1',-3.4,0,2);g.label('Picker 2',-1.2,0,2);g.label('Index',3,0,2);
 const tag=g.label('',0,0,3.7,'num none');
 const a1=col(g,-3.4,6,C.purple),a2=col(g,-1.2,6,C.purple),ix=col(g,3,6,C.steel);
 const set=(o,h,a)=>{const s=h/6;if(a)g.tween(600,q=>o.scale.y=o.scale.y+(s-o.scale.y)*q);else o.scale.y=s};
 const events=[
  a=>{set(a1,r.a+(c.fees?1:0),a);set(a2,r.b+(c.fees?1:0),a);return (c.research==='better'?'Research is far better. ':'')+'What one picker wins, the other loses.'},
  a=>{set(a1,r.a,a);set(a2,r.b,a);return c.fees?'Then each pays its fee.':'No fees are taken.'},
  ()=>{const rail=g.group(-2.3,.08+r.active*.42,.68);g.box(rail,4,.09,.09,.02,g.mat(C.red),0,0,0);tag.set(r.active<r.index?'Group behind':'Group level','num');
   return r.active<r.index?'The red line, their average, sits below the index.':'Their average equals the index. Nobody gets the whole group ahead.'},
 ];
 return steps(r,c.task?tasks.group.solved(c,c):r.active>=r.index,'Two pickers hold what the index does not. Watch their average.',events,1100);
}
export const timeline=(g,c)=>c.task==='test'?testing(g,c):c.task==='group'?groups(g,c):flips(g,c);
