// Pupils at a school gate with test scores, and a score line around a closure. Pure rules, then the gate.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const STAY=[70,70,70,70],LEFT=40;
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
// Illustrative scores. stay: the weaker pupils who once would have left now remain and sit the test.
export function sim({stay=false,extra=2}){
 const tested=stay?[...STAY,...Array(extra).fill(LEFT+5)]:STAY;
 return {tested,average:mean(tested),same:mean(STAY)};
}
export const tasks={
 mix:{
  make:r=>({task:'mix',extra:pick(r,[2,3]),compare:0,show:['compare']}),
  q:s=>'A school keeps '+s.extra+' more weaker pupils than last year, and they sit the test. Which comparison tells whether the others learned less?',
  solved:(s,c)=>c.compare===2,
  answer:()=>({compare:2}),
  why:()=>'Comparing pupils like last year’s holds the group steady. The overall average fell because the group changed, not necessarily the learning.',
  real:'A fall is still worth investigating, especially if the mix stayed stable.'},
 timing:{
  make:r=>({task:'timing',slide:pick(r,[false,true]),verdict:0,show:['verdict']}),
  q:s=>s.slide?'Scores were already slipping before schools closed and fell again after reopening. Could closures be the whole explanation?':'Scores held steady for years, fell during closures and recovered after. Could closures be the main explanation?',
  solved:(s,c)=>c.verdict===(c.slide?2:1),
  answer:s=>({verdict:s.slide?2:1}),
  why:s=>s.slide?'A temporary shock cannot alone explain a slide that began before it and went on after it.':'The fall begins and ends with the closures, so the timing fits them, though timing alone does not prove it.',
  real:'Causes of the recent falls remain unsettled.'},
};
export const figures={gate:{stay:false,extra:2,show:['stay']}};
export const button='Give the test';
export const settings=s=>shown([
 toggle('stay','Weaker pupils','Leave','Stay'),
 options('compare','Compare',['Whole average','Top pupil only','Matched pupils']),
 options('verdict','Closures',['Choose','Fit the timing','Not the whole story']),
],s);
export function timeline(g,c){
 if(c.task==='timing')return line(g,c);
 const mixing=c.task==='mix',stay=mixing||c.stay;
 const r=sim({stay,extra:c.extra??2});
 g.box(g.group(0,0,-2.2),.2,1.6,.2,.05,g.mat(C.steel),0,.8,0);g.box(g.group(0,0,2.2),.2,1.6,.2,.05,g.mat(C.steel),0,.8,0);
 g.label('School',-2.6,0,-5.6);g.label('Left school',2.8,0,-5.6);
 const old=STAY.map((v,i)=>{const p=g.person(-4+(i%2)*1.6,-1+Math.floor(i/2)*2,C.purple);g.label(String(v),p.position.x,2.2,p.position.z);return p});
 const more=Array.from({length:c.extra??2},(_,i)=>g.person(2+i*1.2,0,C.cyan));
 const tag=g.label('Average '+r.same,0,0,4.4,'num');
 const events=[
  a=>{
   if(!stay){return 'The weaker pupils leave, and do not sit the test.'}
   more.forEach((p,i)=>{const to=[-1.2,0,-1.8+i*1.7];if(a)g.move(p,to,700,.8);else p.position.set(...to)});
   return 'This year the weaker pupils stay and sit the test too.';
  },
  a=>{tag.set('Average '+Math.round(r.average),'num');return stay?'The average falls, yet the first pupils score the same.':'The average is taken over the same four pupils.'},
 ];
 if(mixing)events.push(a=>{
  const list=c.compare===0?[...old,...more]:c.compare===1?old.slice(0,1):old;
  list.forEach(p=>{p.m.color.set(C.gold);if(a)g.hop(p)});
  tag.set(c.compare===0?'Average '+Math.round(r.average):c.compare===1?'Top 70':'Matched 70','num');
  return ['The whole average mixes two different groups.','One pupil says little about the rest.','The same kind of pupils score as before.'][c.compare];
 });
 const ok=mixing?tasks.mix.solved(c,c):true;
 events.push(()=>mixing?(ok?'Learning held. The group changed.':'This cannot separate learning from who sat.'):stay?'A lower average, with no pupil learning less.':'No change in who sat the test.');
 return steps(r,ok,'Four pupils score 70. Who sits the next test?',events,1300);
}
// Scores over seven tests, with the closure in the middle.
function line(g,c){
 const ok=tasks.timing.solved(c,c);
 const scores=c.slide?[4.4,3.9,3.4,2.2,1.8,1.4]:[4,4,4,2.2,4,4],X=i=>-4+i*1.6;
 g.slab(X(3),0,1.6,3,C.blush,.08);g.label('Closures',X(3),0,2.6);g.label('Years →',-3.6,0,2.6);
 const events=[[0,3],[3,4],[4,6]].map(([from,to],k)=>a=>{
  for(let i=from;i<to;i++){const h=scores[i]*.7,o=g.group(X(i),.1,0);g.box(o,.9,1,.9,.04,g.mat(C.blue),0,.5,0);o.scale.y=a?.01:h;if(a)g.tween(500,q=>o.scale.y=Math.max(.01,h*q))}
  return [c.slide?'Before closures, scores were already slipping.':'Before closures, scores held steady.','Scores fall sharply while schools are closed.',c.slide?'After reopening, the slide goes on.':'After reopening, scores recover.'][k];
 });
 events.push(()=>ok?'That judgment matches the timing.':c.verdict?'The timing points the other way.':'No judgment chosen. Look before and after.');
 return steps(c,ok,'Bars are test scores over the years.',events,1100);
}
export const miss={
 mix:(s,c)=>c.compare===0?'The whole average now includes pupils who used to leave, so it mixes group change with learning.'
  :'A single top pupil cannot show whether pupils like last year’s learned less.',
 timing:(s,c)=>!c.verdict?'No judgment was chosen. Compare when the fall starts and ends with when schools closed.'
  :s.slide?'The slide began before closures and continued after, so closures alone cannot explain it.':'The fall starts and ends with the closures, so nothing here shows a longer slide.',
};
