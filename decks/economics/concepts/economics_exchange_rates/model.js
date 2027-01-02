// A falling currency and two price tags, then a bill due in foreign money. Pure rules, then the drawing.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Before the fall one unit of local money buys one dollar. The fall takes a quarter off it.
export function tags({invoice}){
 const usd=invoice==='usd';
 return {buyer:usd?100:75,seller:usd?133:100};
}
// A bill of 100 due later. lock: share fixed now. The rate can move 40 either way on the open part.
export function bill({lock,room}){
 const open=100-lock*50,high=100+open*.4,low=100-open*.4;
 return {high,low,limit:100+room,safe:high<=100+room,open};
}
export const tasks={
 tag:{
  make(r){const want=pick(r,['cheaper','same']);return {task:'tag',want,invoice:want==='cheaper'?'usd':'local',show:['invoice']}},
  q:s=>s.want==='cheaper'?'The seller’s currency is about to fall. Make the overseas buyer see a lower price at once.':'The seller’s currency is about to fall. Show how the overseas buyer’s price can stay where it was.',
  solved:(s,c)=>c.invoice===(c.want==='cheaper'?'local':'usd'),
  answer:s=>({invoice:s.want==='cheaper'?'local':'usd'}),
  why:s=>s.want==='cheaper'?'A price fixed in local money buys fewer dollars after the fall, so the buyer pays less.':'A price fixed in dollars does not move. The seller collects more local money per sale.',
  real:'Much trade is priced in a dominant currency, so a fall often reaches costs before it reaches export sales.'},
 plan:{
  make(r){const room=pick(r,[0,25]);return {task:'plan',room,lock:room?0:1,forecast:pick(r,['falls','rises']),show:['lock']}},
  q:s=>'A bill of 100 in foreign money is due. A chart says the home currency '+s.forecast+'. The firm can bear '+(s.room?'25 extra':'no extra cost')+'. Make either move bearable, while leaving as much open as that allows.',
  solved:(s,c)=>c.lock===(c.room?1:2),
  answer:s=>({lock:s.room?1:2}),
  why:s=>s.room?'Fixing half keeps the worst case at 120, inside the limit of 125, and keeps some gain from a good move.':'With no room for extra cost, the whole bill has to be fixed now, whatever the chart says.',
  real:'A short-run forecast is a poor thing to rest a payment on.'},
};
export const figures={
 tags:{invoice:'usd',show:['invoice']},
 bill:{lock:0,room:25,forecast:'falls',show:['lock']},
};
export const button='Let the currency fall';
export const settings=s=>shown([
 choices('invoice','Price fixed in',{usd:'Dollars',local:'Local money'}),
 options('lock','Bill fixed now',['None','Half','All']),
],s);
export function timeline(g,c){
 return c.invoice?crate(g,c):payment(g,c);
}
function crate(g,c){
 const r=tags(c);
 g.slab(0,0,3,2.4,C.mist);
 const box=g.group(0,.22,0);
 g.box(box,1.9,1.2,1.5,.08,g.mat(C.wood),0,.6,0);
 for(const y of [.35,.85])g.box(box,1.96,.1,1.56,.03,g.mat(C.brown),0,y,0);
 for(let i=0;i<6;i++)g.ball(-.55+(i%3)*.55,1.55,i<3?-.3:.3,C.brown,.2);
 g.person(-3.9,.2,C.cyan);g.person(3.9,.2,C.purple);
 g.label('Seller',-3.9,0,1.9,'id a');g.label('Buyer',3.9,0,1.9,'id b');
 const left=g.label('Gets 100',-3.5,0,-3),right=g.label('Pays $100',3.5,0,-3);
 const money=g.disc(0,1.9,0,.5,.18,C.green);money.visible=false;
 return steps(r,c.task?tasks[c.task].solved(c,c):r.buyer===100,'A crate sells abroad. Watch which price tag changes when the seller’s money falls.',[
  a=>{if(a)g.shake(box);return 'The seller’s currency falls. The price is fixed in '+(c.invoice==='usd'?'dollars.':'local money.')},
  a=>{
   left.set('Gets '+r.seller,r.seller>100?'green':'');right.set('Pays $'+r.buyer,r.buyer<100?'green':'');
   money.visible=true;const to=[r.buyer<100?3.9:-3.9,2.4,.2];if(a)g.move(money,to,600,1);else money.position.set(...to);
   return c.invoice==='usd'?'The buyer pays the same dollars. The seller gets more local money.':'The seller gets the same local money. The buyer pays fewer dollars.';
  },
  ()=>r.buyer<100?'The buyer sees a lower price, and may order more.':'The buyer sees no cheaper coffee, so has no new reason to buy more.',
 ],950);
}
function payment(g,c){
 const r=bill(c),H=v=>v/40,X=[-2.4,2.4];
 const bars=X.map((x,i)=>{
  g.slab(x,0,3,2,C.floor,.1);
  g.label(i?'Money rises':'Money falls',x,0,2.4);
  const at=g.group(x,.1,0);g.box(at,1.2,1,1,.05,g.mat(i?C.sky:C.gold),0,.5,0);
  at.scale.y=H(100);
  return {at,tag:g.label('100',x,H(100)+1,0,'num')};
 });
 for(const x of X){const rail=g.group(x,H(r.limit),.62);g.box(rail,2.7,.09,.09,.02,g.mat(C.dark),0,0,0)}
 g.label('Limit '+r.limit,0,0,-3.4);
 const lock=g.label(['Nothing fixed','Half fixed','All fixed'][c.lock],0,0,3.9);
 const move=(i,v,a)=>{
  const {at,tag}=bars[i],set=q=>at.scale.y=H(100+(v-100)*q);
  if(a)g.tween(500,set);else set(1);
  tag.set(String(v),v>r.limit?'num bad':'num');tag.at(X[i],H(v)+1,0);
 };
 return steps(r,c.task?tasks[c.task].solved(c,c):r.safe,'The dark rail is the most the firm can pay. The chart says the currency '+c.forecast+'.',[
  a=>{move(0,r.high,a);return 'If the home currency falls, the open part of the bill costs more.'},
  a=>{move(1,r.low,a);lock.set(lock.el.textContent);return 'If it rises instead, the open part costs less. Nobody knows which comes.'},
  ()=>r.safe?'Both outcomes stay within the limit.':'One outcome breaks the limit. The chart does not protect the firm.',
 ],950);
}
export const miss={
 tag:(s,c)=>c.invoice==='usd'?'The price is fixed in dollars, so the buyer still pays the same. Only the seller’s local takings change.':'The price is fixed in local money, so after the fall it costs the buyer fewer dollars.',
 plan:(s,c)=>{const r=bill(c);return !r.safe?'If the home currency falls, the bill reaches '+r.high+', above the limit of '+r.limit+'. The forecast cannot be relied on.':'The bill is safe, but all of it is fixed although half was enough. No gain from a good move is left.'},
};
