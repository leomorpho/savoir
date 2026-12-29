// The heartbeat model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const limits={short:3,medium:7,long:12},fates=['die','pause'],resumes=['start','report'];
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
const pick=(r,a)=>a[Math.floor(r()*a.length)],next=(a,v)=>a[(a.indexOf(v)+1)%a.length];
const both=(c,test)=>test(job({...c,fate:'die'}),job({...c,fate:'pause'}));
export const tasks={
 fix:{
  make(r){const [pause,due,lock]=pick(r,[[4,16,''],[8,22,''],[4,20,'resume'],[8,24,'resume']]);
   return {pause,due,lock,limit:pick(r,['short',pause===4?'long':'medium']),fate:pick(r,fates),resume:lock?'start':pick(r,resumes)}},
  q:s=>(s.lock?'A new worker here always starts over. ':'')+'The job is due at '+s.due+' min, and a pause can last '+s.pause+' min. Set it up so that:',
  goals:[
   {t:'if the worker dies, the job is still done in time',ok:c=>both(c,d=>!d.late)},
   {t:'if the worker only pauses, it is not replaced',ok:c=>both(c,(d,p)=>!p.two)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({limit:s.pause===4?'medium':'long',resume:s.lock?'start':'report',fate:s.fate}),
  why:s=>'The monitor must wait longer than the pause, or a living worker is replaced. It must not wait so long that a dead worker’s job misses the '+s.due+' minute mark.'+(s.lock?'':' Carrying on from the last report saves time, which leaves more room for waiting.'),
  real:'Teams set the limit from the longest pauses they measure, such as memory cleanup or a slow disk. A longer pause than that still happens one day, so a second run has to be harmless.'},
 break:{
  make(r){const [aim,pause,due]=pick(r,[['two',4,16],['two',8,22],['late',4,16],['late',4,20]]);
   return {aim,pause,due,lock:'',limit:aim==='two'?'long':'short',fate:'die',resume:'report'}},
  q:s=>s.aim==='two'?'Make two workers do the same job.':'The job is due at '+s.due+' min. Make a dead worker’s job come in too late.',
  solved:(s,c)=>{const o=job(c);return s.aim==='two'?o.two:c.fate==='die'&&o.late},
  answer:s=>s.aim==='two'?{limit:'short',fate:'pause',resume:'report'}:{limit:'long',fate:'die',resume:'start'},
  why:s=>s.aim==='two'?'The monitor only hears silence. The pause was longer than its patience, so it gave the job away, and then the first worker woke up and carried on.'
   :'With a long limit the monitor waits and waits while nothing is being done. Starting over adds the lost parts on top.',
  real:'Short limits cause double work, long limits cause slow recovery. No limit is right for certain, because a delay has no upper bound.'},
};
export const figures={
 pause:{limit:'short',fate:'pause',resume:'report',pause:4,due:16},
 dead:{limit:'long',fate:'die',resume:'start',pause:4,due:16},
};
export const button='Start the job';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the monitor or a worker to change it');
 const t=span('',(r.o?'Done at <b>':'Now <b>')+r.t+'</b> min, due at <b>'+s.due+'</b> min');
 if(!r.o)return t;
 return t+(r.o.two?span('bad','✗ Two did the job'):r.o.late?span('bad','✗ Done too late'):span('good','✓ Done in time'));
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={limit:s.limit,fate:s.fate,resume:s.resume,pause:s.pause,due:s.due},lock=open?'':s.lock;
 const MZ=-4.1,AZ=-1.2,BZ=2.9,U=.27,X=t=>-1.55+t*U,Q=-.6;
 let id=0,made=[];
 const monitor=g.rack(-4.1,MZ,'#8a94a6',{w:1.3}),a=g.person(-4.3,AZ-.6,'#aebfe8'),b=g.person(-4.3,BZ-.6,'#aebfe8');
 for(const z of [AZ,BZ])g.slab((X(0)+X(24))/2,z,X(24)-X(0)+.2,.9,'#dde5ee',.1);
 for(const p of [a,b])p.scale.setScalar(.8);
 const track=g.slab(0,MZ,1,.6,C.white,.18),fill=g.slab(0,MZ,1,.62,'#8a94a6',.22),due=g.group(X(cfg.due),0,1);
 g.box(due,.1,.34,4.6,.04,g.mat(C.dark),0,.17,0);
 const monL=g.label('',-2.3,.6,MZ),aL=g.label('',-3.25,0,AZ+.65),bL=g.label('',-3.25,0,BZ+.65),dueL=g.label('Due at '+cfg.due+' min',Math.min(X(cfg.due),3.9),0,4.3),quietL=g.label('',1.3,1.3,MZ);
 const wide=(o,len,from)=>{o.scale.x=Math.max(.01,len);o.position.x=from+len/2};
 const pill=(on,fixed)=>'pill '+(fixed?'off':'btn'+(on?' blue':''));
 function quiet(q){const L=limits[cfg.limit];wide(fill,Math.min(q,L)*U,Q);quietL.set('Quiet <b>'+Math.min(q,L)+'</b> of '+L+' min','')}
 function paint(){
  monL.set('Monitor<i>waits '+limits[cfg.limit]+' min</i>','pill btn');
  aL.set('Worker A<i>'+(cfg.fate==='die'?'will die':'will pause '+cfg.pause+' min')+'</i>','pill btn');
  bL.set('Worker B<i>'+(cfg.resume==='report'?'from last report':'starts over')+(lock==='resume'?', fixed':'')+'</i>',pill(cfg.resume==='report',lock==='resume'));
  wide(track,limits[cfg.limit]*U,Q);quiet(0);a.m.color.set('#aebfe8');b.m.color.set('#aebfe8');fill.m.color.set('#8a94a6');
 }
 function clear(){id++;made.forEach(g.remove);made=[];ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 // a finished part, placed at the time it was done
 const part=(t,z,c)=>{const o=g.group(X(t-.5),.1,z),m=g.mat(c);g.box(o,.23,.55,.7,.05,m,0,.27,0);made.push(o);g.tween(160,q=>o.scale.setScalar(.3+.7*q));o.m=m;return o};
 async function run(){
  clear();paint();
  const me=id,o=job(cfg),wake=STOP+cfg.pause,paused=cfg.fate==='pause',end=Math.max(o.bDone??0,o.aDone??0);
  let heard=0,given=false;
  const stop=async ms=>{await g.wait(ms);return me!==id};
  const clock=g.slab(X(0),.95,.06,4.6,C.blue,.14);made.push(clock);
  for(let t=1;t<=end;t++){
   await g.move(clock,[X(t),0,.95],170);if(me!==id)return;
   const awake=paused&&t>wake,aWorks=t<=STOP||(awake&&t<=o.aDone),bWorks=o.replaced&&t>o.bStart&&t<=o.bDone,bPart=o.bFrom+t-o.bStart;
   if(aWorks)part(t,AZ,awake&&o.replaced?C.red:C.green);
   if(bWorks)part(t,BZ,o.two?C.red:bPart<=STOP?C.gold:C.green);
   // a report goes up to the monitor after every second part
   const beatA=aWorks&&(t<=LAST?t%2===0:t>wake&&(t-wake)%2===1),beatB=bWorks&&(t-o.bStart)%2===0;
   if(beatA&&!(given&&o.replaced)||beatB){const z=beatB?BZ:AZ,m=g.ball(X(t),.8,z,C.white,.17);made.push(m);g.move(m,[-3.8,1.6,MZ],330,.6).then(()=>g.remove(m),()=>{});heard=t}
   if(!given)quiet(t-heard);
   if(t===STOP){a.m.color.set(paused?C.white:'#59606c');aL.set('Worker A<i>'+(paused?'frozen':'dead')+'</i>','pill'+(paused?'':' bad'));g.shake(a);if(await stop(500))return}
   if(o.replaced&&t===o.bStart){
    given=true;fill.m.color.set(C.red);quietL.set('Gives job to B','pill bad');g.shake(monitor);g.hop(b);
    bL.set('Worker B<i>'+(o.bFrom?'from part '+(o.bFrom+1):'from part 1')+'</i>','pill');if(await stop(800))return;
   }
   if(paused&&t===wake+1){a.m.color.set('#aebfe8');aL.set('Worker A<i>awake again</i>',o.replaced?'pill bad':'pill green');g.hop(a);if(await stop(o.replaced?700:350))return}
   ui.out({t});
  }
  ui.out({t:o.done,o});onSent({...cfg},o);
 }
 const tap=(f,x)=>()=>{f();clear();paint();onChange({limit:cfg.limit,fate:cfg.fate,resume:cfg.resume});g.hop(x)};
 g.button(-1.6,.6,MZ,6,1.9,'Monitor',tap(()=>cfg.limit=next(Object.keys(limits),cfg.limit),monitor));
 g.button(-3.25,.2,AZ,3.6,2.6,'Worker A',tap(()=>cfg.fate=next(fates,cfg.fate),a));
 if(lock!=='resume')g.button(-3.25,.2,BZ,3.6,2.6,'Worker B',tap(()=>cfg.resume=next(resumes,cfg.resume),b));
 set({});
 return {set,run};
}
