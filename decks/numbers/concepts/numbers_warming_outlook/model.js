// A coast in section: temperature levels off while the water keeps creeping up. Pure rules, then the shore.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,numbers} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const YEARS=[2050,2100,2200,2300];
// Illustrative levels. Temperature stops rising at 2100; the sea does not.
export function sim({year=2100}){
 const i=YEARS.indexOf(year);
 return {temp:[2,3,3,3][i],water:[1,2,3,4][i]};
}
const HEAD=[['2.8','2.3'],['3.1','2.5'],['2.6','2.1']];
export const tasks={
 headlines:{
  make:r=>({task:'headlines',n:pick(r,[0,1,2]),first:0,second:0,show:['first','second']}),
  q:s=>'One report says '+HEAD[s.n][0]+' °C and another '+HEAD[s.n][1]+' °C for the same date, and both are sound. One assumes only policies now in force, one assumes every pledge is kept. Which is which?',
  goals:[
   {t:'the higher figure counts only current policies',ok:c=>c.first===1},
   {t:'the lower figure assumes pledges are kept',ok:c=>c.second===2}],
  solved:(s,c)=>c.first===1&&c.second===2,
  answer:()=>({first:1,second:2}),
  why:()=>'Keeping every pledge adds action beyond current policies, so it gives the lower figure. Neither is a single forecast.',
  real:'Line up the policy assumption, the date and the likely range before comparing.'},
 wall:{
  make:r=>({task:'wall',year:pick(r,[2100,2200,2300]),wall:1,show:['wall']}),
  q:s=>'Temperature levels off in 2100, but the sea keeps rising. In an illustration, the water is at level 2 in 2100, 3 in 2200 and 4 in 2300. What is the lowest wall that still holds in '+s.year+'?',
  solved:(s,c)=>c.wall===sim(s).water+1,
  answer:s=>({wall:sim(s).water+1}),
  why:s=>'By '+s.year+' the water stands at '+sim(s).water+', so a wall one step higher holds. Planning for the year temperature settles can fall short later.',
  real:'A coastal planner should look past the year temperature settles.'},
};
export const figures={coast:{year:2050,show:['year']}};
export const button='Run the years';
export const settings=s=>shown([
 options('first','Higher figure',['Unknown','Current policies','Pledges kept']),
 options('second','Lower figure',['Unknown','Current policies','Pledges kept']),
 ['year','Read in',YEARS.map(y=>[y,String(y)])],
 numbers('wall','Wall height',[1,2,3,4,5]),
],s);
const grow=(g,o,h,a)=>{const to=Math.max(h,.01);if(!a){o.scale.y=to;return}const from=o.scale.y;g.tween(700,q=>o.scale.y=from+(to-from)*q)};
const column=(g,x,z,col,w,d)=>{const o=g.group(x,.1,z);g.box(o,w,1,d,.04,g.mat(col),0,.5,0);o.scale.y=.01;return o};
export function timeline(g,c){
 if(c.task==='headlines')return compare(g,c);
 const H=.6,wall=c.task==='wall';
 const year=c.year,r=sim({year});
 const sea=column(g,-2.6,0,C.blue,4,2.4);
 g.box(g.group(2.4,0,0),3,.5,2.4,.06,g.mat(C.wood),0,.25,0);
 const dike=wall?column(g,.1,0,C.steel,.5,2.4):null;
 if(dike)dike.scale.y=c.wall*H;
 const temp=column(g,4,-2.6,C.red,.5,.5);
 g.label('Sea',-3,0,2.4);g.label('Town',2.6,0,2.4);g.label('Temperature',3.2,0,-4.6);
 const when=g.label('2000',-2.4,0,-3.4,'num');
 const seq=YEARS.slice(0,YEARS.indexOf(year)+1);
 const events=seq.map(y=>a=>{
  const v=sim({year:y});
  grow(g,temp,v.temp*H,a);grow(g,sea,v.water*H,a);when.set(String(y),'num');
  return y<2100?'By '+y+', temperature and water are both climbing.':y===2100?'In 2100 the temperature levels off.':'By '+y+', temperature is flat but the water still rises.';
 });
 const ok=wall?tasks.wall.solved(c,c):true;
 events.push(()=>wall?(c.wall<=r.water?'The water reaches the top of the wall.':ok?'The lowest wall that holds in this year.':'It holds, though a lower wall would too.'):year>2100?'A steady temperature did not stop the sea.':'Keep watching past 2100 to see the sea lag.');
 return steps(r,ok,'Red is temperature. Blue is the sea beside a town.',events,1100);
}
// Two reports as columns: what each counts decides its height.
function compare(g,c){
 const ok=tasks.headlines.solved(c,c),[hi,lo]=HEAD[c.n];
 const cols=[[-2.4,hi,c.first],[2.4,lo,c.second]].map(([x,v,pickd])=>{
  g.slab(x,0,2.8,2,C.floor,.1);g.label(v+' °C',x,0,2.2);
  return {x,v,pickd,col:column(g,x,0,C.red,1,1)};
 });
 const name=p=>['nothing chosen','current policies','all pledges kept'][p];
 const events=cols.map(({x,v,pickd,col},i)=>a=>{
  grow(g,col,Number(v),a);
  const n=pickd===2?3:pickd===1?1:0;
  for(let k=0;k<n;k++){const p=g.group(x-1.3,a?4:.1,-1.6-k*.2);g.box(p,.6,.8+k*.3,.1,.02,g.mat(C.white),0,.4,0);if(a)g.move(p,[x-1.3+k*.4,.1,-1.6-k*.2],500)}
  return 'The '+(i?'lower':'higher')+' figure: '+name(pickd)+'.';
 });
 events.push(()=>ok?'More kept promises, less projected warming.':'These assumptions do not fit the two figures.');
 return steps(c,ok,'Both reports are sound. What does each assume?',events,1100);
}
export const miss={
 headlines:(s,c)=>!c.first||!c.second?'Give each figure its assumption. Ask which of the two counts more action against warming.'
  :c.first===c.second?'Both have the same assumption, which cannot explain why the figures differ.':'Keeping every pledge means more action, so it should give the lower figure, not the higher one.',
 wall:(s,c)=>c.wall<=sim(s).water?'The wall is not above the water in '+s.year+'. The sea kept rising after temperature levelled off.'
  :'This wall holds, but it is not the lowest one that stays above the water in '+s.year+'.',
};
