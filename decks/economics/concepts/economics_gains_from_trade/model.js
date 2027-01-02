// Many homes save a little on shirts while one factory town loses. Pure rules, then the town.
import {C} from '../../../../cards/stage.js';
import {steps,shown,toggle,options} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const HOMES=12,NAMES=['A','B','C'];
// Illustrative amounts. open: imports allowed. pay: what each home passes to the workers who lost.
export function sim({open=true,save=3,lost=24,pay=0}){
 const saved=open?HOMES*save:0,loss=open?lost:0,paid=open?HOMES*pay:0;
 return {saved,loss,paid,net:saved-loss,workers:paid-loss,home:open?save-pay:0};
}
// A 10% price fall on the part of the budget spent on goods.
export const gain=share=>share/10;
export const best=shares=>shares.indexOf(Math.max(...shares));
export const tasks={
 compensate:{
  make:r=>{const [save,lost]=pick(r,[[2,12],[3,12],[4,24],[3,24]]);return {task:'compensate',save,lost,pay:0,open:true,show:['pay']}},
  q:s=>'Twelve homes each save $'+s.save+' from cheaper imported shirts. Factory workers lose $'+s.lost+'. What payment from each home makes the workers whole and leaves every home ahead?',
  solved:(s,c)=>HOMES*c.pay>=c.lost&&c.pay<c.save,
  answer:s=>({pay:s.lost/HOMES}),
  why:s=>'Homes gain $'+HOMES*s.save+' in all, more than the $'+s.lost+' lost. A payment can share it out, but only if someone actually makes it.',
  real:'A larger total only means the losers could be paid. It does not mean they are.'},
 basket:{
  make:r=>({task:'basket',shares:pick(r,[[60,35,15],[15,60,35],[35,15,60],[55,20,40]]),guess:0,show:['guess']}),
  q:s=>'Goods get 10% cheaper. Households A, B and C spend '+s.shares.join('%, ')+'% of their budgets on goods. Which gains most in proportion to its budget?',
  solved:(s,c)=>c.guess===best(c.shares)+1,
  answer:s=>({guess:best(s.shares)+1}),
  why:s=>'Household '+NAMES[best(s.shares)]+' spends the largest part of its budget on goods, so the price fall frees the largest part.',
  real:'How strongly real gains favour poorer households is disputed.'},
};
export const figures={town:{open:false,save:3,lost:24,pay:0,show:['open']}};
export const button='Change the shirts';
export const settings=s=>shown([
 toggle('open','Imports','Barred','Allowed'),
 options('pay','Each home pays',['$0','$1','$2','$3']),
 options('guess','Gains most',['Choose',...NAMES]),
],s);
function house(g,x,z,s,wall){
 const o=g.group(x,0,z);
 g.box(o,.8*s,.6*s,.75*s,.05,g.mat(wall),0,.3*s,0);
 g.box(o,.6*s,.6*s,.8*s,.03,g.mat(C.brown),0,.6*s,0).rotation.z=Math.PI/4;
 return o;
}
const drop=(g,o,to,a)=>{if(a)g.move(o,to,600,.9);else o.position.set(...to)};
export function timeline(g,c){
 if(c.task==='basket')return basket(g,c);
 const r=sim(c),fixed=c.task==='compensate';
 const homes=Array.from({length:HOMES},(_,i)=>{const x=-4.6+(i%4)*1.25,z=-1.9+Math.floor(i/4)*1.6;house(g,x,z,1,C.wood);return [x,z]});
 const plant=g.group(3,0,-1),walls=g.mat(C.cyan);
 g.box(plant,2.6,1.1,1.5,.08,walls,0,.55,0);
 for(const x of [-.8,0,.8])g.box(plant,.55,.55,1.5,.04,walls,x,1.1,0).rotation.z=Math.PI/4;
 g.box(plant,.35,1.5,.35,.08,g.mat(C.steel),1.1,1.3,-.4);
 const staff=[0,1,2,3].map(i=>g.person(1.9+i*.75,1.2,C.purple));
 g.label('Twelve homes',-2.7,0,-3.5);g.label('Factory town',3,0,-3.9);
 const left=g.label('',-2.7,0,3.4,'num none'),right=g.label('',3,0,3.4,'num none');
 const coins=homes.map(([x,z])=>g.disc(x+.45,.02,z+.5,.01,.02,C.green));
 const events=[
  a=>{
   if(!c.open)return 'Imports stay barred. Homes pay the old price and the factory keeps its orders.';
   coins.forEach(o=>{g.remove(o)});
   homes.forEach(([x,z])=>{const coin=g.disc(x,2.4,z,.22,.12,C.green);drop(g,coin,[x+.45,.05,z+.55],a)});
   left.set('Saved '+money(r.saved),'num');
   return 'Each home saves '+money(c.save??3)+'. The savings are spread thinly over many homes.';
  },
  a=>{
   if(!c.open)return 'No new saving, and no job lost.';
   if(a)g.tint(walls,C.off);else walls.color.set(C.off);
   staff.forEach((p,i)=>drop(g,p,[1.6+i*.9,0,2.1],a));
   right.set('Lost '+money(r.loss),'num');
   return 'The factory closes. A few workers carry the whole '+money(r.loss)+' loss.';
  },
 ];
 if(fixed)events.push(a=>{
  if(r.paid){
   const bag=g.disc(-2.7,2,0,.5,.3,C.gold);drop(g,bag,[3,.05,2.9],a);
   right.set('Still short '+money(Math.max(0,-r.workers)),'num');
  }
  return r.paid?'Homes pass '+money(r.paid)+' to the workers.':'Nothing passes from the winners to the workers.';
 });
 const ok=fixed?tasks.compensate.solved(c,c):true;
 events.push(()=>!c.open?'No gain and no factory loss from imports.':!fixed?'Total gain '+money(r.net)+', yet the workers are '+money(r.loss)+' worse off.':
  ok?'Workers are made whole and every home still gains.':r.workers<0?'The country gains, but the workers are still worse off.':'Workers are covered, but the homes no longer gain.');
 return steps(r,ok,fixed?'Watch who gains and who loses when shirt imports arrive.':'Twelve homes buy shirts. One town makes them.',events,1200);
}
// Three budgets as columns: the gold part is spent on goods, and a tenth of it comes free.
function basket(g,c){
 const X=i=>(i-1)*3.3,H=4;
 const cols=c.shares.map((share,i)=>{
  g.slab(X(i),0,2.4,1.6,C.floor,.12);
  const h=H*share/100;
  g.box(g.group(X(i),.12,0),1.2,h,1,.05,g.mat(C.gold),0,h/2,0);
  g.box(g.group(X(i),.12+h,0),1.2,H-h,1,.05,g.mat(C.pale),0,(H-h)/2,0);
  g.label(NAMES[i]+' · '+share+'%',X(i),0,1.9);
  return {h,tag:g.label('',X(i),H+1.4,0,'num none'),i};
 });
 g.label('Gold: spent on goods',0,0,3.7);
 const chosen=c.guess-1;
 if(chosen>=0)g.disc(X(chosen),.05,2.9,.3,.12,C.blue);
 const events=cols.map(({h,tag,i})=>a=>{
  const chunk=g.box(g.group(0,0,0),1.25,h/10,1.05,.02,g.mat(C.green),0,0,0);
  const o=chunk.parent,to=[X(i),H+.7,0];o.position.set(X(i),.12+h,0);
  if(a)g.move(o,to,700,.4);else o.position.set(...to);
  tag.set('+'+gain(c.shares[i])+'%','num');
  return NAMES[i]+' gets '+gain(c.shares[i])+'% of its budget back.';
 });
 const ok=tasks.basket.solved(c,c);
 events.push(()=>ok?'The biggest goods share gains the most in proportion.':chosen<0?'No household chosen. Compare the green pieces.':'A bigger green piece sits over another household.');
 return steps(c,ok,'Goods get 10% cheaper. Which green piece will be tallest?',events,1100);
}
export const miss={
 compensate:(s,c)=>HOMES*c.pay<c.lost?'The homes pay '+money(HOMES*c.pay)+' in all, short of the '+money(c.lost)+' the workers lost. The workers are still worse off.'
  :'The workers are covered, but paying '+money(c.pay)+' from a '+money(c.save)+' saving leaves the homes no gain.',
 basket:(s,c)=>!c.guess?'No household was chosen. Compare how much of each budget is spent on goods.'
  :'Household '+NAMES[c.guess-1]+' spends '+c.shares[c.guess-1]+'% on goods, less than another one, so cheaper goods free less of its budget.',
};
