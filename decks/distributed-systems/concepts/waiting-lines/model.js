// The waiting line model: jobs arrive in bunches, wait for a free worker, then are worked on.
import {C} from '../../../../cards/stage.js';
// When jobs arrive (seconds), over 24 seconds. The work takes longer when the database is slow.
export const loads={calm:[0,1,7,12,13,19],busy:[0,1,2,8,9,13,14,19,20],rush:[0,0,1,2,3,9,10,11,11,17,18]};
export const work={quick:4,slow:7};
const said={calm:'calm',busy:'busy',rush:'very busy'};
export function sim({load,k,db,limit=6}){
 const free=Array(k).fill(0),w=work[db];
 const jobs=loads[load].map(at=>{const by=free.indexOf(Math.min(...free)),start=Math.max(at,free[by]);free[by]=start+w;return {at,start,end:start+w,by,wait:start-at,late:start-at+w>limit}});
 return {jobs,work:w,busy:Math.round(100*jobs.length*w/(k*24)),wait:Math.max(...jobs.map(j=>j.wait)),late:jobs.filter(j=>j.late).length,end:Math.max(...jobs.map(j=>j.end))};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const start=(s,more)=>({k:4,db:'slow',load:'rush',lock:'',...s,...more});
export const tasks={
 fix:{
  make(r){const [load,limit]=pick(r,[['calm',6],['busy',6],['rush',6],['calm',9],['rush',9]]);return start({load,limit,lock:'load',k:load==='rush'?2:4})},
  q:s=>'Traffic is '+said[s.load]+'. Set it up so that:',
  goals:[
   {t:'every job is done in time',ok:c=>!sim(c).late},
   {t:'the workers are busy at least half the time',ok:c=>sim(c).busy>=50}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>[2,3,4].flatMap(k=>['quick','slow'].map(db=>({load:s.load,k,db}))).find(c=>tasks.fix.solved(s,{...s,...c})),
  why(s){const c={...s,...tasks.fix.answer(s)},r=sim(c);
   return c.k+' workers with a '+c.db+' database are busy '+r.busy+'% of the time, and the longest wait is '+r.wait+' s. '
    +(r.busy>80?'That passes only because '+s.limit+' s leaves room to wait. A tighter limit would need more spare time.':'That spare time soaks up the bunches. Much more of it would be workers paid to stand idle.')},
  real:'Workers cost money, so teams want them busy. Plan for some idle time: it is what absorbs the bunches.'},
 late:{
  make(r){const kind=pick(r,['nowait','nowait','spare']);
   return kind==='spare'?start({kind,limit:6,k:3,db:'quick',load:'busy',lock:'db'}):start({kind,limit:6,k:2,db:'quick',load:pick(r,['calm','busy']),lock:'load'})},
  q:s=>s.kind==='spare'?'With a quick database, make a job too late although the workers are under 100% busy.'
   :'Traffic is '+said[s.load]+'. Make a job too late without any job waiting in line.',
  solved:(s,c)=>sim(c).late>0&&(s.kind==='spare'?c.db==='quick'&&sim(c).busy<100:sim(c).wait===0),
  answer:s=>s.kind==='spare'?{load:'rush',k:2,db:'quick'}:{load:s.load,k:4,db:'slow'},
  why:s=>s.kind==='spare'?'On average two workers are busy 92% of the time, so they can keep up. But jobs come in bunches, and with so little spare time each bunch is still there when the next one arrives.'
   :'No job waited, yet each took 7 s of work, more than the 6 s allowed. More workers would change nothing. Only faster work helps.',
  real:'Measure waiting and working separately. A long wait asks for more free workers, long work asks for a faster job.'},
};
export const figures={
 busy:{load:'rush',k:2,db:'quick',limit:6,lock:''},
 slow:{load:'calm',k:3,db:'slow',limit:6,lock:''},
};
export const button='Let the jobs come';
import {choices,numbers,editable,place} from '../../../../cards/steps.js';
export const settings=(s,o)=>editable([
 choices('load','Traffic',{calm:'Calm',busy:'Busy',rush:'Very busy'}),numbers('k','Workers',[2,3,4]),choices('db','Database',{quick:'Fast',slow:'Slow'})
],s.lock,o);
// The state at any second follows from the rules, so each step only sets what is seen.
export function timeline(g,c){
 const r=sim(c),limit=c.limit||6,X0=-4.4,U=.8,MAX=11.3,gap=Math.min(.62,4.3/r.jobs.length);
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
  return {ok:!r.late,caption:!t?'Each row will show one job: white while it waits, then blue while it is worked on.'
   :!end?busy+' of '+c.k+' workers busy, '+(q||'nobody')+' waiting.'+(late?' '+late+' too late so far.':'')
   :(r.late?r.late+' of '+all+' jobs were too late.':'Every job was in time.')+' Workers were busy '+r.busy+'% of the time, and the longest wait was '+r.wait+' s.'};
 }};
}
