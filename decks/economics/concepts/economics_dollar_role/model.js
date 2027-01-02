// Currencies as islands joined by roads whose width is trading, then what a would-be world money stands on.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// depth: traders on the direct pair, 0 to 2. Cost of a swap is what the trip loses.
export function swap({depth,route}){
 const direct=[9,5,2][depth],via=4;
 return {direct,via,cost:route==='direct'?direct:via,cheapest:direct<via?'direct':'dollar'};
}
export function held({free,assets,law}){return {held:free&&assets&&law}}
const parts={free:'money can move freely',assets:'there are plenty of safe assets',law:'foreigners trust its law'};
export const tasks={
 route:{
  make(r){const want=pick(r,['direct','dollar']);return {task:'route',want,depth:0,route:'direct',show:['depth','route']}},
  q:s=>s.want==='direct'?'Make swapping two small currencies directly the cheapest way, and use it.':'The direct market between two small currencies is not busy enough to win. Use the cheapest way.',
  solved:(s,c)=>c.route===c.want&&swap(c).cheapest===c.want,
  answer:s=>s.want==='direct'?{depth:2,route:'direct'}:{depth:0,route:'dollar'},
  why:s=>s.want==='direct'?'Only a busy direct market gives a price better than two trips through the deep dollar markets.':'Two swaps through deep markets can cost less than one swap in a thin market.',
  real:'Each new user deepens a market and draws the next.'},
 rival:{
  make(r){const given=pick(r,Object.keys(parts)),other=Object.keys(parts).filter(k=>k!==given);
   return {task:'rival',given,free:given==='free',assets:given==='assets',law:given==='law',show:other}},
  q:s=>'A huge exporter wants foreigners to hold its money. Already '+parts[s.given]+'. Supply what is still missing.',
  solved:(s,c)=>held(c).held,
  answer:()=>({free:true,assets:true,law:true}),
  why:()=>'Foreigners need safe assets they can buy and sell freely, and law they trust. Export size does not replace any of them.',
  real:'Even with these, other users have to arrive, and shares shift slowly.'},
};
export const figures={
 roads:{depth:0,route:'dollar',show:['depth']},
 legs:{free:false,assets:true,law:true,show:['free']},
};
export const button='Make the swap';
export const settings=s=>shown([
 options('depth','Direct traders',['Few','Some','Many']),
 choices('route','Route',{direct:'Direct',dollar:'Via dollar'}),
 toggle('free','Money flows','Limited','Free'),
 toggle('assets','Safe assets','Few','Plenty'),
 toggle('law','Law','Doubted','Trusted'),
],s);
export function timeline(g,c){return c.route?network(g,c):bridge(g,c)}
function network(g,c){
 const r=swap(c),A=[-3.8,2],B=[3.8,2],D=[0,-2.4];
 g.link(A,D,C.blue,.7);g.link(D,B,C.blue,.7);g.link(A,B,C.gold,[.12,.3,.85][c.depth]);
 for(const [p,col,h] of [[A,C.cyan,.5],[B,C.purple,.5],[D,C.green,.9]])g.disc(p[0],.05,p[1],p===D?1.1:.85,h,col);
 g.label('Currency A',A[0],0,3.8);g.label('Currency B',B[0],0,3.8);g.label('Dollar',0,0,-4.6);
 const direct=g.label('Direct loss '+r.direct,0,0,3.4),via=g.label('Via dollar loss '+r.via,0,0,.2);
 const coin=g.disc(A[0],1.1,A[1],.45,.22,C.gold);
 const path=c.route==='direct'?[B]:[D,B];
 return steps(r,c.task?tasks[c.task].solved(c,c):r.cost===Math.min(r.direct,r.via),'A wider road means more traders and a better price. Follow the coin from A to B.',[
  ...path.map((p,i)=>a=>{
   const to=[p[0],1.4,p[1]];if(a)g.move(coin,to,650,.8);else coin.position.set(...to);
   const share=1-r.cost/20/path.length*(i+1);coin.scale.set(share,1,share);
   return c.route==='direct'?'One swap, in the market for this pair.':i?'Second swap: dollars into B.':'First swap: A into dollars.';
  }),
  ()=>{(c.route==='direct'?direct:via).set((c.route==='direct'?'Direct':'Via dollar')+' loss '+r.cost,r.cost>Math.min(r.direct,r.via)?'bad':'green');
   return r.cost>Math.min(r.direct,r.via)?'The other route would have lost less.':'This is the cheaper route.'},
 ],950);
}
function bridge(g,c){
 const r=held(c),keys=['free','assets','law'],names=['Free flows','Safe assets','Trusted law'];
 g.slab(-4.7,0,1.7,2.4,C.mint,.5);g.slab(4.7,0,1.7,2.4,C.mist,.5);
 const piers=keys.map((k,i)=>{
  const x=-2.5+i*2.5;
  g.label(names[i],x,0,2.5+(i===1?1.1:0),c[k]?'green':'off');
  const o=g.group(x,0,0);g.box(o,1.1,c[k]?1.5:.25,1.4,.08,g.mat(c[k]?C.green:C.grey),0,c[k]?.75:.12,0);
  return o;
 });
 const decks=keys.map((_,i)=>{const o=g.group(-2.5+i*2.5,1.62,0);g.box(o,2.44,.22,1.6,.05,g.mat(C.wood),0,0,0);return o});
 const holder=g.person(-4.7,0,C.purple);holder.position.y=.5;
 g.label('Foreign holder',-3.6,0,-3.4);g.label('Its money',3.9,0,-3.4);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.held,'A huge export trade is already there. Can a foreigner cross to holding the money?',[
  a=>{decks.forEach((o,i)=>{if(!c[keys[i]]){if(a)g.move(o,[o.position.x,.35,0],500);else o.position.y=.35}});
   return r.held?'All three piers carry the road.':'The road drops where a pier is missing.'},
  a=>{
   const to=[r.held?4.7:-4.7,r.held?.5:.5,0];if(a&&r.held)g.move(holder,to,900,2.2);else{holder.position.set(...to);if(a)g.shake(holder)}
   return r.held?'The foreigner crosses and holds the money.':'The foreigner stays away despite the big export trade.';
  },
 ],950);
}
export const miss={
 route:(s,c)=>{const r=swap(c);return c.want==='direct'&&r.cheapest!=='direct'?'The direct pair is still too thin: it loses '+r.direct+', against '+r.via+' through the dollar.':c.want==='dollar'&&r.cheapest==='direct'?'This made the direct market busy. The case says it is not busy enough to win.':'This route loses '+r.cost+', more than the other one. Take the route that loses less.'},
 rival:(s,c)=>'Still missing: '+[!c.free&&'free money flows',!c.assets&&'plentiful safe assets',!c.law&&'trusted law'].filter(Boolean).join(' and ')+'. Export size does not fill that gap.',
};
