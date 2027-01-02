// Spikes of battle deaths on a timeline, drawn from chance. Pure rules, then the timeline.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Three illustrative stretches of years from one unchanged chance of huge war: each slot is ten years.
export const CENTURIES=[[1,1,9,1,8,1,1,1,1,1],[1,1,1,1,1,1,1,9,1,1],[9,1,1,8,1,1,9,1,1,1]];
export const quiet=a=>{let best=0,n=0;for(const v of a){n=v<5?n+1:0;best=Math.max(best,n)}return best*10};
// Two periods: conflicts and their deaths.
export const PERIODS=[{conflicts:10,deaths:10,people:100},{conflicts:1,deaths:40,people:100},{conflicts:12,deaths:12,people:400}];
export const tasks={
 read:{
  make:r=>({task:'read',want:pick(r,[0,1,2]),measure:0,show:['measure']}),
  q:s=>['You want to know how many wars are being fought.','You want to know how much killing there was in total.','You want to know a person’s risk of dying in battle.'][s.want]+' Which figure do you need?',
  solved:(s,c)=>c.measure===c.want+1,
  answer:s=>({measure:s.want+1}),
  why:s=>['A conflict count says how many, not how deadly.','Battle deaths add up the size of every war.','Deaths per person set the toll against the number alive.'][s.want],
  real:'A record count of conflicts can exist beside a death rate far below mid-century levels.'},
 luck:{
  make:r=>({task:'luck',gap:pick(r,[50,60,70]),verdict:0,show:['verdict']}),
  q:s=>s.gap+' years pass without a great-power war. Huge wars are rare. What can you conclude about their chance?',
  solved:(s,c)=>c.verdict===3,
  answer:()=>({verdict:3}),
  why:()=>'Rare events give little evidence. A long quiet stretch fits a lower chance and also the same chance with some luck.',
  real:'A gap can reflect a real fall in risk, or luck.'},
};
export const figures={deal:{century:0,show:['century']}};
export const button='Let time pass';
export const settings=s=>shown([
 ['century','Same chance, try',CENTURIES.map((_,i)=>[i,['One','Two','Three'][i]])],
 options('measure','Figure',['Choose','Conflict count','Battle deaths','Deaths per person']),
 options('verdict','Chance of war',['Choose','Has fallen','Is unchanged','Cannot tell yet']),
],s);
const spike=(g,x,z,v,a)=>{const h=v*.4,o=g.group(x,.1,z);g.box(o,.55,1,.55,.03,g.mat(v>4?C.red:C.steel),0,.5,0);o.scale.y=a?.01:h;if(a)g.tween(300,q=>o.scale.y=Math.max(.01,h*q));return o};
const X=i=>-4.3+i*.95;
export function timeline(g,c){
 if(c.task==='read')return read(g,c);
 if(c.task==='luck')return luck(g,c);
 const list=CENTURIES[c.century];
 g.link([-4.7,0],[4.7,0],C.steel,.12);
 g.label('Time →',-3,0,2);g.label('Red: huge war',2,0,2);
 const tag=g.label('',0,0,4,'num none');
 const events=[[0,3],[3,6],[6,10]].map(([from,to])=>a=>{
  for(let i=from;i<to;i++)spike(g,X(i),0,list[i],a);
  return list.slice(from,to).some(v=>v>4)?'A huge war falls in these years.':'These years pass without a huge war.';
 });
 events.push(()=>{tag.set('Longest quiet '+quiet(list),'num');return 'Same chance every time, yet the quiet gaps differ.'});
 return steps(list,true,'The chance of a huge war never changes here.',events,1000);
}
function read(g,c){
 const ok=tasks.read.solved(c,c);
 const cols=[-2.8,0,2.8].map((x,i)=>{g.slab(x,0,2.2,2.4,C.floor,.1);g.label(['Early','Middle','Late'][i],x,0,2.4);return x});
 const m=c.measure-1;
 const value=p=>m===0?p.conflicts/12*4:m===1?p.deaths/40*4:p.deaths/p.people/.4*4;
 const text=p=>m===0?String(p.conflicts):m===1?String(p.deaths):(p.deaths/p.people*100).toFixed(0);
 const events=[
  a=>{PERIODS.forEach((p,i)=>{for(let k=0;k<p.conflicts;k++)g.ball(cols[i]-.6+(k%4)*.4,.25,-.8+Math.floor(k/4)*.5,C.red,p.conflicts===1?.6:.14)});return 'Early: many small wars. Middle: one vast war.'},
  a=>{
   if(m<0)return 'No figure chosen yet.';
   PERIODS.forEach((p,i)=>{const h=value(p),o=g.group(cols[i],.1,1);g.box(o,.9,1,.5,.03,g.mat(C.blue),0,.5,0);o.scale.y=a?.01:h;if(a)g.tween(600,q=>o.scale.y=Math.max(.01,h*q));g.label(text(p),cols[i],h+.9,1,'num')});
   return ['Counting conflicts: the late period leads.','Counting deaths: the middle period leads.','Per hundred people: the middle period leads.'][m];
  },
 ];
 events.push(()=>ok?'That figure answers the question.':'That figure answers a different question.');
 return steps(c,ok,'Three periods. Each circle is a conflict.',events,1300);
}
// The same quiet stretch under two different chances.
function luck(g,c){
 const ok=tasks.luck.solved(c,c),n=c.gap/10;
 const rows=[[-2.4,'Lower chance'],[1.8,'Same chance']];
 rows.forEach(([z,name])=>{g.link([-4.7,z],[4.7,z],C.steel,.12);g.label(name,0,0,z+1.7)});
 const events=[
  a=>{rows.forEach(([z])=>spike(g,X(0),z,9,a));return 'Both histories start with a huge war.'},
  a=>{rows.forEach(([z])=>{for(let i=1;i<=n;i++)spike(g,X(i),z,1,a)});return 'Then '+c.gap+' quiet years pass in both.'},
  a=>{spike(g,X(n+1),rows[1][0],9,a);return 'Later, the unchanged chance can still deliver a war.'},
 ];
 events.push(()=>ok?'The quiet years alone cannot tell the two apart.':c.verdict?'The quiet stretch looks the same in both histories.':'No conclusion chosen. Compare the quiet years.');
 return steps(c,ok,'Two worlds: one safer, one not. Watch the gap.',events,1200);
}
export const miss={
 read:(s,c)=>!c.measure?'No figure was chosen. Decide whether you need a count, a total or a risk per person.'
  :['A conflict count','Total battle deaths','Deaths per person'][c.measure-1]+' answers a different question from the one asked here.',
 luck:(s,c)=>!c.verdict?'No conclusion was chosen. Ask whether the quiet stretch could happen in both kinds of world.'
  :'Rare wars give little evidence: '+s.gap+' quiet years fit both a lower chance and an unchanged one.',
};
