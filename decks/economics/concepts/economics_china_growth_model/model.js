// Later roads carry less while every loan stays, and cheap loans are paid for by savers.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';

// What road 1 to 5 adds each year, in coins.
export const ADDS=[6,4,3,1.5,.5];
export const net=(n,loan)=>ADDS.slice(0,n).reduce((a,b)=>a+b,0)-n*loan;
export const spend=c=>c.rate==='fair'?6:3;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const last=loan=>ADDS.filter(v=>v>loan).length;
export const tasks={
 stop:{
  make:r=>({task:'stop',loan:pick(r,[2,3.5]),roads:1,show:['roads']}),
  q:s=>'Each road’s loan costs '+s.loan+' coins a year. Build up to the last road that adds more than its loan.',
  solved:(s,c)=>c.roads===last(s.loan),
  answer:s=>({roads:last(s.loan)}),
  why:s=>'Road '+last(s.loan)+' adds more than '+s.loan+' coins. The next one adds less, though its loan must still be paid.',
  real:'Using existing roads and assets better can add more than building again.'},
 saver:{
  make:r=>({task:'saver',who:pick(r,['families','workers']),rate:'low',show:['rate']}),
  q:s=>'A state bank pays '+s.who+' very little on savings and lends cheaply to builders. Change it so households can spend more.',
  solved:(s,c)=>c.rate==='fair',
  answer:()=>({rate:'fair'}),
  why:()=>'A fair return on savings moves income to households. Builders, who gained from cheap loans, now pay more.',
  real:'Raising consumption means shifting income away from groups that benefited.'},
};
export const miss={
 stop:(s,c)=>c.roads<last(s.loan)?'A further road still adds more than its loan costs, so stopping here leaves a useful project undone.':'Road '+c.roads+' adds only '+ADDS[c.roads-1]+' coins against a loan of '+s.loan+'. Debt grows faster than what the road earns.',
 saver:()=>'Savers earn very little, so household income stays low while builders keep the cheap funds.',
};
export const figures={roads:{roads:1,loan:2,show:['roads']}};
export const button='Build the roads';
export const settings=s=>shown([numbers('roads','Roads built',[1,2,3,4,5]),choices('rate','Savings pay',{low:'Very little',fair:'A fair rate'})],s);
export function timeline(g,c){
 if(c.task==='saver')return saver(g,c);
 const n=c.roads,ok=c.task?n===last(c.loan):n<=3;
 const towns=[[-4,-2.6],[4,-2.6],[-4,1.6],[4,1.6],[0,-4],[0,-.5]];
 const pairs=[[0,1],[2,3],[0,2],[1,3],[4,5]];
 for(const [x,z] of towns){g.slab(x,z,1.2,1.1,C.mist,.16);g.box(g.group(x,.16,z),.6,.5,.5,.05,g.mat(C.wood),0,.25,0)}
 g.label('Towns',0,0,-5.6);
 const debt=g.label('Debt: 0',-2.6,0,5.4),yearly=g.label('Road adds',2.6,0,5.4);
 const events=Array.from({length:n},(_,i)=>a=>{
  const [p,q]=pairs[i],A=towns[p],B=towns[q];
  g.link(A,B,C.off,.55);
  const cars=Math.round(ADDS[i]);
  for(let k=1;k<=Math.max(1,cars);k++){const t=k/(Math.max(1,cars)+1),car=g.disc(A[0]+(B[0]-A[0])*t,.1,A[1]+(B[1]-A[1])*t,.17,.25,C.cyan);if(a)g.hop(car)}
  g.box(g.group(-3.4+i*.55,0,3.7),.45,.4+i*.3,.6,.05,g.mat(C.red),0,(.4+i*.3)/2,0);
  debt.set('Debt: '+(i+1)+' loans');yearly.set('Road '+(i+1)+' adds '+ADDS[i]);
  if(i<n-1)return 'Road '+(i+1)+' adds '+ADDS[i]+' coins a year, and its loan joins the pile.';
  if(c.task)return ok?'Each road built so far earns more than its loan. The next would not.':n<last(c.loan)?'A road that would more than repay its loan is still unbuilt.':'The latest road earns less than its loan costs each year.';
  return n<=3?'The early roads carry plenty of traffic.':'The new roads carry little traffic, while their loans stay in full.';
 });
 return steps({},ok,'Watch the traffic on each new road, and the pile of loans.',events,1000);
}
function saver(g,c){
 const ok=c.rate==='fair',v=spend(c);
 const spot=(x,z,col,name)=>{g.slab(x,z,2.8,2.4,col);g.label(name,x,0,z-2)};
 spot(-3.5,-1,C.mint,'Households');spot(0,-1,C.pale,'Bank');spot(3.5,-1,C.steel,'Builders');
 g.person(-4.3,-1,C.purple);g.slab(-3.5,3.4,2.8,1.8,C.mist);g.label('Shop',-3.5,0,5.2);
 const coins=Array.from({length:9},(_,i)=>g.disc(-.5+(i%3)*.5,.22+Math.floor(i/3)*.25,-1,.24,.22,C.gold));
 return steps({},ok,'The bank holds the savings and what they earn. Watch who receives it.',[
  a=>{const home=ok?6:3;coins.forEach((k,i)=>{const h=i<home,j=h?i:i-home;place(g,k,(h?-3.5:3)+(j%3)*.5,.22+Math.floor(j/3)*.25,-1,a)});
   return ok?'Savers get a fair return, and builders pay more to borrow.':'Savers get very little. Cheap funds flow to the builders.'},
  a=>{for(let i=0;i<v;i++){const k=g.disc(-4.3+(i%3)*.7,.22,3+Math.floor(i/3)*.7,.24,.22,C.gold);if(a)g.hop(k)}
   return ok?'Households have more income, so more is spent at the shop.':'Households have little income from saving, so spending stays low.'},
 ],1400);
}
