// Five pay stacks with an average rail and a middle person, and the same households with public spending added. Pure rules, then coins.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const PAY=[2,3,4,5,6];
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,mid=a=>[...a].sort((x,y)=>x-y)[2];
// who: who gets the raise of 5 units in all.
export function sim({who='top'}){
 const after=PAY.map((v,i)=>v+(who==='all'?1:who==='top'?(i===4?5:0):(i<2?2.5:0)));
 return {after,average:mean(after)-mean(PAY),middle:mid(after)-mid(PAY)};
}
// rule: how the value of roads and schools is credited to households earning 10, 20 and 70.
export function credit({rule='equal'}){
 const income=[10,20,70],share=rule==='equal'?[20,20,20]:rule==='proportional'?[6,12,42]:[0,0,60];
 const total=income.map((v,i)=>v+share[i]);
 return {income,share,total,ratio:total[2]/total[0]};
}
export const tasks={
 raise:{
  make:r=>{const want=pick(r,['apart','together']);return {task:'raise',want,who:'bottom',show:['who']}},
  q:s=>s.want==='apart'?'Five workers share a raise. Make average pay rise while the middle worker gains nothing.':'Five workers share a raise. Make the middle worker’s pay rise by as much as the average.',
  solved:(s,c)=>c.who===(c.want==='apart'?'top':'all'),
  answer:s=>({who:s.want==='apart'?'top':'all'}),
  why:s=>s.want==='apart'?'The average counts every coin, while the median follows the middle person, who got none.':'When everyone gains alike, the middle worker moves with the average.',
  real:'A chart setting average output against median pay mixes growth with how it is shared.'},
 credit:{
  make:r=>{const want=pick(r,['same','narrow','wide']);return {task:'credit',want,rule:want==='same'?'equal':'proportional',show:['rule']}},
  q:s=>'Households earn 10, 20 and 70. Credit 60 of public spending so that the top-to-bottom ratio '+({same:'stays as it was.',narrow:'shrinks.',wide:'grows.'})[s.want],
  solved:(s,c)=>c.rule===({same:'proportional',narrow:'equal',wide:'top'})[c.want],
  answer:s=>({rule:({same:'proportional',narrow:'equal',wide:'top'})[s.want]}),
  why:s=>({same:'Credit in proportion to income scales everyone alike, so ratios do not move.',narrow:'An equal slice is a far bigger rise for the poorest household.',wide:'Crediting it all to the top raises only the largest income.'})[s.want]+' No receipt says which rule is right.',
  real:'Defence and roads send no household a bill, so a researcher has to choose, and estimates drift apart.'},
};
export const figures={
 raise:{who:'top',show:['who']},
 roads:{rule:'equal',show:['rule']},
};
export const button='Share it out';
export const settings=s=>shown([
 ['who','Raise goes to',[['top','The top one'],['all','All alike'],['bottom','The lowest two']]],
 ['rule','Credit spending',[['equal','Equal slices'],['proportional','By income'],['top','To the top']]],
],s);
function households(g,c){
 const r=credit(c),H=v=>v/30,X=i=>(i-1)*3.2,task=tasks[c.task];
 const names=['Low','Middle','High'];
 const rows=r.income.map((v,i)=>{g.slab(X(i),0,2.4,1.5,C.floor,.1);g.label(names[i],X(i),0,2);
  g.box(g.group(X(i),.1,0),1,H(v),.9,.03,g.mat(C.blue),0,H(v)/2,0);
  return g.label(String(v),X(i),0,-1.9,'num')});
 g.label('<span style="color:'+C.blue+'">■</span> income',-2.2,0,-3.9);g.label('<span style="color:'+C.gold+'">■</span> public spending',1.9,0,-3.9);
 const ratio=g.label('Top is '+(r.income[2]/r.income[0]).toFixed(1)+'× bottom',0,0,3.7,'num');
 const events=r.share.map((s,i)=>a=>{if(s){const o=g.group(X(i),.1+H(r.income[i]),0);g.box(o,1,H(s),.9,.03,g.mat(C.gold),0,H(s)/2,0);if(a)g.hop(o)}rows[i].set(String(r.total[i]));if(i===2)ratio.set('Top is '+r.ratio.toFixed(1)+'× bottom');return names[i]+' income household is credited '+s+'.'});
 events.push(()=>'The top now has '+r.ratio.toFixed(1)+' times the bottom. It had 7.0 times before.');
 return steps(r,task?task.solved(c,c):true,'Three households. Public spending of 60 has to be credited to someone.',events,800);
}
export function timeline(g,c){
 if('rule' in c)return households(g,c);
 const r=sim(c),task=tasks[c.task],X=i=>(i-2)*1.75;
 const coin=(i,k,col)=>g.disc(X(i),.1+k*.3,0,.55,.26,col);
 PAY.forEach((v,i)=>{g.slab(X(i),0,1.5,1.5,i===2?C.pale:C.floor,.1);for(let k=0;k<v;k++)coin(i,k,C.blue)});
 g.label('Middle worker',0,0,2.1);
 const rail=g.group(0,.1+mean(PAY)*.3,.75);g.box(rail,8.8,.08,.08,.02,g.mat(C.red),0,0,0);
 const avg=g.label('Average '+mean(PAY),-2.6,0,3.6,'num'),med=g.label('Middle '+mid(PAY),2.6,0,3.6,'num');
 g.label('<span style="color:'+C.red+'">▬</span> average',-3.6,0,-4);g.label('<span style="color:'+C.gold+'">■</span> the raise',3.3,0,-4);
 const events=[
  a=>{PAY.forEach((v,i)=>{const more=r.after[i]-v;for(let k=0;k<Math.round(more);k++){const o=coin(i,v+k,C.gold);if(a)g.hop(o)}});return c.who==='top'?'Five new coins all go to the top earner.':c.who==='all'?'Each worker gets one new coin.':'The new coins go to the two lowest paid.'},
  a=>{const to=.1+mean(r.after)*.3;if(a)g.move(rail,[0,to,.75],500);else rail.position.y=to;avg.set('Average '+mean(r.after));med.set('Middle '+mid(r.after));return 'Average rose by '+r.average+'. The middle rose by '+r.middle+'.'},
 ];
 events.push(()=>r.middle===r.average?'Here the average and the middle tell the same story.':r.middle?'The middle rose by a different amount than the average.':'The average climbed, and the middle worker gained nothing.');
 return steps(r,task?task.solved(c,c):r.middle===r.average,'Each stack is one worker’s pay. The red rail marks the average.',events,900);
}
export const miss={
 raise:(s,c)=>{if(tasks.raise.solved(s,c))return '';const r=sim(c);return c.want==='apart'?'The middle worker’s pay moved by '+r.middle+'. To leave it unchanged, the raise must miss the middle and those just above it.':'The average rose by '+r.average+' but the middle by '+r.middle+'. A raise that misses the middle worker separates the two.'},
 credit:(s,c)=>{if(tasks.credit.solved(s,c))return '';const x=credit(c).ratio;return 'This rule leaves the top with '+x.toFixed(1)+' times the bottom, against 7.0 before. The ratio was meant to '+({same:'stay the same.',narrow:'shrink.',wide:'grow.'})[c.want]},
};
