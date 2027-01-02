// A small pond and a large lake: the total of frogs and the average of their percentage changes can part ways.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const POND={down:1,same:10,up:12},LAKE={down:9000,up:11000};
export function ponds({pond='down',lake='up'}){
 const p=POND[pond],l=LAKE[lake],total=p+l-10010,index=Math.round(((p-10)/10+(l-10000)/10000)/2*100);
 return {p,l,total,index,apart:total>0&&index<=-30};
}
const UNIT={gone:'count',cluster:'average',species:'species',bulk:'weight'};
const ASK={gone:'how many animals there are fewer of',cluster:'where steep declines in monitored populations cluster',species:'how many kinds of mammal are wild',bulk:'how much of all mammal weight is wild'};
export const tasks={
 apart:{
  make:r=>({task:'apart',...pick(r,[{pond:'same',lake:'up'},{pond:'down',lake:'down'},{pond:'same',lake:'down'},{pond:'up',lake:'up'}]),show:['pond','lake']}),
  q:()=>'Make the total number of frogs rise while the average percentage change falls steeply.',
  solved:(s,c)=>ponds(c).apart,
  answer:()=>({pond:'down',lake:'up'}),
  why:()=>'The pond’s collapse counts as much as the lake’s gain in the average, though it holds very few frogs.',
  real:'A wildlife index averages changes in populations, not a count of animals.'},
 unit:{
  make:r=>({task:'unit',ask:pick(r,['gone','cluster','species','bulk']),measure:'none',show:['measure']}),
  q:s=>'You want to know '+ASK[s.ask]+'. Pick the figure that answers it.',
  solved:(s,c)=>c.measure===UNIT[s.ask],
  answer:s=>({measure:UNIT[s.ask]}),
  why:s=>({gone:'Only a count of animals says how many fewer there are.',cluster:'An average of changes flags where populations fall steeply.',species:'Kinds are counted as kinds, not by weight or by headcount.',bulk:'Weight follows numbers and size, which is a separate question.'})[s.ask],
  real:'Before retelling a figure, ask what unit it counts.'},
};
export const miss={
 apart:(s,c)=>ponds(c).total<=0?'The total number of frogs did not rise, so the count and the average do not part ways here.'
  :'The total rose, but no population collapsed, so the average of the changes did not fall steeply.',
 unit:(s,c)=>c.measure==='none'?'No figure was chosen. Decide whether the question is about animals, changes, kinds or weight.'
  :{average:'An average of percentage changes says how populations moved, not how many animals or kinds there are.',count:'A headcount says how many animals there are, not which kinds, how heavy or which places fell most.',species:'A count of species says nothing about how many animals, how heavy or how fast they declined.',weight:'Weight follows a few large or very numerous kinds, so it does not answer a question about something else.'}[c.measure],
};
export const figures={frogs:{pond:'same',lake:'up',show:['pond']}};
export const button='Count the frogs';
export const settings=s=>shown([
 choices('pond','Small pond',{down:'Falls to 1',same:'Stays 10',up:'Rises to 12'}),
 choices('lake','Large lake',{down:'Falls to 9,000',up:'Up to 11,000'}),
 choices('measure','Figure',{none:'Choose',average:'Average change',count:'Animal count',species:'Species count',weight:'Body weight'}),
],s);
function water(g,c){
 const r=ponds(c);
 g.disc(-3.5,0,-1.4,1,.12,C.sky);g.disc(2,0,-1.4,2.7,.12,C.sky);
 g.label('Pond: 10',-3.5,0,-3.6);g.label('Lake: 10,000',2,0,-4.6);
 const frogs=Array.from({length:10},(_,i)=>g.ball(-4.1+(i%4)*.4,.3,-1.8+Math.floor(i/4)*.4,C.green,.15));
 for(let i=0;i<60;i++)g.ball(.2+(i%10)*.4,.3,-2.5+Math.floor(i/10)*.4,C.green,.15);
 const zero=g.group(0,1.1,2.6);g.box(zero,9,.06,.06,.01,g.mat(C.mute),0,0,0);
 g.label('Total change',-2.6,0,4.4);g.label('Average change',2.6,0,4.4);
 const col=(x,v,colour,a)=>{const h=Math.max(.05,Math.abs(v)/100*1.6),o=g.group(x,1.1,2.6);g.box(o,1,h,.6,.03,g.mat(colour),0,v<0?-h/2:h/2,0);if(a)g.tween(500,q=>o.scale.y=q||.001)};
 const total=g.label('',-2.6,0,.9,'num none'),idx=g.label('',2.6,0,.9,'num none');
 const events=[
  a=>{frogs.slice(r.p).forEach(f=>f.visible=false);if(r.p>10){const o=g.ball(-3.3,.3,-.8,C.green,.15);g.ball(-2.9,.3,-.8,C.green,.15);if(a)g.hop(o)}return 'The pond now holds '+r.p+'. The lake holds '+r.l.toLocaleString('en')+'.'},
  a=>{const pct=r.total/10010*100;col(-2.6,pct*4,r.total>0?C.blue:C.gold,a);total.set((r.total>0?'+':'−')+Math.abs(r.total),'num');return 'All the frogs together: '+(r.total>0?'there are more than before.':'there are fewer than before.')},
  a=>{col(2.6,r.index,r.index<0?C.gold:C.blue,a);idx.set((r.index>0?'+':r.index<0?'−':'')+Math.abs(r.index)+'%','num');return r.apart?'More frogs, yet the average change is steeply down.':'The average gives the small pond as much say as the huge lake.'},
 ];
 return steps(r,c.task?tasks.apart.solved(c,c):true,'One dot in the lake stands for many frogs. Watch both results.',events,1100);
}
function units(g,c){
 const xs={average:-3.9,count:-1.3,species:1.3,weight:3.9},names={average:'Changes',count:'Animals',species:'Kinds',weight:'Weight'};
 for(const [k,x] of Object.entries(xs)){g.slab(x,0,2.2,2.8,k===c.measure?C.pale:C.floor,.08);g.label(names[k],x,0,2.4)}
 for(const s of [-.45,.45]){const o=g.group(-3.9+s,.1,0);g.box(o,.5,s<0?1.6:.5,.6,.04,g.mat(C.gold),0,s<0?.8:.25,0)}
 for(let i=0;i<9;i++)g.ball(-1.9+(i%3)*.55,.3,-.6+Math.floor(i/3)*.55,C.green,.2);
 [C.purple,C.cyan,C.pink].forEach((col,i)=>g.ball(.8+i*.5,.4,0,col,.25+i*.04));
 const pan=g.group(3.9,.1,0);g.box(pan,1.5,.3,1.2,.05,g.mat(C.steel),0,.15,0);g.box(pan,1,1,.8,.1,g.mat(C.brown),0,.8,0);
 const tag=g.label('',0,0,-3.7,'num none');
 const right=c.measure===UNIT[c.ask];
 const events=[
  ()=>'Four figures, four different things being counted.',
  a=>{if(xs[c.measure]==null)return 'No figure is picked.';const p=g.ball(xs[c.measure],2.6,0,C.blue,.3);if(a)g.hop(p);return 'The blue marker is on the figure you picked.'},
  ()=>{tag.set(right?'Answers it':'Other question','num');return right?'This figure counts the thing the question is about.':'This figure answers a different question.'},
 ];
 return steps({right},tasks.unit.solved(c,c),'You want to know '+ASK[c.ask]+'.',events,1000);
}
export const timeline=(g,c)=>c.task==='unit'?units(g,c):water(g,c);
