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
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap customer A, the line or worker 3, then run');
 return span('','B waited <b>'+r.wait+' s</b>')+(r.done===undefined?'':span('','A done after <b>'+r.done+' s</b>')+span(r.soon?'good':'bad',r.soon?'✓ B served soon':'✗ B stuck behind A'));
}
const A='#66758f',B='#cfe0ff';
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={line:s.line,reserved:s.reserved,burst:s.burst},X0=-2.5,Z=[-.2,1.15,3.05],WZ=4.35,LX=-1.25;
 let id=0,made=[],U=1;
 g.person(-4.3,-3.35,A);g.person(-4.3,-1.6,B);
 g.slab(1.55,-2.4,6.9,1.9,'#aab5c8',.12);
 Z.forEach(z=>g.slab(.9,z,8.7,1.15,'#aab5c8',.14));
 const mine=g.slab(.9,Z[2],8.7,1.15,'#8fb0ff',.17);
 [0,1].forEach(w=>g.label('Worker '+(w+1),-4.1,.3,Z[w],'pill'));
 g.label('Below: how long B waited',1.6,0,5.2,'name');
 const tags={burst:g.label('',-3.6,2.25,-3.35,''),line:g.label('',.9,1.5,-3.6,''),reserved:g.label('',-3.75,0,Z[2]+.45,'')};
 g.label('Customer B',-2.85,.7,-1.7,'pill');
 const hit={burst:[-4.3,.9,-3.3,1.9,2.6],line:[.6,.5,-2.6,7,2],reserved:[-3.8,.4,Z[2],2.4,1.5]};
 // the waiting line: one row for all, or one row for each customer
 const spot=(j,n)=>[LX+n,.4,cfg.line==='one'?-2.35:j.who==='A'?-2.85:-1.8];
 function job(j){const b=g.group(0,0,0);made.push(b);b.w=j.len===SHORT?.44:1.2;g.box(b,b.w,.42,.5,.08,b.m=g.mat(j.who==='A'?A:B),0,0,0);return b}
 function place(list,ms){let x=0,y=0;for(const j of list){const row=cfg.line==='one'||j.who==='A',w=j.b.w+.1,at=row?x:y;
  const to=spot(j,at+w/2-.27);if(ms)g.move(j.b,to,ms);else j.b.position.set(...to);if(row)x+=w;else y+=w}}
 const waiting=()=>bursts[cfg.burst].map(len=>({who:'A',len})).concat({who:'B',len:SHORT});
 function preview(){const list=waiting();for(const j of list)j.b=job(j);place(list,0)}
 function paint(){
  const text={burst:'Customer A<i>'+(cfg.burst==='short'?'12 short jobs':'5 long jobs')+'</i>',line:cfg.line==='one'?'One line for all<i>first come, first served</i>':'A line each<i>served in turn</i>',
   reserved:'Worker 3<i>'+(cfg.reserved?'short only':'any job')+'</i>'};
  for(const key in tags){const locked=s.lock===key&&!open;tags[key].set(text[key],'pill '+(locked?'off':'btn'))}
  mine.visible=!!cfg.reserved;
 }
 function clear(){id++;made.forEach(g.remove);made=[];ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint();preview()}
 async function run(){
  clear();
  const me=id,r=sim(cfg),ms=Math.min(260,4800/r.end),jobs=r.jobs;
  U=7.6/Math.max(10,r.end);   // the whole run fits across the chart
  const wait=g.group(X0+U,.3,WZ);made.push(wait);g.box(wait,1,.2,.5,.02,wait.m=g.mat(C.white),.5,0,0);wait.visible=false;
  for(const j of jobs){j.b=job(j);j.b.visible=false}
  const b=jobs.at(-1);
  for(let t=0;t<=r.end;t++){
   const came=jobs.filter(j=>j.at===t);
   place(jobs.filter(j=>j.at<=t&&j.start>=t),0);came.forEach(j=>j.b.visible=true);
   if(t<2){await g.wait(550);if(me!==id)return}
   const starting=jobs.filter(j=>j.start===t);
   starting.forEach(j=>{const o=g.group(X0+j.start*U,.36,Z[j.by]);made.push(o);j.bar=o;g.box(o,1,.34,.75,.02,o.m=g.mat(j.who==='A'?A:B),.5,0,0);o.scale.x=.01;
    g.move(j.b,[X0+j.start*U+.2,.6,Z[j.by]],ms,.8).then(()=>g.remove(j.b),()=>{})});
   if(t===b.start){b.bar.m.color.set(r.soon?C.green:C.red);wait.m.color.set(r.soon?C.green:C.red);await g.wait(500);if(me!==id)return}
   place(jobs.filter(j=>j.at<=t&&j.start>t),ms*.8);
   if(t>=1)ui.out({wait:Math.min(t,b.start)-1});
   if(t===r.end)break;
   await g.tween(ms,q=>{if(me!==id)return;for(const j of jobs)if(j.bar&&j.start+j.len>t)j.bar.scale.x=Math.max(.01,(Math.min(j.len,t+q-j.start))*U-.07);
    if(t>=1&&t<b.start){wait.visible=true;wait.scale.x=(t+q-1)*U}});
   if(me!==id)return;
  }
  ui.out({wait:r.wait,soon:r.soon,done:r.done});onSent({...cfg},r);
 }
 const cycle={burst:['short','long'],line:['one','turns'],reserved:[0,1]},names={burst:'Customer A',line:'The line',reserved:'Worker 3'};
 for(const key in hit){
  if(s.lock===key&&!open)continue;
  g.button(...hit[key],names[key],()=>{const c=cycle[key];cfg[key]=c[(c.indexOf(cfg[key])+1)%2];clear();paint();preview();onChange({...cfg});if(key==='reserved')g.hop(mine)});
 }
 set({});
 return {set,run};
}
