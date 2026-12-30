// The heartbeat model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
import {shown} from '../../../../cards/steps.js';
const limits={short:3,medium:7,long:12};
// A job of 8 parts, one per time unit. A reports after every 2 parts and stops after part 5; its last report was at time 4.
export const PARTS=8,STOP=5,LAST=4;
// limit = silence the monitor accepts, fate = what stops A, resume = where B starts, pause = how long A is frozen
export function job({limit,fate,resume,pause,due}){
 const paused=fate==='pause',back=STOP+pause+1;   // A's next report after waking
 const replaced=!paused||back-LAST>limits[limit];
 const bStart=replaced?LAST+limits[limit]:null,bFrom=resume==='report'?LAST:0,bDone=replaced?bStart+PARTS-bFrom:null,aDone=paused?PARTS+pause:null;
 const done=Math.min(aDone??99,bDone??99),two=paused&&replaced;
 return {replaced,bStart,bFrom,bDone,aDone,done,two,late:done>due};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const dead=c=>job({...c,fate:'die'}),paused=c=>job({...c,fate:'pause'});
const startAt=c=>c.resume==='report'?'resumes from the last report':'starts over';
export const tasks={
 fix:{
  make(r){const [pause,due,startsOver]=pick(r,[[4,16,false],[8,22,false],[4,20,true],[8,24,true]]);
   return {task:'fix',pause,due,limit:pick(r,['short',pause===4?'long':'medium']),resume:startsOver?'start':pick(r,['start','report']),show:startsOver?['limit']:['limit','resume']}},
  q:s=>(s.show.includes('resume')?'':'Worker B always starts over. ')+'A may stop for good or pause for '+s.pause+' min. The job is due at '+s.due+' min. Set it up so that:',
  goals:[
   {t:'if A stops for good, the job is done in time',ok:c=>!dead(c).late},
   {t:'if A only pauses, it keeps the job',ok:c=>!paused(c).two}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({limit:s.pause===4?'medium':'long',...(s.show.includes('resume')?{resume:'report'}:{})}),
  why:s=>'Set <kbd>Timeout</kbd> to <kbd>'+(s.pause===4?7:12)+' min</kbd> so A can report again after a pause. '+(s.show.includes('resume')?'B resumes from the last report, saving enough time to meet the deadline.':'B still has time to finish by '+s.due+' min when it starts over.'),
  real:'Teams set the limit from the longest pauses they measure, such as memory cleanup or a slow disk. A longer pause than that still happens one day, so a second run has to be harmless.'},
 break:{
  make(r){const [aim,pause,due]=pick(r,[['two',4,16],['two',8,22],['late',4,16],['late',4,20]]);
   return {task:'break',aim,pause,due,limit:aim==='two'?'long':'short',fate:'die',resume:'report',show:aim==='two'?['fate','limit']:['limit','resume']}},
  q:s=>s.aim==='two'?'A pauses for '+s.pause+' min if it pauses at all. B resumes from the last report. Make both workers do the same job.':'A stops for good. The job is due at '+s.due+' min. Make B finish too late.',
  solved:(s,c)=>{const o=job(c);return s.aim==='two'?o.two:c.fate==='die'&&o.late},
  answer:s=>s.aim==='two'?{limit:'short',fate:'pause'}:{limit:'long',resume:'start'},
  why:s=>s.aim==='two'?'The monitor only hears silence. The pause was longer than its patience, so it gave the job away, and then the first worker woke up and carried on.'
   :'With a long limit the monitor waits and waits while nothing is being done. Starting over adds the lost parts on top.',
  real:'Short limits cause double work, long limits cause slow recovery. No limit is right for certain, because a delay has no upper bound.'},
};
export const figures={
 pause:{limit:'short',fate:'pause',resume:'report',pause:4,due:16,show:['limit']},
 dead:{limit:'medium',fate:'die',resume:'start',pause:4,due:16,show:['resume']},
};
export const button='Start the job';
const A='<b class="a">A</b>',B='<b class="b">B</b>';
export const settings=s=>shown([
  ['fate','Worker '+A,[['pause','Pauses'],['die','Stops']]],
  ['limit','Timeout',Object.entries(limits).map(([k,n])=>[k,n+' min'])],
  ['resume','Worker '+B,[['report','Resumes'],['start','Restarts']]]
],s);
export function timeline(g,c){
 const task=tasks[c.task],fixing=c.task==='fix';
 if(fixing)c={...c,fate:paused(c).two?'pause':'die'};
 const o=job(c),end=Math.max(o.bDone||0,o.aDone||0),wake=STOP+c.pause,L=limits[c.limit];
 const x=i=>-2.8+.99*(i-1),mz=-3.94;
 const monitor=g.rack(-4.45,mz,C.blue,{w:1.38}),meter=g.label('',.68,.9,mz-.62);
 const dots=Array.from({length:L},(_,i)=>g.slab(.68+(i-(L-1)/2)*Math.min(.78,7.8/L),mz,.48,.62,C.grey,.17));
 const rows=[.1,4.05].map((z,i)=>{
  const p=g.person(-4.45,z-.18,i?C.mute:C.blue);p.scale.setScalar(.88);
  g.label(i?'B':'A',-4.45,0,z+.72,i?'id b':'id a');
  for(let j=1;j<=PARTS;j++)g.slab(x(j),z,.89,1.16,C.mist,.14);
  return {p,z};
 });
 for(let i=1;i<=PARTS;i++)g.label(String(i),x(i),.1,-1.94);
 const blocks=[[],[]];
 function work(row,i,animate){
  const z=rows[row].z,other=blocks[1-row][i];
  const block=blocks[row][i]=g.slab(x(i),z,.84,1.05,other?C.red:C.green,.62);
  if(other){
   other.m.color.set(C.red);
   for(const r of rows){
    const mark=g.group(x(i),.65,r.z);
    for(const dz of [-.14,.14])g.box(mark,.43,.045,.105,.02,g.mat(C.white),0,0,dz);
   }
  }
  if(animate)g.tween(160,q=>block.scale.y=.15+.85*q);
 }
 let t=0,heard=0,caption;
 if(c.show.includes('fate'))caption='A pause lasts '+c.pause+' min. '+B+' '+startAt(c)+' if called.';
 else if(c.fate==='pause')caption=A+' pauses for '+c.pause+' min. '+B+' '+startAt(c)+' if called.';
 else caption=A+' stops for good and the job is due at '+c.due+' min. '+(c.show.includes('limit')?'Watch when '+B+' starts.':'The monitor waits '+L+' min of silence.');
 return {end,result:o,time:n=>n+' min',delay:500,draw(n,animate){
  while(t<n){
   t++;
   const assigned=o.replaced&&t>=o.bStart;
   const part=t<=STOP?t:o.aDone&&t>wake&&t<=o.aDone?t-c.pause:0;
   if(part)work(0,part,animate);
   if(o.replaced&&t>o.bStart&&t<=o.bDone)work(1,o.bFrom+t-o.bStart,animate);
   if(!assigned&&part&&part%2===0){
    heard=t;caption=A+' reports part '+part+'. The timer resets.';
    if(animate){
     const beat=g.ball(x(part),.8,.1,C.blue,.18);
     g.move(beat,[-4.45,1.55,mz],300,.6).then(()=>g.remove(beat),()=>{});
    }
   }
   if(t===STOP){rows[0].p.m.color.set(C.off);caption=A+(c.fate==='pause'?' pauses':' stops')+' after part 5. The monitor only knows about parts 1–4.'}
   if(t===o.bStart){
    monitor.lamp('bad');rows[1].p.m.color.set(C.purple);
    caption='After '+L+' minutes of silence, '+B+' starts at part '+(o.bFrom+1)+'.';
   }
   if(o.aDone&&t===wake+1){
    rows[0].p.m.color.set(C.blue);
    caption=assigned?A+' returns and carries on. '+B+' already took over.':A+' reports again before the timeout. '+B+' stays idle.';
   }
  }
  const quiet=Math.min(L,t-heard);
  meter.set(quiet===L?'Timeout · '+L+' min':'Silence · '+quiet+' / '+L+' min');
  dots.forEach((d,i)=>d.m.color.set(i<quiet?quiet===L?C.red:C.gold:C.grey));
  if(t===end)caption=o.two?B+' took over before '+A+' woke up. Both finished parts '+(o.bFrom+1)+'–8.':
   o.aDone?A+' reported again after '+(c.pause+2)+' minutes of silence. '+B+' stayed idle.':
   B+' finished at '+o.done+' min, '+(o.late?'past':'within')+' the '+c.due+' min deadline. '+(fixing?'A pause would leave '+A+' on the job.':o.bFrom?'Only part 5 was repeated.':'Parts 1–5 were repeated.');
  return {caption,ok:task?task.solved(c,c):!o.two&&!o.late};
 }};
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const o=dead(c);
  if(paused(c).two||!o.late)return '';
  return 'If '+A+' stops, '+B+' starts only at '+o.bStart+' min'+(o.bFrom?'':' and begins at part 1')+'. It ends at '+o.bDone+' min, after the '+s.due+' min deadline.';
 },
 break:(s,c)=>{
  const o=job(c);
  if(s.aim==='late')return B+' starts at '+o.bStart+' min, '+(o.bFrom?'from the last report':'at part 1')+', and ends at '+o.done+' min. That still meets the '+s.due+' min deadline.';
  return c.fate==='die'?A+' stopped for good, so only '+B+' did the rest. Both do the job only if '+A+' pauses and wakes up.'
   :A+' was silent for '+(c.pause+2)+' min, less than the '+limits[c.limit]+' min timeout. The monitor waited, so '+B+' got no job.';
 },
};
