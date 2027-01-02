import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Out of 100 deaths and 12 headlines, in an illustrative country.
export const CAUSES={attack:{stories:8,deaths:1},crash:{stories:3,deaths:12},disease:{stories:1,deaths:35}};
export const child=({trend,level})=>({open:trend==='falling'&&level==='high'});
const names={attack:'Attack',crash:'Road crash',disease:'Slow disease'};
export const tasks={
 mismatch:{
  make(r){const goal=pick(r,['stories','deaths']);return {task:'mismatch',goal,cause:'crash',show:['cause']}},
  q:s=>'Find the cause with the most '+(s.goal==='stories'?'headlines':'deaths')+' and see how its other number compares.',
  solved:(s,c)=>c.cause===(s.goal==='stories'?'attack':'disease'),
  answer:s=>({cause:s.goal==='stories'?'attack':'disease'}),
  why:s=>s.goal==='stories'?'The attack fills the headlines while causing the fewest deaths.':'The slow disease causes most deaths while getting the fewest stories.',
  real:'Editors pick what is new and sudden, so count the harm itself.'},
 trend:{
  make(r){return {task:'trend',trend:'flat',level:'low',n:pick(r,[1,2]),show:['trend','level']}},
  q:()=>'Show a case where things are getting better but the problem is far from solved.',
  solved:(s,c)=>child(c).open,
  answer:()=>({trend:'falling',level:'high'}),
  why:()=>'The direction improves while the number still dying stays large. Trend and level are separate facts.',
  real:'Ask how often the harm still happens, not only which way it is moving.'},
};
export const miss={
 mismatch:(s,c)=>names[c.cause]+' has '+CAUSES[c.cause].stories+' headlines and '+CAUSES[c.cause].deaths+' deaths per 100. It is not the one with the most '+(s.goal==='stories'?'headlines':'deaths')+'.',
 trend:(s,c)=>c.trend==='flat'?'Nothing is improving here. The question asks for a falling trend with much harm still left.':'The trend falls but the remaining level is low. Choose a case where many are still affected.',
};
export const figures={wall:{cause:'attack',show:['cause']}};
export const button='Read the news';
export const settings=s=>shown([
 choices('cause','Cause',names),
 choices('trend','Trend',{flat:'Flat',falling:'Falling'}),
 choices('level','Still dying',{low:'Few',high:'Many'}),
],s);

export function timeline(g,c){
 if(c.task==='trend'){
  const start=c.level==='high'?[5,5,5,5]:[2,2,2,2];
  const h=c.trend==='falling'?(c.level==='high'?[8,7,6,5]:[5,3,2,1]):start;
  for(let i=0;i<4;i++)g.label('Decade '+(i+1),-4+i*2.7,0,3);
  g.link([-4.6,0],[4.7,0],C.steel,.12);
  const tag=g.label('',0,0,-4);
  const events=h.map((n,i)=>a=>{for(let k=0;k<n;k++){const o=g.box(g.root,1.2,.36,1.2,.08,g.mat(i===3?C.red:C.steel),-4+i*2.7,.25+k*.42,0);if(a)g.hop(o)}return 'Decade '+(i+1)+': '+n+' blocks of deaths.'});
  events.push(()=>{tag.set(h[3]>=5?'Still many':'Few left','pill');return child(c).open?'Falling, yet still many. Not solved.':c.trend==='falling'?'Falling, and little is left.':'No improvement over the decades.'});
  return steps({},tasks.trend.solved(c,c),'Each column is the deaths in one decade. Watch both direction and height.',events,800);
 }
 const r=CAUSES[c.cause];
 g.slab(0,-3,10.4,2.6,C.steel,.3);
 const pages=[];for(let i=0;i<12;i++)pages.push(g.box(g.root,.7,.15,.9,.04,g.mat(C.white),-4.4+(i%6)*1.75,.4,-3.6+Math.floor(i/6)*1.2));
 const dots=[];for(let i=0;i<100;i++)dots.push(g.disc(-4.4+(i%20)*.46,0,.6+Math.floor(i/20)*.55,.18,.16,C.mute));
 g.label('Headlines',0,0,-5.2);g.label('100 deaths',0,0,4.6);
 const h=g.label('',-3.6,0,-1.1),d=g.label('',3.6,0,-1.1);
 return steps(r,c.task?tasks.mismatch.solved(c,c):true,names[c.cause]+': watch its share of the headlines and of the deaths.',[
  a=>{for(let i=0;i<r.stories;i++){pages[i].material.color.set(C.red);if(a)g.hop(pages[i])}h.set(r.stories+' of 12','pill');return 'It takes '+r.stories+' of 12 headlines.'},
  a=>{for(let i=0;i<r.deaths;i++){dots[i].m.color.set(C.red);if(a)g.hop(dots[i])}d.set(r.deaths+' of 100','pill');return 'It causes '+r.deaths+' of 100 deaths.'},
  ()=>r.stories/12>r.deaths/100?'Loud in the news, small among deaths.':'Quiet in the news, large among deaths.',
 ],1100);
}
