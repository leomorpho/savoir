// The waiting line model: jobs arrive in bunches, wait for a free worker, then are worked on.
import {C} from '../../../../cards/stage.js';
// When jobs arrive (seconds), over 24 seconds. The work takes longer when the database is slow.
export const loads={calm:[0,1,7,12,13,19],busy:[0,1,2,8,9,13,14,19,20],rush:[0,0,1,2,3,9,10,11,11,17,18]};
export const work={quick:4,slow:7};
const said={calm:'calm',busy:'busy',rush:'very busy'};
export function sim({load,k,db,fixedLoad=load,fixedDb=db,limit=6}){
 const free=Array(k).fill(0),w=work[fixedDb];
 const jobs=loads[fixedLoad].map(at=>{const by=free.indexOf(Math.min(...free)),start=Math.max(at,free[by]);free[by]=start+w;return {at,start,end:start+w,by,wait:start-at,late:start-at+w>limit}});
 return {jobs,work:w,busy:Math.round(100*jobs.length*w/(k*24)),wait:Math.max(...jobs.map(j=>j.wait)),late:jobs.filter(j=>j.late).length,end:Math.max(...jobs.map(j=>j.end))};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){
   const [fixedLoad,limit]=pick(r,[['calm',6],['busy',6],['rush',6],['calm',9],['rush',9]]);
   return {task:'fix',fixedLoad,limit,k:fixedLoad==='rush'?2:4,db:'slow',show:['k','db']};
  },
  q:s=>'Traffic is '+said[s.fixedLoad]+' and each job has '+s.limit+' s from arrival to finish. Set it up so that:',
  goals:[
   {t:'every job finishes in time',ok:c=>!sim(c).late},
   {t:'jobs use at least half the workers’ time',ok:c=>sim(c).busy>=50}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>setups(s).find(c=>tasks.fix.solved(s,{...s,...c})),
  why(s){
   const c={...s,...tasks.fix.answer(s)},r=sim(c);
   return c.k+' workers with Database set to '+(c.db==='quick'?'Fast':'Slow')+' can finish every job in time. Jobs use '+r.busy+'% of the worker time available over the 24 s of arrivals.';
  },
  real:'Workers cost money, so teams want them busy. Leave some spare time to handle jobs that arrive in bunches.'},
 late:{
  make(r){
   const kind=pick(r,['nowait','nowait','spare']);
   return kind==='spare'?{task:'late',kind,limit:6,k:3,fixedDb:'quick',load:'busy',show:['load','k']}
    :{task:'late',kind,limit:6,k:2,db:'quick',fixedLoad:pick(r,['calm','busy']),show:['k','db']};
  },
  q:s=>s.kind==='spare'?'The database stays fast. Make a job miss its 6 s limit while jobs need less than 100% of the workers’ time.'
   :'Traffic is '+said[s.fixedLoad]+'. Make a job miss its 6 s limit without any job waiting in line.',
  solved:(s,c)=>{
   const r=sim(c);
   return r.late>0&&(s.kind==='spare'?r.work===work.quick&&r.busy<100:r.wait===0);
  },
  answer:s=>s.kind==='spare'?{load:'rush',k:2}:{k:4,db:'slow'},
  why:s=>s.kind==='spare'?'With <kbd>Traffic</kbd> set to <kbd>Very busy</kbd> and <kbd>Workers</kbd> at <kbd>2</kbd>, jobs need 92% of the worker time. There is enough time overall, but jobs bunch up and wait too long.'
   :'With <kbd>Database</kbd> set to <kbd>Slow</kbd>, a job takes 7 s even if it starts at once. Raise <kbd>Workers</kbd> until no job waits. The work still misses the 6 s limit.',
  real:'Measure waiting and working separately. More workers can shorten the wait. Faster work helps even when there is no wait.'},
};
export const figures={
 busy:{load:'rush',k:2,db:'quick',limit:6,show:['load']},
 slow:{load:'calm',k:3,db:'slow',limit:6,show:['k']},
};
export const button='Let the jobs come';
import {choices,numbers,shown,place} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('load','Traffic',{calm:'Calm',busy:'Busy',rush:'Very busy'}),numbers('k','Workers',[2,3,4]),choices('db','Database',{quick:'Fast',slow:'Slow'})
],s);
export const setups=s=>settings(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
// The state at any second follows from the rules, so each step only sets what is seen.
export function timeline(g,c){
 const r=sim(c),limit=c.limit||6,X0=-4.4,U=.8,MAX=11.3,gap=Math.min(.62,4.3/r.jobs.length);
 const first=c.task==='fix'||c.kind==='nowait'?'Traffic is '+said[c.fixedLoad]+' and jobs have '+limit+' s to finish. Each row shows the wait in white and the work in blue.'
  :c.kind==='spare'?'The database stays fast and jobs have 6 s to finish. Watch the white waiting bars.'
   :c.show.includes('load')?'Two workers use a fast database. How much do jobs wait as traffic rises?'
    :'Traffic stays calm and the database stays slow. Can more workers make a job finish within 6 s?';
 const task=tasks[c.task],ok=task?task.solved(c,c):!r.late;
 g.label('Workers',-4.2,0,-3.7);g.label('Waiting',-4.2,0,-1.5);
 const men=Array.from({length:c.k},(_,i)=>g.person(-1.9+i*1.5,-3.7,C.mute));
 g.link([X0+limit*U,-.2],[X0+limit*U,4.8],C.red,.1);g.label('Limit '+limit+' s',X0+limit*U,0,5.5);
 const strip=(z,col)=>{const o=g.slab(0,z,1,gap*.72,col,.2);o.visible=false;return (a,b)=>{const to=Math.min(MAX,b),w=(to-a)*U;o.visible=w>.02;if(o.visible){o.scale.x=w;o.position.x=X0+a*U+w/2}return o}};
 const jobs=r.jobs.map((j,i)=>({...j,white:strip(.2+i*gap,C.white),work:strip(.2+i*gap,C.blue)})),line=jobs.map(()=>{const b=g.group(0,0,0);g.box(b,.5,.5,.5,.1,b.m=g.mat(C.white),0,.25,0);b.visible=false;return b});
 return {end:r.end,result:r,delay:Math.max(170,Math.min(420,9000/r.end)),time:n=>n+' s',draw(t,a){
  let q=0,late=0,busy=0;men.forEach(m=>m.m.color.set(C.mute));
  jobs.forEach((j,i)=>{
   j.white(0,Math.max(0,Math.min(j.start,t)-j.at));const bar=j.work(j.wait,Math.max(j.wait,Math.min(t,j.end)-j.at)),over=j.end<=t;
   bar.m.color.set(over?j.late?C.red:C.green:C.blue);late+=over&&j.late;
   if(j.start<=t&&j.end>t){busy++;men[j.by].m.color.set(C.blue)}
   const waits=j.at<=t&&j.start>t;if(waits)place(g,line[i],-2.6+q++*.68,0,-1.5,a&&line[i].visible);line[i].visible=waits;
  });
  const end=t===r.end,all=jobs.length;
  const timing=r.late?r.late+' of '+all+' jobs were too late.':'Every job finished in time.';
  let last;
  if(c.task==='fix'&&r.busy<50)last=timing+' Jobs used only '+r.busy+'% of the available worker time.';
  else if(c.task==='fix'&&!r.late)last=timing+' Jobs used '+r.busy+'% of the available worker time.';
  else if(c.kind==='spare')last=timing+' Jobs needed '+r.busy+'% of the available worker time.';
  else if(c.kind==='nowait')last=timing+(r.wait?' The longest wait was '+r.wait+' s.':' No job waited in line.');
  else if(!task&&c.show.includes('k'))last='The longest wait was '+r.wait+' s. Each job still took '+r.work+' s of work and missed the limit.';
  else last=timing+' The longest wait was '+r.wait+' s.';
  return {ok,caption:!t?first
   :!end?busy+' of '+c.k+' workers busy, '+(q||'nobody')+' waiting.'+(late?' '+late+' too late so far.':'')
   :last};
 }};
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 fix:(s,c)=>{
  const r=sim(c),limit=c.limit;
  if(!r.late)return 'Every job was in time, but '+c.k+' workers were busy only '+r.busy+'% of the time. The goal is at least half.';
  return r.work>limit?'A job now takes '+r.work+' s of work, over the '+limit+' s limit. Every job is late, even with no wait at all.'
   :r.late+' of '+r.jobs.length+' jobs missed the '+limit+' s limit. With '+c.k+' workers, jobs waited up to '+r.wait+' s and then needed '+r.work+' s of work.';
 },
 late:(s,c)=>{
  const r=sim(c);
  if(s.kind==='spare')return r.late?'':'No job waited long enough to miss 6 s. To break the limit, jobs must pile up faster than these workers can take them.';
  if(r.work===work.quick)return r.late?'Jobs were late only after waiting in line. The question asks for a job that misses the limit without any wait.'
   :'A job takes only '+r.work+' s of work here, so it can finish within 6 s. No job missed the limit without waiting.';
  return r.wait?'Jobs were late, but some also waited up to '+r.wait+' s in line. The question asks for a miss with no waiting at all.':'';
 },
};
