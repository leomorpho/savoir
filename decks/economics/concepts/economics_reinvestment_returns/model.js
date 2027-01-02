// Sites from best to worst against the return the money could earn elsewhere; then a factory over its whole life.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers} from '../../../../cards/steps.js';
import {pick,chart} from '../../kit.js';
const SITES=[14,11,9,6,4];
export function shops({open=5,need=8}){
 const worth=SITES.filter(v=>v>need).length,good=Math.min(open,worth);
 return {worth,good,bad:open-good,ok:open===worth};
}
export function factory({later='strong',window='first',call='no'}){
 const cash=later==='strong'?[1,6,8,8]:[1,2,2,2],cost=12;
 const total=cash.reduce((a,b)=>a+b,0),worth=total>cost;
 return {cash,cost,total,worth,ok:window==='life'&&call===(worth?'build':'no')};
}
export const tasks={
 stop:{
  make:r=>({task:'stop',need:pick(r,[10,8,5]),open:5,show:['open']}),
  q:s=>'Money used elsewhere at similar risk would earn '+s.need+'%. Open every shop that is worth it, and no more.',
  solved:(s,c)=>shops(c).ok,
  answer:s=>({open:shops(s).worth}),
  why:s=>'Each next site is weaker. Open while the site beats '+s.need+'%, then stop, even though later ones still make a profit.',
  real:'A new shop can also draw customers away from an existing one.'},
 life:{
  make:r=>({task:'life',later:pick(r,['strong','weak']),window:'first',call:'no',show:['window','call']}),
  q:()=>'A new factory earns little in year one. Judge it on the right evidence and decide whether to build.',
  solved:(s,c)=>factory(c).ok,
  answer:s=>({window:'life',call:factory(s).worth?'build':'no'}),
  why:s=>'Year one cannot decide. '+(s.later==='strong'?'Later cash more than repays the cost here.':'Even the whole life does not repay the cost here.'),
  real:'Later cash is a forecast and must also repay the wait and the risk.'},
};
export const miss={
 stop:(s,c)=>c.open>shops(s).worth?'You opened a site that returns less than the money would earn elsewhere. It adds profit but loses value.'
  :'You stopped too early. A site above the line still beats what the money could earn elsewhere.',
 life:(s,c)=>c.window==='first'?'Year one alone looks weak whatever comes later, so it cannot tell a good factory from a poor one.'
  :factory(s).worth?'Over its life the factory returns far more than it costs, yet you turned it down.':'Over its whole life the cash never covers the cost, so building it loses money.',
};
export const figures={sites:{open:1,need:8,show:['open']}};
export const button='Open the shops';
export const settings=s=>shown([
 numbers('open','Shops to open',[1,2,3,4,5]),
 choices('window','Judge by',{first:'Year one',life:'Whole life'}),
 choices('call','Decision',{no:'Do not build',build:'Build'}),
],s);
function row(g,c){
 const r=shops(c),k=.24,X=i=>-4+i*2;
 g.slab(0,0,10.6,2,C.floor,.08);
 g.label('Best site',X(0),0,2.1);g.label('Worst site',X(4),0,2.1);
 const rail=g.group(0,.08+c.need*k,.75);g.box(rail,10.4,.09,.09,.02,g.mat(C.red),0,0,0);
 const tag=g.label('',0,0,3.8,'num none');g.label('<span style="color:'+C.red+'">▌</span> earned elsewhere: '+c.need+'%',0,0,-2.8);
 const events=Array.from({length:c.open},(_,i)=>a=>{
  const good=SITES[i]>c.need,o=g.group(X(i),.08,0);g.box(o,1.3,SITES[i]*k,1,.05,g.mat(good?C.green:C.gold),0,SITES[i]*k/2,0);
  if(a)g.tween(420,q=>o.scale.y=q||.001);
  return 'Shop '+(i+1)+' returns '+SITES[i]+'%: '+(good?'above':'below')+' the red line.';
 });
 events.push(()=>{tag.set(r.bad?'Too many':r.ok?'Just right':'Too few','num');
  return r.bad?'Gold shops still profit, but that money would earn more elsewhere.':r.ok?'Every shop worth its money is open, and no weaker one.':'A site that beats the line is still unopened.'});
 return steps(r,c.task?tasks.stop.solved(c,c):!r.bad,'Height is each site’s expected return, best first.',events,800);
}
function life(g,c){
 const r=factory(c),years=c.window==='life'?r.cash.length:1;
 const draw=chart(g,[
  {title:'Cost',cols:Array.from({length:4},()=>({parts:[[r.cost,C.red]],text:'$12'}))},
  {title:'Cash back',mark:r.cost,cols:r.cash.map((_,i)=>({parts:r.cash.slice(0,i+1).map((v,k)=>[v,k?C.sky:C.green]),text:'$'+r.cash.slice(0,i+1).reduce((a,b)=>a+b,0)}))},
 ],24);
 draw(0,false);
 const events=[];
 for(let i=1;i<years;i++)events.push(a=>{draw(i,a);return 'Year '+(i+1)+' adds its cash to the total.'});
 events.push(()=>c.window==='first'?'Only year one is counted: $1 against $12.':'The whole life returns $'+r.total+' against a cost of $12.');
 events.push(()=>r.ok?'Right evidence, right call. A forecast can still be wrong.':c.window==='first'?'One weak year says little about a long investment.':'The decision does not match what the whole life shows.');
 return steps(r,c.task?tasks.life.solved(c,c):r.worth,'Red is the cost. Watch the cash the factory brings back.',events,1000);
}
export const timeline=(g,c)=>c.task==='life'?life(g,c):row(g,c);
