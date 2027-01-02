// A bill with a date, and two separate limits: what a household can afford to lose and what it can sit through.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {meter,flag} from '../../../../cards/parts.js';
import {pick,chart} from '../../kit.js';
// Value of 10 invested in shares over time: a fall, then a slow recovery. Cash stays at 10. The bill is 9.
const PATH=[10,6,8,11],BILL=9;
export function due({when='soon',money='shares'}){
 const path=money==='cash'?[10,10,10,10]:PATH,at=when==='soon'?1:3;
 return {path,at,forced:path[at]<BILL};
}
// Levels 0, 1, 2: how much fall a household can afford, and how much it will sit through without selling.
export function plan({can=2,nerve=0,stake=2}){
 const max=Math.min(can,nerve);
 return {max,afford:stake<=can,holds:stake<=nerve,ok:stake===max};
}
const HOUSES={panic:{can:2,nerve:0},thin:{can:1,nerve:2},sturdy:{can:2,nerve:2}};
export const tasks={
 tuition:{
  make:r=>({task:'tuition',months:pick(r,[6,12]),when:'soon',mood:pick(r,['calm','nervous']),money:'shares',show:['money','mood']}),
  q:s=>'Essential tuition is due in '+s.months+' months, paid from this money. Make sure it gets paid whatever prices do.',
  solved:(s,c)=>!due(c).forced,
  answer:()=>({money:'cash'}),
  why:()=>'A calm owner still has to sell when the bill comes. Money that cannot fall before then meets it; mood changes nothing.',
  real:'A guaranteed outside payment could also free these savings for more risk.'},
 fit:{
  make(r){const house=pick(r,['panic','thin','sturdy']),h=HOUSES[house];return {task:'fit',...h,house,stake:pick(r,[0,1,2].filter(v=>v!==Math.min(h.can,h.nerve))),show:['stake']}},
  q:()=>'Take as much share risk as this household can both afford and stick with.',
  solved:(s,c)=>plan(c).ok,
  answer:s=>({stake:plan(s).max}),
  why:s=>'The lower of the two limits sets the plan: here '+(s.can<s.nerve?'what they can afford':s.nerve<s.can?'what they will sit through':'both allow the most')+'.',
  real:'Capacity depends on which bills the money must cover, and it can change.'},
};
export const miss={
 tuition:(s,c)=>'The money was in shares when they fell, and the bill would not wait. Being '+(c.mood==='calm'?'relaxed':'nervous')+' about it made no difference to the sale.',
 fit:(s,c)=>{const r=plan(c);return !r.afford?'This fall is more than the household can afford, whatever they feel about it. Essentials would be at risk.'
  :!r.holds?'They could afford this, but they would sell during the fall and lock in the loss. The plan must fit their behaviour.'
  :'This is safe but takes less risk than the household can both afford and keep.'},
};
export const figures={date:{when:'soon',money:'shares',show:['when']}};
export const button='Let prices move';
export const settings=s=>shown([
 choices('when','Bill due',{soon:'In 6 months',later:'In 6 years'}),
 choices('money','Money held as',{shares:'Shares',cash:'Cash'}),
 choices('mood','Owner feels',{calm:'Relaxed',nervous:'Nervous'}),
 choices('stake','Share risk',{0:'Little',1:'Half',2:'Mostly'}).map((v,i)=>i===2?v.map(([k,t])=>[+k,t]):v),
],s);
function path(g,c){
 const r=due(c);
 const draw=chart(g,[{title:'Savings',mark:BILL,cols:r.path.map(v=>({parts:[[v,c.money==='cash'?C.green:C.purple]],text:'$'+v+'k'}))}],13);
 draw(0,false);
 g.label('<span style="color:'+C.mute+'">▬</span> bill $9k',-3.4,0,-2);
 const events=[];
 for(let i=1;i<=r.at;i++)events.push(a=>{draw(i,a);return c.money==='cash'?'Cash does not move with the market.':['','Prices fall sharply.','Prices begin to recover.','After years, prices are back up.'][i]});
 events.push(a=>{flag(g,1.3,.9,r.forced?C.red:C.green);return r.forced?'The bill is due now. Savings are below it: a sale at a loss and a gap.':'The bill is due, and the savings cover it.'});
 return steps(r,c.task?tasks.tuition.solved(c,c):!r.forced,(c.mood==='nervous'?'A nervous':'A relaxed')+' owner must pay $9k from this money. Watch the date.',events,1100);
}
function limits(g,c){
 const r=plan(c),H=v=>.7+v*1.1;
 const bars=[['Can afford',c.can,C.cyan,-3.4],['Will sit out',c.nerve,C.purple,0],['This plan',c.stake,C.gold,3.4]].map(([name,v,col,x])=>{
  g.slab(x,0,2.6,1.8,C.floor,.08);g.label(name,x,0,1.9);const m=meter(g,x,0,.02,col,3);return {m,v};
 });
 const tag=g.label('',0,0,3.9,'num none');
 const grow=(b,a)=>{if(a)b.m.to(H(b.v),500);else b.m.children[0].scale.y=H(b.v)};
 const events=[
  a=>{grow(bars[0],a);return 'How big a fall their finances can take.'},
  a=>{grow(bars[1],a);return 'How big a fall they will sit through without selling.'},
  a=>{grow(bars[2],a);return 'How big a fall your plan could bring.'},
  a=>{const low=H(r.max),rail=g.group(0,.08+low,.5);g.box(rail,9.6,.09,.09,.02,g.mat(C.red),0,0,0);tag.set(r.ok?'Fits':c.stake>r.max?'Too much':'Too little','num');
   return r.ok?'The plan reaches the lower limit and stops there.':c.stake>r.max?'The plan goes past a limit, so it will fail one way or the other.':'The plan stays well under both limits.'},
 ];
 return steps(r,c.task?tasks.fit.solved(c,c):r.ok,'Two separate limits. Watch how the plan compares with each.',events,1000);
}
export const timeline=(g,c)=>c.task==='fit'?limits(g,c):path(g,c);
