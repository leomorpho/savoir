// The shared line model: customer A sends a burst, then customer B sends one short job. Three workers.
import {C} from '../../../../cards/stage.js';
export const SHORT=2,LONG=10,bursts={short:Array(12).fill(SHORT),long:Array(5).fill(LONG)};
// line: one (first come, first served) | turns (customers take turns). reserved: workers kept for short jobs.
export function sim({line,reserved,burst}){
 const jobs=bursts[burst].map(len=>({who:'A',len,at:0})).concat({who:'B',len:SHORT,at:1}),free=[0,0,0];let last='';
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
const start=s=>({line:'one',reserved:0,burst:'short',...s});
const fixBurst=kind=>kind==='long'?'long':'short';
const starveFixed=s=>s.kind==='turns'?{line:'turns'}:{reserved:1};
const soon=burst=>c=>sim({...c,burst}).soon;
export const tasks={
 fix:{
  make(r){const kind=pick(r,['short','long','both']);return start({task:'fix',kind,burst:fixBurst(kind),show:['line','reserved']})},
  q:s=>({short:'A sends 12 short jobs. Give B a wait of at most 2 seconds and let all workers take any job.',
   long:'A sends 5 long jobs. Give B a wait of at most 2 seconds.',
   both:'A may send 12 short jobs or 5 long ones. Give B a wait of at most 2 seconds in both cases using the same settings.'})[s.kind],
  solved:(s,c)=>s.kind==='short'?soon('short')(c)&&!c.reserved:s.kind==='long'?soon('long')(c):soon('short')(c)&&soon('long')(c),
  answer:s=>({line:'turns',reserved:s.kind==='short'?0:1}),
  why:s=>({short:'Short jobs finish all the time, so a worker is soon free. Set <kbd>Next job</kbd> to <kbd>Turns</kbd> so B gets that worker. Leave <kbd>Worker 3</kbd> on <kbd>Any job</kbd>.',
   long:'A running job keeps its worker. Set <kbd>Worker 3</kbd> to <kbd>Short jobs only</kbd> so someone is free for B.',
   both:'Set <kbd>Next job</kbd> to <kbd>Turns</kbd> so B can skip a pile. Set <kbd>Worker 3</kbd> to <kbd>Short jobs only</kbd> so someone is free during long jobs.'})[s.kind],
  real:'Shared queues usually need both: a fair order between customers, and separate workers for slow kinds of work.'},
 starve:{
  make(r){const kind=pick(r,['turns','reserved']);
   return kind==='turns'?start({task:'starve',kind,line:'turns',reserved:1,burst:'short',show:['burst','reserved']}):start({task:'starve',kind,line:'turns',reserved:1,burst:'long',show:['burst','line']})},
  q:s=>s.kind==='turns'?'Next job is fixed to Turns. Make B’s short job wait more than 2 seconds.':'Worker 3 is fixed to Short jobs only. Make B’s short job wait more than 2 seconds.',
  solved:(s,c)=>!sim({...c,...starveFixed(s)}).soon,
  answer:s=>s.kind==='turns'?{reserved:0,burst:'long'}:{line:'one',burst:'short'},
  why:s=>s.kind==='turns'?'Set <kbd>Customer A</kbd> to <kbd>5 long</kbd> and <kbd>Worker 3</kbd> to <kbd>Any job</kbd>. All workers stay busy, so turns cannot help B yet.'
   :'Set <kbd>Customer A</kbd> to <kbd>12 short</kbd> and <kbd>Next job</kbd> to <kbd>First come</kbd>. Even Worker 3 takes jobs from A before B.',
  real:'Each fix answers one kind of burst. Test a queue both with very many jobs and with very slow ones.'},
};
export const figures={
 burst:{line:'one',reserved:0,burst:'short',show:['line']},
 long:{line:'turns',reserved:0,burst:'long',show:['reserved']},
};
export const button='Send the jobs';
import {choices,shown} from '../../../../cards/steps.js';
export const settings=s=>shown([
 choices('burst','Customer <b class="a">A</b>',{short:'12 short',long:'5 long'}),choices('line','Next job',{one:'First come',turns:'Turns'}),['reserved','Worker 3',[[0,'Any job'],[1,'Short jobs only']]]
],s);
export function timeline(g,c){
 if(c.task==='fix')c={...c,burst:fixBurst(c.kind)};
 if(c.task==='starve')c={...c,...starveFixed(c)};
 const r=sim(c),A='<b class="a">A</b>',B='<b class="b">B</b>',X0=-2.7,U=7.8/Math.max(10,r.end),Z=[-.7,.8,2.3],WZ=4,b=r.jobs.at(-1);
 const startText=A+' sends '+(c.burst==='short'?'12 short jobs':'5 long jobs')+'. One second later, '+B+' sends one short job.';
 const task=tasks[c.task],ok=task?task.solved(c,c):r.soon;
 const waited=B+' waited '+r.wait+' s. ';
 const finish=c.kind==='both'?waited+'With 5 long jobs, '+B+' waits '+sim({...c,burst:'long'}).wait+' s.'
  :c.kind==='short'&&c.reserved?waited+'Worker 3 was held for short jobs.'
  :waited+(r.soon?r.wait===0?'A worker was free when '+B+' arrived.':'Turns gave '+B+' the next free worker.'
   :c.burst==='short'?A+'’s jobs were already ahead in line.':'Long jobs held the workers.');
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
  return {ok,caption:!t?startText
   :end?finish
   :t<b.start?B+' has waited '+Math.max(0,t-b.at)+' s so far.':t<b.start+b.len?'A worker is free for '+B+' after '+r.wait+' s.':B+' is done. '+A+'’s other jobs go on.'};
 }};
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const A='<b class="a">A</b>',B='<b class="b">B</b>';
  if(s.kind==='both')return c.reserved?'Worker 3 saves '+B+' from long jobs. But it takes short jobs in order, so '+B+' still waits behind '+A+'’s pile.'
   :c.line==='turns'?'Turns help with short jobs, but 5 long jobs still hold all three workers, so '+B+' waits 9 s.'
   :B+' waits behind the whole pile of short jobs. With long jobs, all three workers are busy too.';
  if(s.kind!=='short'||!c.reserved)return '';
  return c.line==='turns'?B+' got in quickly, but Worker 3 was held for short jobs. The task says all workers must take any job.'
   :'Worker 3 was held for short jobs, but took '+A+'’s jobs first, in order. The task also lets every worker take any job.';
 },
 starve:(s,c)=>c.burst==='long'&&c.reserved?'Long jobs may not use Worker 3, so it was still free when <b class="b">B</b> arrived. <b class="b">B</b> did not wait at all.'
  :'Turns let <b class="b">B</b> pass the pile and take the next free worker after 1 s. The task needs more than 2 s.',
};
