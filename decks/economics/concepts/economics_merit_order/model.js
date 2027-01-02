// Plants lined up cheapest first. Block width is how much a plant can supply, height is what its power costs.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const WIND=1,GAS=6;
export function sim({wind=80,demand=100,gas=GAS,pay='one',deal='market'}){
 const price=wind>=demand?WIND:gas;
 // Without a fixed contract wind gets about the market price under either rule: under pay-your-bid it raises its bid to just below it.
 const windGets=deal==='fixed'?2:price;
 return {price,windGets,gasNeeded:wind<demand,gasUsed:Math.max(0,demand-wind),windfall:windGets>2};
}
export const tasks={
 low:{
  make(r){const demand=pick(r,[80,100]);return {task:'low',demand,wind:pick(r,[40,60]),show:['wind']}},
  q:s=>'This hour needs '+s.demand+' units. Make the market price low.',
  solved:(s,c)=>!sim(c).gasNeeded,
  answer:s=>({wind:s.demand}),
  why:s=>'Gas sets the price while any of its power is needed. Wind covering all '+s.demand+' units removes gas from the hour.',
  real:'Power is hard to store cheaply, so the last plant needed changes from hour to hour.'},
 windfall:{
  make:r=>({task:'windfall',wind:pick(r,[60,80]),demand:100,gas:10,pay:'one',deal:'market',show:['pay','deal']}),
  q:()=>'Gas turns much dearer, while wind’s own costs stay the same. Stop the wind farm’s windfall.',
  solved:(s,c)=>!sim(c).windfall,
  answer:()=>({deal:'fixed'}),
  why:()=>'A fixed long contract pays wind the same whatever gas does. Paying each bid does not, because wind just bids higher.',
  real:'Fixed contracts also cap good years, which can affect investment in new plants.'},
};
export const miss={
 low:(s,c)=>'Wind offers '+c.wind+' of the '+c.demand+' units needed, so gas still supplies the last ones and sets the price for all of them.',
 windfall:(s,c)=>c.pay==='bid'?'Each plant now names its own price, so wind bids close to the gas price instead of its low cost. The windfall stays.'
  :'Wind is paid the hour’s one market price, which gas has pushed up. Its own costs did not change.',
};
export const figures={stack:{wind:80,demand:100,show:['wind']}};
export const button='Fill the hour';
export const settings=s=>shown([
 numbers('wind','Wind power on offer',[40,60,80,100]),
 choices('pay','Pay rule',{one:'One price',bid:'Own bid'}),
 choices('deal','Wind contract',{market:'Market price',fixed:'Fixed price'}),
],s);
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],{wind,demand=100,gas=GAS}=c;
 const X=u=>-4.6+u*.076,H=v=>v*.34;
 g.slab(0,0,10.2,2,C.floor,.08);
 const block=(a,b,cost,col,z=0)=>{if(b-a<=0)return null;const o=g.group(X((a+b)/2),.08,z);o.m=g.mat(col);g.box(o,(b-a)*.076-.08,H(cost),1.4,.04,o.m,0,H(cost)/2,0);return o};
 block(0,wind,WIND,C.cyan);
 const gasTo=demand-wind>0?Math.min(120,wind+60):wind+40;
 const gasBlock=block(wind,gasTo,gas,C.grey);
 g.label('Wind',X(wind/2),0,1.9);g.label('Gas',X((wind+gasTo)/2),0,1.9);
 const tag=g.label('',-3.7,0,3.5,'num none'),paid=g.label('',3.2,0,3.5);
 const post=g.group(X(demand),.08,.9);g.box(post,.12,4.2,.12,.03,g.mat(C.dark),0,2.1,0);
 g.label('Demand',X(demand),4.9,.9);
 const events=[
  a=>{const o=block(0,Math.min(wind,demand),WIND,C.green,.06);if(a)g.hop(o);return 'Cheapest first: wind fills '+Math.min(wind,demand)+' of the '+demand+' units.'},
  a=>{if(!r.gasNeeded)return 'Wind alone meets demand. No gas is needed.';
   const o=block(wind,demand,gas,C.gold,.06);if(a)g.hop(o);return 'Gas is called for the last '+r.gasUsed+' units.'},
  a=>{const rail=g.group(-.2,.08+H(r.price),.75);g.box(rail,9.6,.09,.09,.02,g.mat(C.red),0,0,0);if(a)g.hop(rail);
   tag.set(r.price===WIND?'Price low':'Price high','num');return 'The last plant needed sets one price: '+(r.price===WIND?'wind’s low cost.':'the gas cost.')},
  a=>{const n=r.windGets;for(let i=0;i<n;i++){const o=g.disc(4.6,.08+i*.19,2.4,.34,.15,r.windfall?C.gold:C.green);if(a)g.hop(o)}
   paid.set('Paid to wind');return c.deal==='fixed'?'The contract pays wind a fixed price, whatever gas costs.':c.pay==='bid'&&r.gasNeeded?'Wind bids just under the gas price, so it still gets about that much.':'Wind is paid '+(r.gasNeeded?'the gas price too.':'the low price.')},
 ];
 return steps(r,task?task.solved(c,c):!r.gasNeeded,gas>GAS?'Gas is now much dearer. Wind costs what it did. Watch what wind is paid.':'Blocks are plants: width is supply, height is cost. Watch which one comes last.',events,1100);
}
