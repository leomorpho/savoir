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
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap arrivals, workers or database, then run');
 return span(r.busy>=90?'many':'','Workers busy <b>'+r.busy+'%</b>')+span('','Longest wait <b>'+r.wait+' s</b>')
  +(r.done?span(r.late?'bad':'good',r.late?'✗ '+r.late+' job'+(r.late>1?'s':'')+' too late':'✓ All in time'):'');
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={load:s.load,k:s.k,db:s.db,limit:s.limit},X0=-4.5,U=.66,WX=i=>-1.15+i*1.22,WZ=-2.5,JZ=-.95,QZ=-1.85,AZ=-3.3;
 let id=0,made=[];
 const chute=g.slab(-4.2,AZ,1.5,1.5,'#8a94a6',.3),stack=[0,1,2].map(i=>g.box(chute,.55,.3,.55,.07,g.mat(C.white),(i-1)*.12,.47+i*.32,0));
 const men=[0,1,2,3].map(i=>g.person(WX(i),WZ,'#aab2c0'));
 const rack=g.rack(4.3,-3.5,'#aebfe8',{w:1.35,n:1});
 g.slab(-3.5,-1.55,3.1,1.3,'#8a94a6',.1);   // where the line stands
 g.slab(0,1.95,10,4.5,'#aab5c8',.16);
 g.box(g.group(),.09,.12,4.3,.03,g.mat(C.red),X0+cfg.limit*U,.24,1.95);
 g.label('Too late past '+cfg.limit+' s',X0+cfg.limit*U,0,4.75,'name bad');
 g.label('One row per job<i>white: waited<br>colour: worked</i>',3.6,.3,2.3,'pill');
 const tags={load:g.label('',-3.9,2.3,AZ,''),k:g.label('',.7,2.75,WZ,''),db:g.label('',4.1,2.35,-3.5,'')};
 const hit={load:[-3.9,1,AZ,2.2,3],k:[.7,1.2,WZ,4.6,3.2],db:[4.3,1.2,-3.5,1.8,3]};
 function paint(){
  const text={load:'Arrivals<i>'+said[cfg.load]+'</i>',k:'Workers<i>'+cfg.k+'</i>',db:'Database<i>'+cfg.db+'</i>'};
  for(const key in tags){const locked=s.lock===key&&!open;tags[key].set(text[key],'pill '+(locked?'off':'btn'))}
  stack.forEach((b,i)=>b.visible=i<={calm:0,busy:1,rush:2}[cfg.load]);
  men.forEach((m,i)=>m.visible=i<cfg.k);
  rack.face.color.set(cfg.db==='quick'?'#aebfe8':'#596273');
 }
 function clear(){id++;made.forEach(g.remove);made=[];ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 const add=o=>{made.push(o);return o};
 function block(x,y,z){const b=add(g.group(x,y,z));g.box(b,.46,.46,.46,.1,b.m=g.mat(C.white),0,0,0);return b}
 function strip(z,color,thick){const o=add(g.group(0,.25,z));o.m=g.mat(color);g.box(o,1,.14,1,.02,o.m,0,0,0);o.visible=false;
  o.span=(a,b)=>{const to=Math.min(9,b),len=(to-a)*U;o.visible=len>.01;o.scale.x=Math.max(.01,len);o.scale.z=thick;o.position.x=X0+a*U+len/2};return o}
 async function run(){
  clear();
  const me=id,r=sim(cfg),ms=Math.min(240,5600/r.end),gap=Math.min(.6,4/r.jobs.length),jobs=r.jobs.map((j,i)=>({...j,z:.1+i*gap}));
  const facts=t=>({busy:r.busy,wait:Math.max(0,...jobs.filter(j=>j.at<=t).map(j=>Math.min(t,j.start)-j.at)),late:r.late});
  for(let t=0;t<=r.end;t++){
   const line=jobs.filter(j=>j.at<=t&&j.start>t);
   for(const j of jobs){
    if(j.at===t){j.b=block(-4.2,1.5,AZ);j.white=strip(j.z,C.white,gap*.6);j.col=strip(j.z,'#5b7fe0',gap*.6)}
    if(j.end===t){const c=j.late?C.red:C.green;j.b.m.color.set(c);j.col.m.color.set(c);g.move(j.b,[WX(j.by),2.4,JZ],ms*1.3).then(()=>g.remove(j.b),()=>{})}
   }
   for(const j of jobs)if(j.start===t){j.b.m.color.set('#5b7fe0');g.move(j.b,[WX(j.by),.34,JZ],ms*.9,.5)}
   line.forEach((j,n)=>g.move(j.b,[-2.35-(n%5)*.54,.34,QZ+Math.floor(n/5)*.56],ms*.8,j.at===t?.4:0));
   ui.out(facts(t));
   if(t===r.end)break;
   await g.tween(ms,q=>{if(me!==id)return;for(const j of jobs){
    if(j.at>t||j.end<=t)continue;
    j.white.span(0,Math.min(j.start,t+q)-j.at);
    if(j.start<=t)j.col.span(j.wait,t+q-j.at)}});
   if(me!==id)return;
  }
  await g.wait(350);if(me!==id)return;
  ui.out({...facts(r.end),done:true});onSent({...cfg},r);
 }
 const cycle={load:['calm','busy','rush'],k:[2,3,4],db:['quick','slow']},names={load:'Arrivals',k:'Workers',db:'Database'},thing={load:chute,k:null,db:rack};
 for(const key in hit){
  if(s.lock===key&&!open)continue;
  g.button(...hit[key],names[key],()=>{const c=cycle[key];cfg[key]=c[(c.indexOf(cfg[key])+1)%c.length];clear();paint();onChange({...cfg});if(thing[key])g.hop(thing[key]);else men.slice(0,cfg.k).forEach(g.hop)});
 }
 set({});
 return {set,run};
}
