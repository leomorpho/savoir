// A debt column beside an income column over the years, then a sell-off that feeds on itself.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
import {chart,pick} from '../../kit.js';
// Income starts at 100, debt at 80. Illustrative growth and interest rates over four long periods.
export function path({gap,large}){
 const g={growth:[.2,.04],same:[.1,.1],interest:[.04,.2]}[gap];
 const rows=[{income:100,debt:80}];
 for(let i=0;i<4;i++){const p=rows.at(-1);rows.push({income:p.income*(1+g[0]),debt:p.debt*(1+g[1])+(large?14:2)})}
 const ratio=rows.map(r=>Math.round(r.debt/r.income*100));
 return {rows,ratio,falls:ratio[4]<ratio[0],rises:ratio[4]>ratio[0]};
}
export function selloff({own,steps:backs}){
 return {stops:backs,can:own};
}
export const tasks={
 ratio:{
  make(r){const want=pick(r,['fall','rise']);return {task:'ratio',want,gap:'same',large:want==='fall',show:['gap','large']}},
  q:s=>s.want==='fall'?'Make the debt ratio fall while the government keeps borrowing and repays nothing.':'Borrowing stays modest. Make the debt ratio rise all the same.',
  solved:(s,c)=>c.want==='fall'?c.gap==='growth'&&!c.large:c.gap==='interest'&&!c.large,
  answer:s=>({gap:s.want==='fall'?'growth':'interest',large:false}),
  why:s=>s.want==='fall'?'Income outgrows the debt when growth is above interest and new borrowing is modest.':'With interest above growth, the old debt outgrows income even with modest new borrowing.',
  real:'If rates rise above growth, a falling trend can reverse.'},
 jolt:{
  make(r){const want=pick(r,['stop','spiral']);return {task:'jolt',want,own:want==='stop',steps:want==='spiral',show:['own','steps']}},
  q:s=>s.want==='stop'?'Lenders suddenly demand more and funds dump bonds. Stop the spiral, with a central bank that creates the money owed.':'Show that borrowing in its own currency is not enough to stop a sudden spiral.',
  solved:(s,c)=>c.own&&c.steps===(c.want==='stop'),
  answer:s=>({own:true,steps:s.want==='stop'}),
  why:s=>s.want==='stop'?'A central bank that can create the money buys bonds and breaks the chain of forced sales.':'Own money avoids running out, but prices can still spiral while nobody buys.',
  real:'A country with its own currency can still face a sudden jump in borrowing costs.'},
};
export const figures={
 race:{gap:'growth',large:false,show:['gap']},
 spiral:{own:true,steps:false,show:['steps']},
};
export const button='Let time pass';
export const settings=s=>shown([
 choices('gap','Race',{growth:'Growth ahead',same:'Level',interest:'Interest ahead'}),
 toggle('large','Borrowing','Modest','Large'),
 toggle('own','Currency','Shared','Own'),
 toggle('steps','Central bank','Stays out','Buys'),
],s);
export function timeline(g,c){return c.gap?race(g,c):jolt(g,c)}
function race(g,c){
 const r=path(c),max=Math.max(...r.rows.map(x=>Math.max(x.income,x.debt)));
 const draw=chart(g,[
  {title:'Income',cols:r.rows.map(x=>({parts:[[x.income,C.green]]}))},
  {title:'Debt',cols:r.rows.map(x=>({parts:[[x.debt,C.purple]]}))},
 ],max,{high:3});
 draw(0,false);
 const ratio=g.label('Debt is '+r.ratio[0]+'% of income',0,0,-4.6);
 const events=[1,2,3,4].map(i=>a=>{draw(i,a);ratio.set('Debt is '+r.ratio[i]+'% of income',r.ratio[i]>r.ratio[i-1]?'bad':r.ratio[i]<r.ratio[i-1]?'green':'');
  return r.ratio[i]<r.ratio[i-1]?'Income gains on the debt.':'The debt gains on income.'});
 events.push(()=>r.falls?'Nothing was repaid, yet the burden fell.':'The burden grew.');
 return steps(r,c.task?tasks[c.task].solved(c,c):r.falls,'Green is income, purple is debt. Nothing is ever repaid.',events,850);
}
function jolt(g,c){
 const r=selloff(c),stopped=c.own&&c.steps;
 g.slab(0,1.2,10,2.6,C.floor,.1);
 // bond price as a column that loses height with each forced sale
 const price=g.group(3.4,.1,1.2);g.box(price,1.3,1,1.2,.05,g.mat(C.blue),0,.5,0);price.scale.y=3;
 const funds=[0,1,2].map(i=>g.person(-4+i*1.2,1.2,C.purple));
 const bonds=funds.map((_,i)=>{const o=g.group(-4+i*1.2,2,1.2);g.box(o,.7,.5,.1,.03,g.mat(C.gold),0,0,0);return o});
 g.label('Funds',-2.8,0,3.6);const tag=g.label('Bond price',3.4,0,3.6);
 const bank=g.group(0,0,-2.6);
 for(const x of [-.7,0,.7])g.box(bank,.3,1.1,.3,.05,g.mat(C.white),x,.55,0);
 g.box(bank,2.1,.25,.8,.05,g.mat(C.steel),0,1.22,0);
 g.label(c.own?'Own currency':'Shared currency',0,0,-4.8);
 const drop=(v,a)=>{const from=price.scale.y;if(a)g.tween(450,q=>price.scale.y=from+(v-from)*q);else price.scale.y=v};
 const sell=(i,a)=>{const to=[0,1.6,-.6-i*.2];if(a)g.move(bonds[i],to,500,.8);else bonds[i].position.set(...to)};
 return steps(r,c.task?tasks[c.task].solved(c,c):stopped,'Lenders suddenly demand more. Funds hold bonds and may need cash.',[
  a=>{sell(0,a);drop(2.2,a);return 'One fund sells to raise cash, and the price drops.'},
  a=>{sell(1,a);if(stopped){drop(2.5,a);return 'The central bank buys what is sold, and the price steadies.'}drop(1.3,a);return c.steps?'The bank buys but cannot create this currency without limit.':'The lower price forces the next fund to sell.'},
  a=>{if(!stopped){sell(2,a);drop(.5,a);tag.set('Price collapsing','bad')}else tag.set('Price steady','green');
   return stopped?'The others no longer have to sell.':'Each sale forces another. This is a spiral.'},
 ],950);
}
export const miss={
 ratio:(s,c)=>{const r=path(c);return c.want==='fall'?(r.falls&&c.large?'The ratio falls here, but borrowing is large. Keep it modest, as the usual condition.':'The ratio goes from '+r.ratio[0]+'% to '+r.ratio[4]+'%, so income did not outgrow the debt.'):(c.large?'Borrowing is large here. The question asked for a rise with modest borrowing.':'The ratio goes from '+r.ratio[0]+'% to '+r.ratio[4]+'%, so it did not rise as asked.')},
 jolt:(s,c)=>!c.own?'This currency is shared. The case is about a central bank and money of the country’s own.':c.want==='stop'?'The bank stays out, so each sale lowers the price and forces the next one.':'The bank buys here and stops the spiral. The aim was to show what happens without it.',
};
