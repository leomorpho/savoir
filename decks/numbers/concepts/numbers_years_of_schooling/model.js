// Adults stacked by age, shaded by schooling, moving up a ladder of generations. Pure rules, then the pyramid.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative years of school per generation, youngest first. After the reform each new group of leavers has 12.
export function ages({later=0,old=6}){
 const start=[12,old,old,old,old];
 return start.map((v,i)=>i<=later?12:start[i-later]);
}
export const average=c=>ages(c).reduce((a,b)=>a+b)/5;
export const ratio=({inside=70,older=40,top=0,bottom=0})=>(top?inside+older:inside)/(bottom?250:100)*100;
export const tasks={
 measure:{
  make:r=>({task:'measure',old:pick(r,[4,6,8]),group:0,show:['group']}),
  q:s=>'Two years ago a reform opened schools. Older adults finished long before, with about '+s.old+' years. Which group shows whether the reform is working?',
  solved:(s,c)=>c.group===2,
  answer:()=>({group:2}),
  why:()=>'Only recent leavers studied under the reform. The all-adult average barely moves, and older adults cannot show it at all.',
  real:'A flat adult average soon after a reform is not proof of failure.'},
 ratio:{
  make:r=>({task:'ratio',inside:pick(r,[60,70,80]),older:pick(r,[50,60]),top:0,bottom:0,show:['top','bottom']}),
  q:s=>'Of 100 people in one age group, '+s.inside+' study, and '+s.older+' older people study too. How is a gross enrolment ratio built, and why can it pass 100%?',
  goals:[
   {t:'students of every age are on top',ok:c=>c.top===1},
   {t:'only the set age group is below',ok:c=>c.bottom===0}],
  solved:(s,c)=>c.top===1&&c.bottom===0,
  answer:()=>({top:1,bottom:0}),
  why:()=>'Students of any age are counted on top, and one age group below. The two cover different people, so the top can be larger.',
  real:'A ratio above 100% need not be a counting error.'},
};
export const figures={cohorts:{later:0,old:6,show:['later']}};
export const button='Count the adults';
export const settings=s=>shown([
 ['later','Generations later',[[0,'None'],[1,'One'],[3,'Three']]],
 options('group','Look at',['All adults','Older adults','Recent leavers']),
 options('top','Students counted',['Set age only','All ages']),
 options('bottom','Divided by',['One age group','Everyone']),
],s);
const grow=(g,o,w,a)=>{const to=Math.max(w,.01);if(!a){o.scale.x=to;return}const from=o.scale.x;g.tween(700,q=>o.scale.x=from+(to-from)*q)};
// A bar from x=-3 to the right.
const strip=(g,z,col)=>{const o=g.group(-3,.1,z);g.box(o,1,.4,.8,.03,g.mat(col),.5,.2,0);o.scale.x=.01;return o};
export function timeline(g,c){
 if(c.task==='ratio')return enrol(g,c);
 const later=c.task?0:c.later,old=c.old;
 const now=ages({later,old});
 const rows=now.map((v,i)=>strip(g,3-i*1.35,v===12?C.green:C.steel));
 g.label('Young',-4.2,0,3);g.label('Old',-4.2,0,-2.4);g.label('Longer bar: more school',0,0,4.8);
 const mean=g.label('',3.4,0,-3.6,'num none');
 rows.forEach((o,i)=>o.scale.x=(c.task?now[i]:i===0?12:old)*.45);
 const events=[];
 if(c.task){
  events.push(a=>{if(a)g.hop(rows[0]);return 'Only the youngest group studied under the reform.'});
  events.push(a=>{
   const pick_=c.group===0?rows:c.group===1?rows.slice(1):rows.slice(0,1);
   pick_.forEach(o=>{o.children[0].material.color.set(C.gold);if(a)g.hop(o)});
   const vals=c.group===0?now:c.group===1?now.slice(1):now.slice(0,1);
   mean.set('Average '+(vals.reduce((x,y)=>x+y)/vals.length).toFixed(1),'num');
   return ['All adults: one new group is diluted by four old ones.','Older adults: none of them saw the reform.','Recent leavers: the reform shows in full.'][c.group];
  });
 }else{
  events.push(a=>{rows.forEach((o,i)=>{grow(g,o,now[i]*.45,a);o.children[0].material.color.set(now[i]===12?C.green:C.steel)});
   mean.set('Average '+average({later,old}).toFixed(1),'num');
   return later?'Better-schooled groups move up as older ones leave.':'Only the newest group has the extra schooling.'});
 }
 const ok=c.task?tasks.measure.solved(c,c):true;
 events.push(()=>c.task?(ok?'Recent leavers show what schools do now.':'That figure mostly reflects schooling long ago.'):'The average rises as generations replace each other.');
 return steps(c,ok,'Each bar is a generation of adults, young at the front.',events,1300);
}
function enrol(g,c){
 const ok=tasks.ratio.solved(c,c),U=.04;
 const topIn=strip(g,-1.5,C.sky),topOld=g.group(-3+c.inside*U,.1,-1.5);
 g.box(topOld,1,.4,.8,.03,g.mat(C.gold),.5,.2,0);topOld.scale.x=.01;
 const bottom=strip(g,1.5,C.steel);
 g.label('Students counted',0,0,-3);g.label('Divided by',0,0,3);
 const tag=g.label('',0,0,4.8,'num none');
 const r=ratio(c);
 const events=[
  a=>{grow(g,topIn,c.inside*U,a);grow(g,topOld,c.top?c.older*U:.01,a);return c.top?'Students of every age go into the top number.':'Only students of the set age are counted.'},
  a=>{grow(g,bottom,(c.bottom?160:100)*U,a);return c.bottom?'The bottom number takes in people of all ages.':'The bottom number is one age group of 100.'},
  ()=>{tag.set('Ratio '+Math.round(r)+'%','num');return r>100?'The top covers more people than the bottom.':'The ratio stays at or under 100%.'},
 ];
 events.push(()=>ok?'A gross ratio can pass 100% with no error.':'That is not how the gross ratio is built.');
 return steps({r},ok,'Blue: set-age students. Gold: older students.',events,1200);
}
export const miss={
 measure:(s,c)=>c.group===1?'Older adults finished school before the reform, so their schooling cannot show whether it works.'
  :'All adults are mostly people schooled long ago, so the reform barely shows in their average yet.',
 ratio:(s,c)=>c.top!==1?'Counting only set-age students on top leaves out older ones, so the ratio cannot pass 100% this way.'
  :'A bottom number covering everyone is not the single set age group the gross ratio divides by.',
};
