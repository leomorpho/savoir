// A recovery site brings back login, database and app, in that order. slow: the part that takes an hour from cold.
// warm: the only part kept running as a standby. cold: the only part that is not. A tile is ten minutes.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';
import {database,padlock,flag} from '../../../../cards/parts.js';
export const PARTS=['login','database','app'],TARGET=6;
export function sim({slow,warm,cold}){
 const tiles=PARTS.map(p=>(cold?p!==cold:p===warm)?1:p===slow?6:2);
 const total=tiles.reduce((a,b)=>a+b,0);
 return {tiles,total,minutes:total*10,met:total<=TARGET};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const name={login:'login',database:'database',app:'app'};
const slowly=s=>'From cold, the '+name[s.slow]+' takes 60 minutes and each other part 20. A warm part takes 10.';
export const tasks={
 fix:{
  make(r){const slow=pick(r,PARTS);return {task:'fix',slow,warm:pick(r,PARTS.filter(p=>p!==slow)),show:['warm']}},
  q:s=>slowly(s)+' You can pay to Keep warm one part. Choose it so that the service is back within 60 minutes.',
  solved:(s,c)=>sim(c).met,
  answer:s=>({warm:s.slow}),
  why:s=>'The parts come back one after another. Only warming the <kbd>'+title(s.slow)+'</kbd>, the slow one, saves enough time.',
  real:'Time each part of a real recovery, then spend the standby money on what makes the path long.'},
 break:{
  make(r){const slow=pick(r,PARTS);return {task:'break',slow,cold:pick(r,PARTS.filter(p=>p!==slow)),show:['cold']}},
  q:s=>slowly(s)+' Two parts are kept warm. Choose which one to Leave cold so that recovery takes longer than 60 minutes.',
  solved:(s,c)=>!sim(c).met,
  answer:s=>({cold:s.slow}),
  why:s=>'With the <kbd>'+title(s.slow)+'</kbd> cold, its hour alone fills the whole target. Two warm parts out of three do not help.',
  real:'A recovery plan is as slow as its whole chain. Standby copies of the easy parts can hide the hard one.'},
};
function title(p){return p[0].toUpperCase()+p.slice(1)}
export const figures={chain:{slow:'database',warm:'app',show:['warm']}};
export const button='Start the recovery';
const parts={login:'Login',database:'Database',app:'App'};
export const settings=s=>shown([choices('warm','Keep warm',parts),choices('cold','Leave cold',parts)],s);
export function timeline(g,c){
 const r=sim(c),at=[-2.9,0,2.9],cols=[C.gold,C.purple,C.cyan],x=i=>-3.95+i*.98;
 PARTS.forEach((p,i)=>g.label(parts[p],at[i],0,-1.3));
 const warm=p=>c.cold?p!==c.cold:p===c.warm;
 const lock=padlock(g,at[0],0,-3.2,warm('login')?cols[0]:C.mute);lock.scale.setScalar(2);
 const db=database(g,at[1],-3.2,warm('database')?cols[1]:C.mute);
 const app=g.rack(at[2],-3.2,C.cyan,{w:1.8,n:1});if(!warm('app'))app.face.color.set(C.mute);
 const things=[lock.m,db.m,app.face];
 for(let i=0;i<9;i++)g.slab(x(i),2.6,.86,1.3,C.mist,.12);
 flag(g,x(TARGET)-.49,4,C.red).scale.setScalar(1.4);
 g.label('60 min',x(TARGET)+1.2,0,4.4);g.label('Start',x(0),0,4.4);
 let n=0;
 const back=i=>a=>{
  for(let k=0;k<r.tiles[i];k++,n++){const t=g.slab(x(n),2.6,.86,1.1,n<TARGET?cols[i]:C.red,.5);if(a)g.hop(t)}
  things[i].color.set(cols[i]);
  return (warm(PARTS[i])?'The warm '+name[PARTS[i]]+' only has to be switched over: ':'The '+name[PARTS[i]]+' is rebuilt from cold: ')+r.tiles[i]*10+' minutes.';
 };
 const ok=c.task?tasks[c.task].solved(c,c):r.met;
 return steps(r,ok,'The parts return in order, login first. Each tile is 10 minutes.',[
  back(0),back(1),back(2),
  ()=>r.met?'The service is back after '+r.minutes+' minutes, within the target.':'The service is back after '+r.minutes+' minutes. The 60 minute target is missed.',
 ],1100);
}
export const miss={
 fix:(s,c)=>sim(c).met?'':'You kept a quick part warm. The '+name[s.slow]+' still takes 60 minutes to rebuild, and the other parts come on top.',
 break:(s,c)=>sim(c).met?'Only a quick part was left cold, which adds a few minutes. The slow '+name[s.slow]+' was warm, so the target held.':'',
};
