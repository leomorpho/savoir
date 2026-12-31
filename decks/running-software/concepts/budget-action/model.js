// Failed requests in ten time steps: a short blip, quiet, an outage, then fixed. window: what has to be bad to page.
// 'short' looks at this step, 'long' at the last four, 'both' needs both and 'either' needs one of them.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';
export const SHORT=2,LONG=5,BLIP=0,OUT=[4,5,6,7];
export const traffic=({blip=3,bad=2}={})=>[blip,0,0,0,bad,bad,bad,bad,0,0];
export function sim({window,blip,bad}){
 const failed=traffic({blip,bad});
 const pages=failed.map((n,i)=>{
  const now=n>=SHORT,long=failed.slice(Math.max(0,i-3),i+1).reduce((a,b)=>a+b,0)>=LONG;
  return window==='short'?now:window==='long'?long:window==='both'?now&&long:now||long;
 });
 return {failed,pages,onBlip:pages[BLIP],onOutage:OUT.some(i=>pages[i]),after:pages.slice(8).some(Boolean)};
}
const good=r=>!r.onBlip&&r.onOutage&&!r.after;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){return {task:'fix',blip:pick(r,[3,4]),bad:pick(r,[2,3]),window:pick(r,['short','long']),either:true,show:['window']}},
  q:()=>'First a short blip, later a long outage that gets fixed. Choose Page when so that:',
  goals:[
   {t:'the blip wakes nobody',ok:c=>!sim(c).onBlip},
   {t:'the outage pages somebody',ok:c=>sim(c).onOutage},
   {t:'nobody is paged after it is fixed',ok:c=>!sim(c).after}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({window:'both'}),
  why:()=>'<kbd>Both</kbd> asks for trouble now and trouble that has lasted. A blip is not lasting, and after the fix there is no trouble now.',
  real:'Pick the lengths and limits from how fast the budget would run out and how fast a person can act.'},
 break:{
  make(r){const want=pick(r,['blip','healed']);return {task:'break',want,blip:3,bad:2,window:'both',show:['window']}},
  q:s=>s.want==='blip'?'Choose Page when so that a short blip, over at once, wakes somebody.'
   :'Choose Page when so that somebody is still paged after a long outage is fixed, but not for the blip.',
  solved:(s,c)=>{const r=sim(c);return s.want==='blip'?r.onBlip:r.after&&!r.onBlip},
  answer:s=>({window:s.want==='blip'?'short':'long'}),
  why:s=>s.want==='blip'?'A <kbd>Short window</kbd> reacts to one bad step, even when the trouble is already over.'
   :'A <kbd>Long window</kbd> still holds the old failures for a while after the service is healthy again.',
  real:'Before trusting an alert, replay a small spike and a fixed outage through its rule.'},
};
export const figures={wake:{window:'short',show:['window']}};
export const button='Run the traffic';
export const settings=s=>shown([choices('window','Page when',{short:'Short window',long:'Long window',both:'Both',...(s.either?{either:'Either one'}:{})})],s);
export function timeline(g,c){
 const r=sim(c),x=i=>-4.05+i*.9;
 g.label('On call',1.7,0,5.6);g.label('Pages',-3.3,0,4.4);
 g.label('Blip',x(0),0,-4.2);g.label('Outage',x(5.5),0,-4.2);g.label('Fixed',x(8.5),0,-4.2);
 r.failed.forEach((n,i)=>g.slab(x(i),-.4,.8,1.6,OUT.includes(i)||i===BLIP?C.blush:C.floor));
 const onCall=g.person(0,5.6,C.cyan);
 const run=(from,to,a)=>{
  let paged=false;
  for(let i=from;i<to;i++){
   for(let k=0;k<r.failed[i];k++){const b=g.ball(x(i),6,-.4,C.red,.34);place(g,b,x(i),.55+k*.66,-.4,a)}
   if(r.pages[i]){const f=flag(g,x(i)-.3,2,C.gold);paged=true;if(a)g.hop(f)}
  }
  onCall.m.color.set(paged?C.gold:C.cyan);if(a&&paged)g.hop(onCall);
  return paged;
 };
 const ok=c.task?tasks[c.task].solved(c,c):good(r);
 return steps(r,ok,'Each ball is failed requests. Watch when the person on call is paged.',[
  a=>run(0,4,a)?'A blip, over at once, pages the person. There is nothing left to do.':'A blip comes and goes. Nobody is paged.',
  a=>run(4,6,a)?'An outage starts, and a page goes out.':'An outage starts. It has not lasted long enough to page.',
  a=>run(6,8,a)?'The outage goes on and the person is paged.':'The outage goes on and nobody is paged.',
  a=>{
   const late=run(8,10,a);
   if(late)return 'The service is fixed, but the old failures still page.';
   if(r.onBlip)return 'Pages stop with the fix, but the blip woke somebody for nothing.';
   return 'Only the lasting trouble paged, and the pages stopped with the fix.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>c.window==='short'?'The short window paged for a blip that was over before anybody could act on it.'
  :c.window==='long'?'The long window still held old failures after the fix, so it paged when nothing was wrong.'
  :c.window==='either'?'One window was enough to page, so the blip woke somebody and so did the old failures.':'',
 break:(s,c)=>s.want==='blip'?(c.window==='long'?'One short spike never filled the long window up to its limit, so the blip woke nobody.':'Both windows had to agree. The blip did not last, so it woke nobody.')
  :c.window==='short'?'The short window looks only at this moment. It paged for the blip and fell silent with the fix.':'Both windows had to agree, and nothing was failing after the fix, so no late page came.',
};
