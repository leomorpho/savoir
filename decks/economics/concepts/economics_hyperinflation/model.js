// Tax assessed today is collected later, when it buys less. Ending the spiral needs a believable change. Pure rules, then the till.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Illustrative. A basket of goods per tax payment: prices rise between the bill and the payment.
export const buys=({fast=false})=>fast?2:5;
// plan 0: print less. 1: new notes only. 2: budget fixed and no lending to the government.
export const ends=({plan=0})=>plan===2;
// money 0: own. 1: foreign. lending 0: central bank lends to government. 1: stops.
export function regime({money=0,lending=0}){
 return {stops:money===1||lending===1,slump:money===0};
}
export const tasks={
 plan:{
  make:r=>({task:'plan',gap:pick(r,[2,3,4]),plan:0,show:['plan']}),
  q:s=>'A government covers a hole of '+s.gap+'0 in every 100 of spending with new money, and prices race. What change can end the spiral?',
  solved:(s,c)=>ends(c),
  answer:()=>({plan:2}),
  why:()=>'As long as the gap remains, people expect new money. A believable fix to the budget and an end to lending to the government change that.',
  real:'One influential reading finds some classic cases ended quickly once people believed it. Each case needs its own evidence.'},
 money:{
  make:r=>({task:'money',want:pick(r,[0,1]),money:0,lending:0,show:['money','lending']}),
  q:s=>s.want?'A country no longer trusts its money and wants no local government to be able to print what people use. What should it adopt?':'A country wants to stop printing for the government but still be able to print in a slump. Which arrangement fits?',
  goals:[
   {t:'stops printing to fill the budget hole',ok:c=>regime(c).stops},
   {t:'fits what the country wants to keep or give up',ok:c=>c.want?!regime(c).slump:regime(c).slump}],
  solved:(s,c)=>regime(c).stops&&(c.want?!regime(c).slump:regime(c).slump),
  answer:s=>s.want?{money:1}:{money:0,lending:1},
  why:s=>s.want?'A foreign money cannot be printed locally. It also removes the power to print or set a rate in a slump.':'Keeping its own money keeps the slump lever. Ending lending to the government stops printing for the budget.',
  real:'The limit that builds trust can hurt later, when a slump calls for cheaper money.'},
};
export const figures={till:{fast:false,show:['fast']}};
export const button='Wait for payment';
export const settings=s=>shown([
 toggle('fast','Price rise','Slow','Fast'),
 options('plan','Plan',['Print a bit less','New notes only','Budget and lending']),
 options('money','Money',['Own money','Foreign money']),
 options('lending','Central bank',['Lends to state','Stops lending']),
],s);
const note=(g,x,y,z,col=C.green)=>{const o=g.group(x,y,z);g.box(o,.9,.08,.5,.03,g.mat(col),0,.04,0);return o};
export function timeline(g,c){
 if(c.task==='plan')return spiral(g,c);
 if(c.task==='money')return printer(g,c);
 const n=buys(c);
 g.slab(-3.2,0,2.8,2,C.mist,.15);g.label('Tax assessed',-3.2,0,-2);g.label('Collected',0,0,-2);g.label('Buys',3.4,0,-2);
 const notes=Array.from({length:5},(_,i)=>note(g,-3.2,.15+i*.1,0));
 const goods=Array.from({length:5},(_,i)=>{const o=g.group(3.4,0,-.9+i*.8);g.box(o,.65,.65,.6,.07,g.mat(C.wood),0,.33,0);return o});
 const events=[
  a=>{notes.forEach((o,i)=>{if(a)g.move(o,[0,.15+i*.1,0],600,.8);else o.position.x=0});return 'The tax is set today and paid later, in the same number of notes.'},
  a=>{goods.slice(n).forEach(o=>{if(a)g.tween(600,q=>o.scale.setScalar(1-.97*q));else o.visible=false});
   return c.fast?'Prices race in the meantime, so the notes buy far less.':'Prices rise slowly, so the notes still buy most of the goods.'},
 ];
 events.push(()=>c.fast?'The real income has fallen, and the gap invites more printing.':'The government keeps most of its real income.');
 return steps({n},!c.fast,'Five boxes of goods is what the tax was meant to buy.',events,1300);
}
// A loop of gap, printing and prices that keeps turning unless the gap and the lending are both removed.
function spiral(g,c){
 const ok=ends(c);
 const P=[[0,-3],[3.4,1.6],[-3.4,1.6]];
 ['Budget gap','Printing','Rising prices'].forEach((t,i)=>{g.disc(P[i][0],0,P[i][1],.9,.25,[C.gold,C.cyan,C.pink][i]);g.label(t,P[i][0],0,P[i][1]+1.6)});
 const links=[[0,1],[1,2],[2,0]].map(([a,b])=>g.link([P[a][0]*.7,P[a][1]*.7],[P[b][0]*.7,P[b][1]*.7],C.steel,.14));
 const coin=g.ball(0,.6,-3,C.green,.35);
 const go=(a,i)=>{const to=[P[i][0],.6,P[i][1]];if(a)g.move(coin,to,600,.6);else coin.position.set(...to)};
 const events=[
  a=>{go(a,1);return ['Printing slows, but the gap is still there.','The notes change, but the gap is still there.','The budget gap closes, and the bank stops lending.'][c.plan]},
  a=>{
   if(ok){links[0].m.color.set(C.mute);links[0].visible=false;go(a,0);return 'No new money is needed to pay the bills.'}
   go(a,2);return 'People expect more printing, spend fast and ask higher prices.';
  },
  a=>{if(ok){links[1].visible=false;return 'People can believe prices will settle.'}go(a,0);return 'Later taxes buy less, so the gap grows again.'},
 ];
 events.push(()=>ok?'The loop is broken by a change people can believe.':'The loop keeps turning.');
 return steps(c,ok,'The gap is paid with new money, which raises prices.',events,1200);
}
function printer(g,c){
 const r=regime(c),ok=tasks.money.solved(c,c);
 g.slab(0,-.6,2.6,2.4,C.mist,.2);
 const press=g.group(0,.2,-.6);g.box(press,1.6,1,1.2,.1,g.mat(c.money?C.mute:C.cyan),0,.5,0);
 g.label(c.money?'Foreign press':'Own press',0,0,-3);
 g.person(-3.8,1.2,C.purple);g.person(3.8,1.2,C.green);
 g.label('Government',-3.8,0,3);g.label('Slump',3.8,0,3);
 const line=g.link([-1,-.3],[-3,1],C.green,.22),help=g.link([1,-.3],[3,1],C.green,.22);
 const events=[
  a=>{if(!r.stops){for(let i=0;i<3;i++){const o=note(g,-.9,1.4,-.6);const to=[-3.2+i*.15,2+i*.15,1.2];if(a)g.move(o,to,600+i*120,.6);else o.position.set(...to)}return 'The press still prints to pay the government’s bills.'}
   line.m.color.set(C.red);return c.money?'Nobody here can print the foreign money for the budget.':'The central bank stops lending to the government.'},
  a=>{if(r.slump){for(let i=0;i<2;i++){const o=note(g,.9,1.4,-.6,C.gold);const to=[3.2-i*.15,2+i*.15,1.2];if(a)g.move(o,to,600+i*120,.6);else o.position.set(...to)}return 'In a slump the country can still print its own money.'}
   help.m.color.set(C.red);return 'In a slump this money cannot be printed at home.'},
 ];
 events.push(()=>ok?'This keeps what was wanted and gives up only what was accepted.':!r.stops?'Printing for the budget still goes on.':'Printing stops, but the slump lever is not what was wanted.');
 return steps(r,ok,'Green lines mark where new money can flow.',events,1300);
}
export const miss={
 plan:(s,c)=>c.plan===0?'Printing a bit less leaves the budget gap, so people can still expect new money and raise prices.'
  :'New notes alone leave the gap and the lending, so the new money loses trust too.',
 money:(s,c)=>!regime(c).stops?'The central bank still lends to the government in its own money, so printing goes on.'
  :c.want?'Keeping its own money leaves someone able to print it. The country wanted that shut off.':'Foreign money shuts printing off even in a slump, which the country wanted to keep.',
};
