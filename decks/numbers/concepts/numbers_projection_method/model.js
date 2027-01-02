import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';

const pick=(r,a)=>a[Math.floor(r()*a.length)];
// An illustrative population now, then 25, 50 and 75 years on, under three birth assumptions.
export const PATHS={low:[10,11,10,8],mid:[10,11.2,12,12],high:[10,11.4,14,17]};
export const spread=year=>PATHS.high[year/25]-PATHS.low[year/25];
export const total=({scope,moves})=>({surprise:scope==='country'&&moves!=='none'});
export const tasks={
 horizon:{
  make(r){const goal=pick(r,['apart','close']);return {task:'horizon',goal,year:50,show:['year']}},
  q:s=>'Two teams start from the same people. Find the year at which their paths are '+(s.goal==='apart'?'furthest apart.':'closest.'),
  solved:(s,c)=>c.year===(s.goal==='apart'?75:25),
  answer:s=>({year:s.goal==='apart'?75:25}),
  why:s=>s.goal==='apart'?'Differences in births compound across generations, so the gap is widest furthest ahead.':'Most people in the near future are already born, so the paths barely differ.',
  real:'Quote a long-range figure with its source and edition.'},
 surprise:{
  make(r){return {task:'surprise',scope:'world',moves:'none',n:pick(r,[1,2]),show:['scope','moves']}},
  q:()=>'A sudden wave of people moves. Make it upset the total being forecast.',
  solved:(s,c)=>total(c).surprise,
  answer:()=>({scope:'country',moves:'wave'}),
  why:()=>'Moves across a border change one country. For the world the same moves cancel.',
  real:'Migration can make a national forecast less predictable than the world’s.'},
};
export const miss={
 horizon:(s,c)=>'At '+c.year+' years the paths differ by '+Math.round(spread(c.year)*10)/10+'. That is not the '+(s.goal==='apart'?'widest':'smallest')+' gap among the years offered.',
 surprise:(s,c)=>c.moves==='none'?'Nobody moves, so there is no surprise to upset either total.':'For the world the movers leave one place and arrive in another, so the total stays the same.',
};
export const figures={fan:{births:'mid',show:['births']}};
export const button='Project forward';
export const settings=s=>shown([
 choices('births','Future births',{low:'Stay low',mid:'Recover partly',high:'Stay high'}),
 ['year','Years ahead',[[25,'25'],[50,'50'],[75,'75']]],
 choices('scope','Forecast for',{world:'The world',country:'One country'}),
 choices('moves','Migration',{none:'None',wave:'A wave'}),
],s);

export function timeline(g,c){
 if(c.task==='surprise'){
  const r=total(c);
  g.slab(-2.8,0,4.4,4.6,C.mint);g.slab(2.8,0,4.4,4.6,C.pale);
  g.label('Country one',-2.8,0,-3.6);g.label('Country two',2.8,0,-3.6);
  const p=[];for(let i=0;i<12;i++)p.push(g.person(i<6?-4+(i%3)*1.1:1.6+(i%3)*1.1,Math.floor((i%6)/3)*1.7-.6,C.mute));
  const tag=g.label('',0,0,3.9);
  return steps(r,tasks.surprise.solved(c,c),'Two countries make up this whole world. Watch the total you are forecasting.',[
   a=>{if(c.moves==='wave')p.slice(9).forEach((o,i)=>{o.m.color.set(C.gold);const to=[-2.9+i*1.1,0,1.9];if(a)g.move(o,to,500,1);else o.position.set(...to)});return c.moves==='wave'?'Three people move from country two to country one.':'Nobody moves.'},
   ()=>{const n=c.scope==='world'?12:c.moves==='wave'?9:6;tag.set((c.scope==='world'?'World: ':'Country one: ')+n,'pill');return r.surprise?'Country one jumps from 6 to 9. A forecast made without the wave misses it.':c.scope==='world'?'The world still has 12. The moves cancel.':'Country one still has 6.'},
  ],1200);
 }
 const X=k=>-4.2+k*2.8,H=v=>v*.22;
 const col=(k,v,color,dx,a)=>{const o=g.box(g.root,.6,H(v),.9,.08,g.mat(color),X(k)+dx,H(v)/2,0);if(a)g.hop(o)};
 ['Now','+25','+50','+75'].forEach((t,k)=>g.label(t,X(k),0,2.2));
 col(0,10,C.steel,0);
 const tag=g.label('',0,0,-3.6);
 if(c.task==='horizon'){
  const k=c.year/25;
  return steps({},tasks.horizon.solved(c,c),'Two teams, one starting count. Blue expects low births, gold high ones.',[
   a=>{col(k,PATHS.low[k],C.blue,-.4,a);col(k,PATHS.high[k],C.gold,.4,a);return 'At '+c.year+' years ahead: '+PATHS.low[k]+' against '+PATHS.high[k]+'.'},
   ()=>{tag.set('Gap '+Math.round(spread(c.year)*10)/10,'pill');return c.year===25?'A small gap: most of these people are alive now.':c.year===50?'The gap has grown with each generation.':'A wide gap, built from compounding births.'},
  ],1100);
 }
 const path=PATHS[c.births],color=c.births==='low'?C.blue:c.births==='high'?C.gold:C.purple;
 const events=[1,2,3].map(k=>a=>{for(const other of Object.keys(PATHS))if(other!==c.births)g.disc(X(k)+(other==='low'?-.55:.55),H(PATHS[other][k]),0,.18,.12,C.mute);col(k,path[k],color,0,a);tag.set('Spread '+Math.round(spread(k*25)*10)/10,'pill');return 'After '+k*25+' years this path gives '+path[k]+'. Grey marks are the other paths.'});
 events.push(()=>'The three paths stay close at first and fan out later.');
 return steps({},true,'Today’s count is known. Assumed births shape what comes after.',events,900);
}
