// An abstract wave of crisis that rises and passes, and how figures get recorded. Pure rules, then the wave.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options} from '../../../../cards/steps.js';
import {badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Abstract intensity over time. No person or method is shown.
export const WAVES=[[2,5,6,4,2,1],[3,6,5,3,2,1],[2,4,6,5,3,1]];
export const passes=({delay=false})=>delay;
export const recorded=({full=10,gap=0})=>full-gap;
export const tasks={
 delay:{
  make:r=>({task:'delay',wave:pick(r,[0,1,2]),access:0,show:['access']}),
  q:()=>'Many suicidal crises pass with time. What change to highly lethal means gives a person that time?',
  solved:(s,c)=>c.access===2,
  answer:()=>({access:2}),
  why:()=>'Putting highly lethal means out of reach creates delay while the crisis eases, and gives a chance to receive help.',
  real:'Anyone in crisis should contact local emergency services or a crisis line.'},
 records:{
  make:r=>({task:'records',low:pick(r,[4,5,6]),reading:0,show:['reading']}),
  q:s=>'One country reports '+s.low+' and another 10, in the same units. Stigma and weak records can affect what is counted. What can you say?',
  solved:(s,c)=>c.reading===3,
  answer:()=>({reading:3}),
  why:()=>'Some deaths may be recorded otherwise, so part of a gap can come from paperwork. The figures are estimates.',
  real:'Suicide is preventable, and figures should be read with care.'},
};
export const figures={wave:{wave:0,delay:false,show:['delay']}};
export const button='Let time pass';
export const settings=s=>shown([
 ['delay','Access',[[false,'Quick'],[true,'Delayed']]],
 options('access','Lethal means',['Choose','Within reach','Out of reach']),
 options('reading','Lower figure',['Choose','Surely safer','Exact count','May miss deaths']),
],s);
export function timeline(g,c){
 if(c.task==='records')return records(g,c);
 const delayed=c.task?c.access===2:c.delay,list=WAVES[c.wave??0];
 const X=i=>-3.6+i*1.45,H=.55;
 const peak=list.indexOf(Math.max(...list));
 const barrier=delayed?g.box(g.group(X(peak),0,1.4),1.3,1.2,.2,.05,g.mat(C.green),0,.6,0):null;
 g.label('Time →',-3.4,0,2.8);g.label('Crisis line',3.4,0,4.4);
 badge(g,'shield',3.4,0,3.4,'green');
 const ball=g.ball(-4.6,.4,2,C.blue,.35);
 const events=list.map((v,i)=>a=>{
  const o=g.group(X(i),.05,-.4);g.box(o,1,1,1,.05,g.mat(C.lilac),0,.5,0);o.scale.y=a?.01:v*H;if(a)g.tween(350,q=>o.scale.y=Math.max(.01,v*H*q));
  const held=delayed||i<peak;
  const to=[X(i),.4,held?2:.6];if(a)g.move(ball,to,350);else ball.position.set(...to);
  return i<peak?'The crisis is rising.':i===peak?'The crisis is at its height.':'The crisis eases as time passes.';
 });
 const ok=c.task?tasks.delay.solved(c,c):delayed;
 events.push(()=>delayed?'Delay held through the peak. Help can reach them.':'With quick access, the peak meets no barrier.');
 return steps(c,ok,'The columns show a crisis rising and passing.',events,800);
}
// Two reported columns, with an unrecorded part behind the lower one.
function records(g,c){
 const ok=tasks.records.solved(c,c),low=c.low,H=.4;
 g.slab(-2.4,0,2.4,1.8,C.floor,.1);g.slab(2.4,0,2.4,1.8,C.floor,.1);
 g.label('Country A',-2.4,0,2.2);g.label('Country B',2.4,0,2.2);
 const col=(x,y,h,colour)=>{const o=g.group(x,y,0);g.box(o,1.4,1,1,.04,g.mat(colour),0,.5,0);o.scale.y=h;return o};
 col(-2.4,.1,low*H,C.sky);col(2.4,.1,10*H,C.sky);
 g.label(String(low),-2.4,.4,1,'num');g.label('10',2.4,.4,1,'num');
 const events=[
  a=>'Reported figures differ between the two countries.',
  a=>{const o=col(-2.4,.1+low*H,.01,C.mist),h=(10-low)*H*.7;if(a)g.tween(800,q=>o.scale.y=Math.max(.01,h*q));else o.scale.y=h;return 'Some deaths may be recorded as something else.'},
 ];
 events.push(()=>ok?'The gap may partly be paperwork, so compare with care.':c.reading?'The records do not support that reading.':'No reading chosen. Consider how deaths are recorded.');
 return steps(c,ok,'Two countries, two reported rates.',events,1300);
}
export const miss={
 delay:(s,c)=>!c.access?'No change was chosen. Think about what lets a crisis pass before anything lethal is at hand.'
  :'With lethal means within reach there is no delay, so the crisis has no time to pass first.',
 records:(s,c)=>!c.reading?'No reading was chosen. Ask whether every death is recorded in the same way.'
  :'Stigma and weak records can hide deaths, so a lower reported figure is an estimate, not proof.',
};
