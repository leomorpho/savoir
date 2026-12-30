// The shared line model: customer A sends a burst, then customer B sends one short job. Three workers.
import {C} from '../../../../cards/stage.js';
export const SHORT=2,LONG=10,bursts={short:Array(12).fill(SHORT),long:Array(5).fill(LONG)};
// line: one (first come, first served) | turns (customers take turns). reserved: workers kept for short jobs.
export function sim({line,reserved,burst}){
 const jobs=bursts[burst].map(len=>({who:'A',len,at:0})).concat({who:'B',len:SHORT,at:1}),free=[0,0,0],steps=[];let last='';
 for(let t=0;jobs.some(j=>j.start===undefined);t++){
  for(let w=0;w<3;w++){
   if(free[w]>t)continue;
   const may=jobs.filter(j=>j.start===undefined&&j.at<=t&&(w<3-reserved||j.len===SHORT));
   const j=line==='turns'?may.find(x=>x.who!==last)||may[0]:may[0];
   if(!j)continue;
   j.start=t;j.by=w;free[w]=t+j.len;last=j.who;
  }
 }
 const b=jobs.at(-1),wait=b.start-b.at;
 return {jobs,wait,soon:wait<=2,done:Math.max(...jobs.filter(j=>j.who==='A').map(j=>j.start+j.len)),end:Math.max(...jobs.map(j=>j.start+j.len))};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const start=s=>({line:'one',reserved:0,burst:'short',lock:'',...s});
const soon=burst=>c=>sim({...c,burst}).soon;
export const tasks={
 fix:{
  make(r){const kind=pick(r,['short','long','both']);return start({kind,burst:kind==='both'?'short':kind,lock:kind==='both'?'':'burst'})},
  q:s=>({short:'A sends a pile of short jobs. Set it up so that B’s job starts soon and no worker is held back for short jobs.',
   long:'A sends long jobs that fill the workers. Set it up so that B’s short job starts soon.',
   both:'You don’t know what A will send. Set it up so that B’s short job starts soon after short jobs and after long ones.'})[s.kind],
  solved:(s,c)=>s.kind==='short'?soon('short')(c)&&!c.reserved:s.kind==='long'?soon('long')(c):soon('short')(c)&&soon('long')(c),
  answer:s=>({line:'turns',reserved:s.kind==='short'?0:1,burst:s.burst}),
  why:s=>({short:'Short jobs finish all the time, so a worker is soon free. Taking turns gives it to B, however long A’s pile is.',
   long:'All workers would be busy with long jobs, and a running job is not interrupted. Only a worker that never takes long jobs is free for B.',
   both:'Turns decide who goes next, which handles the big pile. A worker kept for short jobs handles the long ones. Neither does the other’s work.'})[s.kind],
  real:'Shared queues usually need both: a fair order between customers, and separate workers for slow kinds of work.'},
 starve:{
  make(r){const kind=pick(r,['turns','reserved']);
   return kind==='turns'?start({kind,line:'turns',reserved:1,burst:'short',lock:'line'}):start({kind,line:'turns',reserved:1,burst:'long',lock:'reserved'})},
  q:s=>s.kind==='turns'?'Customers already take turns. Still make B’s short job wait long.':'One worker is already kept for short jobs. Still make B’s short job wait long.',
  solved:(s,c)=>!sim(c).soon,
  answer:s=>s.kind==='turns'?{line:'turns',reserved:0,burst:'long'}:{line:'one',reserved:1,burst:'short'},
  why:s=>s.kind==='turns'?'Turns only choose the next job when a worker becomes free. Long jobs hold every worker, so B waits anyway.'
   :'The kept worker takes short jobs in order of arrival, and A’s short jobs are all ahead. Keeping a worker does not decide who goes next.',
  real:'Each fix answers one kind of burst. Test a queue both with very many jobs and with very slow ones.'},
};
export const figures={
 burst:{line:'one',reserved:0,burst:'short',lock:''},
 long:{line:'turns',reserved:0,burst:'long',lock:''},
};
export const button='Send the jobs';
import {choices,editable} from '../../../../cards/steps.js';
export const settings=(s,o)=>editable([
 choices('burst','Customer <b class="a">A</b>',{short:'12 short',long:'5 long'}),choices('line','Next job',{one:'First come',turns:'Turns'}),['reserved','Worker 3',[[0,'Any job'],[1,'Short jobs only']]]
],s.lock,o);
export function timeline(g,c){
 const r=sim(c),A='<b class="a">A</b>',B='<b class="b">B</b>',X0=-2.7,U=7.8/Math.max(10,r.end),Z=[-.7,.8,2.3],WZ=4,b=r.jobs.at(-1);
 g.label('In line',-4.3,0,-3);
 Z.forEach((z,i)=>{g.slab(X0+3.9,z,7.9,1.2,i===2&&c.reserved?C.sky:C.mist,.12);g.label('Worker '+(i+1),-4.3,0,z)});
 g.label(B+'’s wait',-4.3,0,WZ);
 const stretch=(z,d,col,h)=>{const o=g.slab(0,z,1,d,col,h);o.visible=false;return (from,to)=>{const w=(to-from)*U-.05;o.visible=w>.02;if(o.visible){o.scale.x=w;o.position.x=X0+from*U+w/2}return o}};
 const jobs=r.jobs.map(j=>({...j,bar:stretch(Z[j.by],.85,j.who==='A'?C.blue:C.purple,.36),box:g.slab(0,-3,j.len===SHORT?.42:1.2,.9,j.who==='A'?C.blue:C.purple,.4)})),wait=stretch(WZ,.6,C.gold,.3);
 return {end:r.end,result:r,delay:Math.max(260,Math.min(520,9000/r.end)),time:n=>n+' s',draw(t){
  let x=-2.9;const started=t>=b.start&&t>=b.at;
  for(const j of jobs){
   const w=j.len===SHORT?.42:1.2,queued=t===0?j.at===0:j.at<=t&&j.start>=t&&!(j.start===t&&t>0);
   j.box.visible=queued;if(queued){j.box.position.x=x+w/2;x+=w+.12}
   j.bar(j.start,Math.max(j.start,Math.min(t,j.start+j.len)));
  }
  wait(b.at,Math.max(b.at,Math.min(t,b.start))).m.color.set(started?r.soon?C.green:C.red:C.gold);
  const end=t===r.end;
  return {ok:r.soon,caption:!t?A+' sends '+(c.burst==='short'?'12 short jobs':'5 long jobs')+'. One second later, '+B+' sends one short job.'
   :end?B+' waited '+r.wait+' s. '+(r.soon?'The pile from '+A+' did not hold it up.':c.line==='one'&&c.burst==='short'?'The whole pile from '+A+' was served first.':'Long jobs held the workers, and a running job is not interrupted.')
   :t<b.start?B+' has waited '+Math.max(0,t-b.at)+' s so far.':t<b.start+b.len?'A worker is free for '+B+' after '+r.wait+' s.':B+' is done. '+A+'’s other jobs go on.'};
 }};
}
