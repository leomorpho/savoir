import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,clock} from '../../../../cards/parts.js';
const hours={order:9,dispatch:11,arrival:13};
export function run({time,pick}){
 const hour=hours[pick],later=hour>time;
 return {hour,later,fresh:hour===time-1,next:hour===time+1};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['pick'],time:r()<.5?10:12,pick:'arrival'}),
  q:s=>'Predict at '+s.time+':00. Use the newest record already posted by then.',
  solved:(s,c)=>run(c).fresh,
  answer:s=>({pick:s.time===10?'order':'dispatch'}),
  why:s=>'The last record available before '+s.time+':00 arrived at '+(s.time-1)+':00.',
  real:'Replay the data as it appeared to the live service.'},
 break:{
  make:r=>({task:'break',show:['pick'],time:r()<.5?10:12,pick:'order'}),
  q:s=>'Predict at '+s.time+':00. Leak the first record posted after the forecast.',
  solved:(s,c)=>run(c).next,
  answer:s=>({pick:s.time===10?'dispatch':'arrival'}),
  why:s=>'The next record arrived at '+(s.time+1)+':00. A replay using it would see into the future.',
  real:'A random split does not enforce time boundaries.'}
};
export const figures={demo:{show:['pick'],time:10,pick:'dispatch'}};
export const button='Replay delivery';
export const settings=s=>shown([choices('pick','Input',{order:'Order · 09:00',dispatch:'Dispatch · 11:00',arrival:'Arrival · 13:00'})],s);

export function timeline(g,c){
 const t=run(c),x=h=>(h-11)*1.9;
 g.link([-4.6,-1.6],[4.6,-1.6],C.steel);
 const watch=clock(g,x(c.time),-1.6,{r:.8});
 const pages=[9,11,13].map(h=>{
  g.label(h+':00',x(h),0,-6.7);
  return page(g,x(h),.9,-3.5,C.white,{w:1.3,h:1.6});
 });
 const picked=pages[(t.hour-9)/2];
 g.slab(0,4.3,3,2,C.pale);
 g.label('Live at '+c.time+':00',0,0,6.6);
 return steps(t,c.task?tasks[c.task].solved(c,c):!t.later,'The archive holds all three records. What was available at '+c.time+':00?',[
  a=>{picked.m.color.set(C.blue);if(a)g.hop(picked);return 'The replay takes the record posted at '+t.hour+':00.'},
  a=>{if(a)watch.turn(450);place(g,picked,x(t.hour),1,.8,a);
   return 'The clock marks '+c.time+':00. The chosen record came '+(t.later?'after':'before')+' it.'},
  a=>{picked.m.color.set(t.later?C.red:C.green);if(t.later){if(a)g.shake(picked)}else place(g,picked,0,1.1,4.3,a);
   return t.later?'The live system had no such record yet. The replay sees the future.':t.fresh?'The page is the latest one the live system could use.':'This page was available, but a newer one was already in.'}
 ],1200);
}
export const miss={
 fix:(s,c)=>run(c).later?'The record arrived after the forecast. A replay can read it today, but the live prediction could not.':'That record was available, but a newer one was posted before the forecast.',
 break:(s,c)=>run(c).later?'That page leaks a later event, but another unavailable page came first, at 11:00.':'That page was already posted when the forecast ran. It does not leak a future event.'
};
