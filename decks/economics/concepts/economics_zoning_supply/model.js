// A town plot with households wanting in, and a chain of moves from a new block. Pure rules, then the town.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const COST=100;
// limit: homes the rules allow. demand: households who want to live here.
export function sim({limit=4,demand=12}){
 const homes=Math.min(limit,demand),short=demand-homes;
 return {homes,short,price:COST+short*25};
}
// build: what the city allows across town, while well-paid newcomers come anyway.
export function chain({build='none'}){
 return {modest:build!=='none',poorest:build==='support',public:build==='support'};
}
export const tasks={
 plot:{
  make:r=>{const demand=pick(r,[8,12]);return {task:'plot',demand,limit:4,show:['limit']}},
  q:s=>s.demand+' households want to live in a town. A home costs $100 to build. Allow the fewest homes that keeps the price at building cost.',
  solved:(s,c)=>c.limit===c.demand,
  answer:s=>({limit:s.demand}),
  why:()=>'When building can follow demand, buyers do not have to outbid each other for too few homes.',
  real:'Scarce usable land, credit and demand matter too, so rules explain only part of a price.'},
 chain:{
  make:r=>{const want=pick(r,['modest','poorest']);return {task:'chain',want,build:'none',show:['build']}},
  q:s=>s.want==='modest'?'Well-paid newcomers are coming anyway. Free a home for a modest-income family across town, without spending public money.':'Well-paid newcomers are coming anyway. Make sure the household on the lowest income gets a home.',
  solved:(s,c)=>c.build===(c.want==='modest'?'block':'support'),
  answer:s=>({build:s.want==='modest'?'block':'support'}),
  why:s=>s.want==='modest'?'A new block takes pressure off older homes, and the moves it starts can reach cheaper areas.':'New supply helps by a chain of moves, but does not house the poorest on its own.',
  real:'Nearby rents may still rise while the wider city eases.'},
};
export const figures={
 plot:{limit:4,demand:12,show:['limit']},
 moves:{build:'none',want:'modest',show:['build']},
};
export const button='Open the town';
export const settings=s=>shown([
 ['limit','Homes allowed',[[4,'4'],[8,'8'],[12,'12']]],
 ['build','City allows',[['none','No new block'],['block','Pricey block'],['support','Block + support']]],
],s);
const home=(g,x,z,col)=>{const o=g.group(x,0,z);g.box(o,.9,.6,.8,.05,g.mat(C.white),0,.3,0);g.box(o,.68,.68,.84,.03,g.mat(col),0,.6,0).rotation.z=Math.PI/4;return o};
function moves(g,c){
 const r=chain(c),task=tasks[c.task],built=c.build!=='none';
 for(const [x,t,col] of [[-3.4,'New block',C.mist],[0,'Older flat',C.mist],[3.4,'Cheaper area',C.mist]]){g.slab(x,-1,2.8,2.6,col,.1);g.label(t,x,0,-3.6)}
 home(g,0,-1.6,C.brown);home(g,3.4,-1.6,C.brown);
 const rich=g.person(-2,2.4,C.gold),tenant=g.person(0,-.4,C.cyan),modest=g.person(3.4,-.4,C.purple),poor=g.person(1.9,2.6,C.pink);
 g.label('Newcomer',-2.4,0,3.8);g.label('Lowest income',1.9,0,3.8);
 const events=[
  a=>{if(built){const o=g.group(-3.4,0,-1.6);g.box(o,1.6,2,.9,.08,g.mat(C.sky),0,1,0);if(a)g.hop(o);return 'A pricey new block opens.'}return 'Nothing new may be built.'},
  a=>{if(built){place(g,rich,-3.4,0,-.4,a);return 'The well-paid newcomer takes a flat in the new block.'}place(g,rich,0,0,.5,a);place(g,tenant,3.4,0,.5,a);return 'The newcomer outbids for the older flat. Its tenant moves to the cheaper area.'},
  a=>{if(built){place(g,modest,.5,0,.5,a);place(g,tenant,-.6,0,.5,a);return 'The older flat does not face the newcomer’s bid, and a move into it frees a cheaper home.'}place(g,modest,3.9,0,2.4,a);return 'The modest-income family is pushed out in turn.'},
  a=>{if(r.poorest){home(g,3.4,1.9,C.green);place(g,poor,3.4,0,3,a);return 'Public support provides a home for the lowest income.'}return 'Nothing in the chain reaches the lowest income.'},
 ];
 events.push(()=>!built?'Blocking the building did not remove the newcomer’s demand.':r.poorest?'The chain helps the middle, and support reaches the poorest.':'The chain reaches cheaper homes, but the poorest still need more.');
 return steps(r,task?task.solved(c,c):built,'Follow who moves into whose home.',events,1000);
}
export function timeline(g,c){
 if('build' in c)return moves(g,c);
 const r=sim(c),{demand}=c,task=tasks[c.task];
 const spot=i=>[-3.6+(i%4)*1.5,-2.5+Math.floor(i/4)*1.35];
 g.slab(-1.35,-1.15,6.2,4.3,C.mist,.08);
 for(let i=0;i<c.limit;i++){const [x,z]=spot(i);g.slab(x,z,1.15,1,C.pale,.14)}
 const people=Array.from({length:demand},(_,i)=>g.person(-4.5+(i%7)*1.25,2.6+Math.floor(i/7)*1.25,i<r.homes?C.cyan:C.purple));
 g.label('Plots the rules allow',-1.35,0,-4.2);
 const tag=g.label('Price '+money(COST),3.7,0,-1.5,'num');
 const events=[
  a=>{for(let i=0;i<r.homes;i++){const [x,z]=spot(i),o=home(g,x,z,C.brown);o.position.y=.14;people[i].visible=false;if(a)g.hop(o)}return r.homes+' homes are built for '+demand+' households.'},
  a=>{if(a)people.slice(r.homes).forEach(p=>g.hop(p));return r.short?r.short+' households still want in and bid against each other.':'Every household has a home. Nobody needs to outbid.'},
  ()=>{tag.set('Price '+money(r.price),'num'+(r.short?' bad':''));return 'A home sells for '+money(r.price)+' against a building cost of $100.'},
 ];
 events.push(()=>r.short?'The gap over building cost comes from homes that may not be built.':'Demand became homes, so the price stayed at cost.');
 return steps(r,task?task.solved(c,c):!r.short,demand+' households want to live here. Each pale square is an allowed plot.',events,1000);
}
export const miss={
 plot:(s,c)=>{const r=sim(c);return c.limit===c.demand?'':r.short?r.short+' households are left bidding for the homes there are, so a home sells for '+money(r.price)+', well above cost.':'The price is at cost, but these rules allow more plots than households want. Fewer would be enough.'},
 chain:(s,c)=>tasks.chain.solved(s,c)?'':c.build==='none'?'With nothing built the newcomer still comes, outbids for an older home and pushes others down the line.':c.want==='modest'?'This works for the family but also spends public money, which the question rules out.':'The chain of moves helps the middle, but a pricey block on its own does not reach the lowest income.',
};
