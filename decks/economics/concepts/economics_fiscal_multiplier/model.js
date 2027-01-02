// A spending boost as coins passing from shop to shop, with a central bank that may drain the flow.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// rounds: how many more hands the money passes through. Illustrative, not a multiplier estimate.
export function ripple({slump,local,country}){
 const offset=country&&!slump,rounds=!local?0:offset?1:slump?3:2;
 return {offset,rounds};
}
export const tasks={
 ripple:{
  make(r){const want=pick(r,['most','least']);return {task:'ripple',want,slump:want==='least',local:want==='least',country:true,show:['slump','local']}},
  q:s=>'A government spends extra nationwide. Choose the case where the boost ripples '+s.want+'.',
  solved:(s,c)=>c.want==='most'?c.slump&&c.local:!c.slump&&!c.local,
  answer:s=>({slump:s.want==='most',local:s.want==='most'}),
  why:s=>s.want==='most'?'In a deep slump the central bank does not offset, and local work keeps income passing on.':'In a boom the bank can push back, and buying imports sends the money away.',
  real:'The size of any multiplier is an estimate that depends on the setting.'},
 scope:{
  make(r){const want=pick(r,['offset','none']);return {task:'scope',want,country:false,slump:want==='offset',local:true,show:['country','slump']}},
  q:s=>s.want==='offset'?'Make the central bank push back against the extra spending.':'Spend across the whole country without drawing a rate rise against it.',
  solved:(s,c)=>c.country&&c.slump===(c.want==='none'),
  answer:s=>({country:true,slump:s.want==='none'}),
  why:s=>s.want==='offset'?'A nationwide boost in a boom may lead the central bank to raise rates. One state alone does not.':'Across the whole country, a deep slump with rates near zero leaves little reason to raise them.',
  real:'A result from one region cannot simply be scaled up to a country.'},
};
export const figures={
 town:{slump:false,local:true,country:true,show:['slump']},
 state:{slump:false,local:true,country:false,show:['country']},
};
export const button='Spend the money';
export const settings=s=>shown([
 toggle('slump','Economy','Boom','Deep slump'),
 toggle('local','Spent on','Imports','Local work'),
 toggle('country','Who spends','One state','Nation'),
],s);
export function timeline(g,c){
 const r=ripple(c);
 const spots=[[-3.6,1.6],[0,1.6],[3.6,1.6]];
 const shops=spots.map(([x,z],i)=>{
  g.slab(x,z,2.4,1.9,C.mist,.1);
  const o=g.group(x,.1,z-.2);
  g.box(o,1.4,.8,.9,.05,g.mat(C.wood),0,.4,0);g.box(o,1.7,.18,1.1,.04,g.mat([C.cyan,C.pink,C.purple][i]),0,.93,0);
  return o;
 });
 g.label('Road job',-3.6,0,3.6);g.label('Shop',0,0,3.6);g.label('Supplier',3.6,0,3.6);
 // the central bank stands apart
 const bank=g.group(-3,0,-2.6);
 for(const x of [-.7,0,.7])g.box(bank,.3,1.1,.3,.05,g.mat(C.white),x,.55,0);
 g.box(bank,2.1,.25,.8,.05,g.mat(C.steel),0,1.22,0);
 const rate=g.label('Central bank',-3,0,-5);
 g.slab(3.3,-2.6,2.4,1.9,C.sky,.08);g.label('Abroad',3.3,0,-5);
 const coins=g.group(0,0,0);
 const coin=g.disc(-3.6,1.5,1.6,.55,.25,C.gold);
 const count=g.label('',0,0,-1);
 const fly=(to,a,o=coin)=>{if(a)g.move(o,to,550,1.2);else o.position.set(...to)};
 return steps(r,c.task?tasks[c.task].solved(c,c):r.rounds>1,'Extra money enters through a road job. Watch how far it travels.',[
  a=>{rate.set(r.offset?'Rate rises':'Rate holds',r.offset?'bad':'');if(r.offset&&a)g.shake(bank);
   return r.offset?'The bank raises rates, which holds back other spending.':c.country?'Rates are already near zero and stay there.':'One state does not move the national rate.'},
  a=>{if(!c.local){fly([3.3,1,-2.6],a);return 'The road kit is bought abroad, so the money leaves.'}
   fly([0,1.5,1.6],a);if(a)g.hop(shops[1]);return 'Road workers spend their pay in a local shop.'},
  a=>{if(r.rounds>1){fly([3.6,1.5,1.6],a);if(a)g.hop(shops[2])}
   count.set(['No local rounds','One local round','Two local rounds','Three local rounds'][r.rounds],r.rounds>1?'green':'bad');
   return r.rounds>1?'The shop pays its supplier, and income passes on.':'The chain stops early.'},
  ()=>r.rounds>2?'With nothing offsetting it, the boost ripples furthest here.':r.rounds===2?'It ripples, though workers were less idle.':r.rounds?'The rate rise cuts the ripple short.':'Little of it stays at home.',
 ],950);
}
export const miss={
 ripple:(s,c)=>c.want==='most'?(!c.slump?'A boom lets the central bank push back and leaves few idle workers.':'Spending on imports leaks abroad, even in a deep slump.'):(c.slump?'A deep slump leaves no rate rise to offset the boost, so it can ripple further.':'Local work keeps money passing between people here. The smallest ripple leaks abroad.'),
 scope:(s,c)=>!c.country?'One state does not move the central bank’s rate, and the case calls for the whole country.':c.want==='offset'?'In a deep slump with rates near zero, the bank has little reason to push back.':'In a boom the central bank may raise rates against a nationwide boost.',
};
