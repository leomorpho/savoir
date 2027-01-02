// Output and emissions over three periods, and one country inside a world total. Pure rules, then the curves.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,numbers} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative units per period. growth adds activity, clean takes carbon out of each unit.
export function path({growth=1,clean=0}){return [0,1,2,3].map(t=>8+t*(growth-clean))}
export const world=({drop=2,others=1})=>others-drop;
export const tasks={
 pace:{
  make:r=>({task:'pace',growth:pick(r,[1,2]),fast:pick(r,[false,true]),clean:0,show:['clean']}),
  q:s=>'Activity adds '+s.growth+' unit(s) of emissions each period if energy stays as it is. What is the smallest yearly cleaning that '+(s.fast?'makes emissions fall by 2 units each period?':'makes emissions fall at all?'),
  solved:(s,c)=>c.clean===c.growth+(c.fast?2:1),
  answer:s=>({clean:s.growth+(s.fast?2:1)}),
  why:s=>'Cleaning must first outrun the added activity of '+s.growth+(s.fast?', and then fall 2 further. A falling line can still be too slow.':'. Anything less and the total does not fall.'),
  real:'A falling line is better than a rising one, but it can still be too slow for a tight limit.'},
 world:{
  make:r=>({task:'world',drop:pick(r,[2,3]),others:-1,show:['others']}),
  q:s=>'One country cuts its yearly emissions by '+s.drop+' units while growing. What change elsewhere would make the world total rise anyway?',
  solved:(s,c)=>world(c)>0,
  answer:()=>({others:4}),
  why:s=>'The world total adds everyone. A rise of 4 elsewhere outweighs a fall of '+s.drop+' at home.',
  real:'A national decline shows growth and emissions can separate, not that the whole job is done.'},
};
export const figures={curves:{growth:1,clean:0,show:['clean']}};
export const button='Let the years run';
export const settings=s=>shown([
 numbers('clean','Cleaner energy',[0,1,2,3,4]),
 ['others','Elsewhere',[[-1,'Falls by 1'],[1,'Rises by 1'],[4,'Rises by 4']]],
],s);
const column=(g,x,z,h,col,a,w=.8)=>{const o=g.group(x,.1,z);g.box(o,w,1,.8,.04,g.mat(col),0,.5,0);const to=Math.max(h,.02);o.scale.y=a?.02:to;if(a)g.tween(600,q=>o.scale.y=Math.max(.02,to*q));return o};
export function timeline(g,c){
 if(c.task==='world')return total(g,c);
 const e=path(c),X=t=>-2.6+t*2,H=.18;
 g.label('Blue: output',-2.8,0,3.6);g.label('Gold: emissions',2.8,0,3.6);
 const show=(t,a)=>{column(g,X(t)-.4,0,(8+t*c.growth*2)*H,C.sky,a,.7);column(g,X(t)+.4,0,e[t]*H,C.gold,a,.7);g.label('Y'+(t+1),X(t),0,1.6)};
 show(0,false);
 const events=[1,2,3].map(t=>a=>{show(t,a);return e[t]<e[t-1]?'Output grows while emissions fall.':e[t]===e[t-1]?'Output grows while emissions hold flat.':'Output and emissions both rise.'});
 const ok=c.task?tasks.pace.solved(c,c):c.clean>c.growth;
 events.push(()=>{const d=c.clean-c.growth;return d<=0?'Cleaning does not outrun growth, so no fall.':c.task&&!ok?(c.fast&&d<2?'Falling, but too slowly for what was asked.':'Falls faster than the smallest change asked for.'):'Growth and emissions have moved apart.'});
 return steps({e},ok,'Output grows each year. What happens to emissions?',events,1000);
}
function total(g,c){
 const ok=tasks.world.solved(c,c),change=world(c),H=.35;
 g.label('This country',-3.4,0,2);g.label('Elsewhere',0,0,2);g.label('World',3.4,0,2);
 const home=column(g,-3.4,0,8*H,C.cyan,false,1.4),rest=column(g,0,0,8*H,C.gold,false,1.4),all=column(g,3.4,0,16*.5*H,C.purple,false,1.4);
 const grow=(o,h,a)=>{if(!a){o.scale.y=h;return}const from=o.scale.y;g.tween(700,q=>o.scale.y=from+(h-from)*q)};
 const tag=g.label('',3.4,0,-3.4,'num none');
 const events=[
  a=>{grow(home,(8-c.drop)*H,a);return 'This country’s emissions fall by '+c.drop+'.'},
  a=>{grow(rest,(8+c.others)*H,a);return c.others<0?'Elsewhere emissions fall too.':'Elsewhere emissions rise by '+c.others+'.'},
  a=>{grow(all,(16+change)*.5*H,a);tag.set('World '+(change>0?'+':change<0?'−':'')+Math.abs(change),'num');return 'The world total adds both together.'},
 ];
 events.push(()=>change>0?'The world rose despite this country’s success.':'The world total did not rise.');
 return steps({change},ok,'A country cuts while growing. Watch the world.',events,1200);
}
export const miss={
 pace:(s,c)=>c.clean<=c.growth?'Cleaning of '+c.clean+' does not outrun activity of '+c.growth+', so emissions do not fall at all.'
  :c.fast&&c.clean<c.growth+2?'Emissions fall, but slower than 2 units each period, so the pace is still short.':'This works, but a smaller amount of cleaning would already meet the target.',
 world:(s,c)=>'A change of '+(c.others>0?'+':'−')+Math.abs(c.others)+' elsewhere does not outweigh the fall of '+s.drop+' here, so the world total does not rise.',
};
