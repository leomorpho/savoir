// Write skew: two doctors each check that someone else is on call, then leave. Cal is on another ward.
// order: 'turns' | 'together'. lock: 'none' | 'own' row | rows 'read'. row (both write it): 'none' | one per 'ward' | one for 'all'.
export function leave({order,lock,row}){
 const both=order==='together';
 // Ben is stopped before he looks (locked rows), or when he writes the shared row, or sees Ann already gone.
 const how=!both?'after':lock==='read'?'waits':row!=='none'?'rejected':'stale';
 return {how,onCall:how==='stale'?0:1,cal:row==='all'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const covered=c=>leave({...c,order:'together'}).onCall>0;
export const tasks={
 fix:{
  make(r){return {order:'turns',...pick(r,[{lock:'none',row:'none',fixed:'lock'},{lock:'own',row:'none',fixed:'lock'},{lock:'none',row:'none',fixed:'row'},{lock:'none',row:'all',fixed:''}])}},
  q:()=>'Set it up so that:',
  goals:[
   {t:'ward A keeps a doctor on call, even if Ann and Ben ask at once',ok:covered},
   {t:'Cal, on ward B, never has to start over',ok:c=>!leave(c).cal}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({order:'together',...(s.fixed==='lock'?{row:'ward'}:s.fixed==='row'?{lock:'read'}:{row:'ward',lock:'none'})}),
  why:s=>s.fixed==='lock'?'The locks are fixed, so make the two collide: a shared row for ward A. The second one to write it is rejected, looks again and stays. One row for the whole hospital would also make Cal collide.'
   :s.fixed==='row'?'Without a shared row, lock what you read: both ward A rows. Ben cannot look until Ann is done. Locking only your own row stops nobody, because Ann and Ben change different rows.'
   :'One row for everybody protects ward A, but every ward now collides with every other. A row per ward, or locks on the rows that were read, only stops people who share the rule.',
  real:'Booking the last seat, keeping a budget or a minimum staff are rules over several rows. Guard exactly the rows the rule is about, no more.'},
 break:{
  make(r){return {order:'turns',...pick(r,[{lock:'read',row:'none',fixed:'row'},{lock:'none',row:'ward',fixed:'lock'},{lock:'read',row:'ward',fixed:''}])}},
  q:()=>'Make it go wrong: leave ward A with nobody on call.',
  solved:(s,c)=>leave(c).onCall===0,
  answer:s=>s.fixed==='row'?{order:'together',lock:'own'}:s.fixed==='lock'?{order:'together',row:'none'}:{order:'together',lock:'own',row:'none'},
  why:s=>'Two things are needed. Both must look before either has left, and nothing may make them collide. '+(s.fixed==='lock'?'Without the shared row each writes only their own row.':'A lock on your own row does not stop the other one, who locks a different row.'),
  real:'Such a bug passes every test that runs one request at a time. It shows only when two requests overlap.'},
};
export const figures={
 gone:{order:'together',lock:'none',row:'none'},
 own:{order:'together',lock:'own',row:'none'},
};
export const button='Ask to go home';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the clock, the lock or the shared row');
 return (r.how==='waits'?span('','Ben waited'):r.how==='rejected'?span('','Ben started over'):'')
  +(r.cal?span('many','Cal started over too'):'')
  +(r.onCall===undefined?'':span(r.onCall?'good':'bad',r.onCall?'✓ Ward A is covered':'✗ Nobody on call'));
}
const next={order:['turns','together'],lock:['none','own','read'],row:['none','ward','all']};
const text={order:{turns:'one by one',together:'both at once'},lock:{none:'none',own:'own row',read:'rows you read'},row:{none:'none',ward:'one per ward',all:'one for all'}};
const WHO=['Ann','Ben','Cal, ward B'],X=[-3.6,-.3,2.9],COL=['#8fb0f0','#b9c0cc','#8fb0f0'],Z=-3.3,HOME=-.75;
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={order:s.order,lock:s.lock,row:s.row};
 let id=0,extra=[];
 g.slab(-1.95,Z,5.6,2.3,'#b4cdff');g.slab(3.55,Z,2.5,2.3,'#b4cdff');g.slab(-.1,HOME,9.6,2,'#dde2ea');
 g.label('Home',4.2,.3,HOME-.4,'on2');g.label('Ward A',-1.95,.3,Z+.6,'on2');
 const people=X.map((x,i)=>g.person(x,Z,COL[i]));g.person(4.3,Z-.3,'#b9c0cc');
 const tags=X.map((x,i)=>g.label('',x,2.55,Z,'pill'));
 // the three things to tap
 const clock=g.disc(-3.5,0,3,.62,.2,'#ffffff');
 g.box(clock,.1,.08,.5,.03,g.mat('#262b36'),0,.27,-.18);g.box(clock,.36,.08,.1,.03,g.mat('#262b36'),.13,.27,0);
 const padlock=(p,m)=>{g.box(p,.62,.48,.34,.1,m,0,.24,0);const d=g.mat('#262b36');for(const x of [-.17,.17])g.box(p,.1,.36,.1,.04,d,x,.6,0);g.box(p,.44,.1,.1,.04,d,0,.78,0);return p};
 const lockThing=padlock(g.group(0,0,3),g.mat('#8c94a3'));
 const rowThing=g.group(3.4,0,3);g.box(rowThing,1.7,.24,.8,.08,g.mat('#ffffff'),0,.14,0);const stripe=g.mat('#8c94a3');g.box(rowThing,1.4,.06,.18,.03,stripe,0,.3,0);
 const pills={order:g.label('',-3.5,0,4.5,''),lock:g.label('',0,0,4.5,''),row:g.label('',3.4,0,4.5,'')},title={order:'Timing',lock:'Lock',row:'Shared row'};
 const bars=[g.group(),g.group(),g.group()],bar=(p,x,w)=>g.box(p,w,.3,.4,.1,g.mat('#1c56ff'),x,.37,Z-.9);
 bar(bars[0],-1.95,4.6);bar(bars[1],3.55,2);bar(bars[2],.3,9.6);
 function paint(){
  for(const k in pills){const off=s.fixed===k&&!open,on=cfg[k]!==next[k][0];
   pills[k].set(title[k]+'<i>'+text[k][cfg[k]]+(off?', fixed':'')+'</i>','pill '+(off?'off':'btn'+(on&&k!=='order'?' blue':'')))}
  bars[0].visible=bars[1].visible=cfg.row==='ward';bars[2].visible=cfg.row==='all';
  stripe.color.set(cfg.row==='none'?'#8c94a3':'#1c56ff');
 }
 const state=(i,t,c='')=>tags[i].set(WHO[i]+'<i>'+t+'</i>','pill '+c);
 function clear(){id++;extra.forEach(g.remove);extra=[];people.forEach((p,i)=>{p.position.set(X[i],0,Z);p.m.color.set(COL[i]);tags[i].at(X[i],2.55,Z);state(i,'on call')});ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 function lockOn(i,holder){const p=padlock(g.group(X[i]+.9,.22,Z+.2),g.mat(COL[holder]));extra.push(p);return g.hop(p)}
 // a question travels to the colleague and the answer comes back
 async function look(i,x,me){
  const b=g.ball(X[i],1.9,Z,'#ffffff',.2);extra.push(b);
  await g.move(b,[x,1.9,Z],420,1);if(me!==id)return;await g.move(b,[X[i],1.9,Z],420,1);g.remove(b);
 }
 // leaving also writes the shared row, if there is one
 async function write(i,c,me,ok){
  if(c.row==='none')return;
  const b=g.ball(X[i],1.6,Z,ok?'#12b981':'#ff4a1c',.2);extra.push(b);
  await g.move(b,[X[i]+(ok?-.25:.25),.75,Z-.9],450,.5);
 }
 async function go(i,me){
  state(i,'went home');tags[i].at(X[i],0,HOME+1.1);await g.move(people[i],[X[i],0,HOME],650,.7);
 }
 async function run(){
  clear();
  const me=id,c={...cfg},r=leave(c),ok=()=>me===id;
  if(c.lock==='own'){await lockOn(0,0);if(!ok())return;if(r.how!=='after')await lockOn(1,1)}
  if(c.lock==='read'){await lockOn(0,0);if(!ok())return;await lockOn(1,0)}
  if(!ok())return;
  await look(0,X[1],me);if(!ok())return;state(0,'sees 2 on call');
  if(r.how==='stale'||r.how==='rejected'){await look(1,X[0],me);if(!ok())return;state(1,'sees 2 on call')}
  if(r.how==='waits'){state(1,'waits to look');await g.shake(people[1])}
  if(!ok())return;
  await g.wait(450);if(!ok())return;
  await write(0,c,me,true);if(!ok())return;
  await go(0,me);if(!ok())return;
  extra.filter(e=>c.lock==='read').forEach(g.remove);
  if(r.how==='stale'){await g.wait(200);if(!ok())return;await go(1,me)}
  else{
   if(r.how==='rejected'){await write(1,c,me,false);if(!ok())return;state(1,'rejected, retries','bad');await g.shake(people[1]);if(!ok())return;await g.wait(500);if(!ok())return}
   await look(1,X[0],me);if(!ok())return;state(1,'sees only 1');await g.wait(500);if(!ok())return;state(1,'stays on call','green');await g.hop(people[1]);
  }
  if(!ok())return;
  await look(2,4.3,me);if(!ok())return;
  if(r.cal){await write(2,c,me,false);if(!ok())return;state(2,'rejected, retries','bad');await g.shake(people[2]);if(!ok())return;await g.wait(500);if(!ok())return}
  await write(2,c,me,true);if(!ok())return;
  await go(2,me);if(!ok())return;
  if(!r.onCall){[0,1].forEach(i=>state(i,'nobody is left','bad'));await Promise.all([0,1].map(i=>g.tint(people[i].m,'#ff4a1c')));if(!ok())return}
  ui.out(r);onSent({...c},r);
 }
 [['order',-3.5,clock],['lock',0,lockThing],['row',3.4,rowThing]].forEach(([k,x,o])=>{
  if(s.fixed===k&&!open)return;
  g.button(x,.2,3.7,3,2.4,title[k],()=>{cfg[k]=next[k][(next[k].indexOf(cfg[k])+1)%next[k].length];clear();paint();onChange({...cfg});g.hop(o)});
 });
 set({});
 return {set,run};
}
