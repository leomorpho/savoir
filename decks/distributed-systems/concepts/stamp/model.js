// Cache stampede: a cached page expires and visitors arrive before the new copy is ready.
// def: 'none' | 'one' rebuilds, the others wait | 'stale': the old copy is served while one rebuilds.
// old: is old data fine on this page ('ok' | 'no'). page: how many arrive during one rebuild ('popular' | 'quiet').
import {C} from '../../../../cards/stage.js';
export const arrive={popular:8,quiet:1},ROOM=3;   // queries the database can run at once
export function expire({def,old,page}){
 const n=arrive[page],queries=def==='none'?n:1;
 return {n,queries,down:queries>ROOM,outdated:def==='stale'&&old==='no',waited:def==='stale'?0:def==='one'?n-1:0};
}
const broken=c=>{const r=expire(c);return r.down||r.outdated};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const old=pick(r,['ok','no']);return {old,page:'popular',def:pick(r,['none',old==='ok'?'one':'stale']),fixed:['old','page']}},
  q:()=>'This busy page is about to expire. Set it up so that:',
  goals:[
   {t:'the database runs the query only once',ok:c=>expire(c).queries===1},
   {t:'a page that must be current is never served old',ok:c=>!expire(c).outdated},
   {t:'where old data is fine, nobody waits for someone else’s rebuild',ok:c=>c.old==='no'||expire(c).waited===0}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({def:s.old==='ok'?'stale':'one'}),
  why:s=>s.old==='ok'?'Old data is fine here, so hand out the old copy while one request rebuilds it. Making everyone wait would also spare the database, but for no reason.'
   :'This page must be current, so the old copy is out. Let one request rebuild it and the others wait for that result.',
  real:'Many caching layers offer both: a lock or a shared in-flight request, and serving the expired value while refreshing. Decide per page how old its data may be.'},
 break:{
  make(r){return pick(r,[{def:'one',old:'ok',page:'quiet',fixed:['old']},{def:'none',old:'ok',page:'quiet',fixed:['page']},{def:'stale',old:'ok',page:'popular',fixed:['def']}])},
  q:()=>'Make it go wrong: overload the database, or serve old data on a page that must be current.',
  solved:(s,c)=>broken(c),
  answer:s=>s.fixed[0]==='old'?{def:'none',page:'popular'}:s.fixed[0]==='page'?{def:'stale',old:'no'}:{old:'no'},
  why:s=>s.fixed[0]==='old'?'It takes a popular page and no defence. A quiet page sends one query, whatever you do.'
   :s.fixed[0]==='page'?'A quiet page cannot overload anything. But serving the old copy is still wrong where the data must be current.'
   :'Serving the old copy spares the database however busy the page is. It is only wrong where old data is not allowed.',
  real:'A defence that is right for a news page can be wrong for a price or a permission.'},
};
export const figures={
 rush:{def:'none',old:'ok',page:'popular'},
 price:{def:'stale',old:'no',page:'popular'},
};
export const button='Let the copy expire';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the page, the visitors or the defence');
 return span(r.queries>ROOM?'many':'','<b>'+r.queries+'</b> quer'+(r.queries===1?'y':'ies'))
  +(r.waited?span('','<b>'+r.waited+'</b> waited'):'')
  +(r.done?span(r.down||r.outdated?'bad':'good',r.down?'✗ Database overloaded':r.outdated?'✗ Old price shown':'✓ Everyone served'):'');
}
const DEF=['none','one','stale'];
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={def:s.def,old:s.old,page:s.page},fixed=k=>(s.fixed||[]).includes(k)&&!open;
 const PX=-.4,PZ=-.7,DX=3.2,DZ=-2.6;
 let id=0,cubes=[];
 g.link([PX,PZ],[DX,DZ]);
 const db=g.rack(DX,DZ,'#8a94a6',{w:2.2});
 // the cached copy: a sheet standing on a stand
 g.slab(PX,PZ,2.4,1.1,'#cdd4de');const sheet=g.group(PX,.22,PZ),paper=g.mat('#ffffff'),ink=g.mat('#8c94a3');
 g.box(sheet,1.7,2,.16,.07,paper,0,1,0);[1.6,1.2,.8].forEach((y,i)=>g.box(sheet,i?1.2:.8,.13,.04,.02,ink,0,y,.1));
 // the defence: nothing, a barrier, or a kept copy
 const DEFX=-3.7,pad=g.slab(DEFX,PZ,2,1.6,'#cdd4de'),barrier=g.group(DEFX,.22,PZ),kept=g.group(DEFX,.22,PZ),blue=g.mat(C.blue);
 g.box(barrier,.34,1,.34,.1,g.mat(C.dark),-.7,.5,0);g.box(barrier,1.6,.2,.2,.08,blue,.1,.95,0);
 g.box(kept,1.1,1.3,.14,.06,blue,0,.66,0);[.95,.65,.35].forEach(y=>g.box(kept,.75,.1,.04,.02,g.mat('#ffffff'),0,y,.09));
 const crowdAt=i=>[-2.2+(i%4)*1.05,.3,2+Math.floor(i/4)*.85];
 let crowd=[];
 const pageTag=g.label('',PX+.25,3.35,PZ,''),defTag=g.label('',DEFX,2.45,PZ,''),visTag=g.label('',-.6,0,4.2,''),dbTag=g.label('Database',DX,2.6,DZ,'pill');
 function fill(){
  crowd.forEach(g.remove);
  crowd=Array.from({length:arrive[cfg.page]},(_,i)=>{const p=crowdAt(cfg.page==='quiet'?1.5:i),b=g.group(...p);b.m=g.mat('#ffffff');g.box(b,.55,.55,.55,.14,b.m,0,0,0);return b});
 }
 function paint(expired){
  const cls=(k,on)=>'pill '+(fixed(k)?'off':'btn'+(on?' blue':''));
  pageTag.set((cfg.old==='ok'?'News page':'Price page')+'<i>'+(expired?'copy expired':cfg.old==='ok'?'old is fine':'must be current')+'</i>',cls('old'));
  defTag.set('Defence<i>'+{none:'none',one:'one rebuilds',stale:'serve old copy'}[cfg.def]+(fixed('def')?', fixed':'')+'</i>',cls('def',cfg.def!=='none'));
  visTag.set('Visitors<i>'+(cfg.page==='popular'?'8 at once':'1 at a time')+'</i>',cls('page'));
  barrier.visible=cfg.def==='one';kept.visible=cfg.def==='stale';
  paper.color.set(expired?'#8c94a3':'#ffffff');ink.color.set(expired?'#c9ced8':'#8c94a3');
 }
 function clear(){id++;cubes.forEach(g.remove);cubes=[];db.up();db.position.x=DX;dbTag.set('Database','pill');fill();ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 async function run(){
  clear();paint();
  const me=id,c={...cfg},r=expire(c),ok=()=>me===id;
  await g.shake(sheet);if(!ok())return;paint(true);await g.wait(450);if(!ok())return;
  let queries=0;
  const toDb=async b=>{
   const k=queries++;
   await g.move(b,[DX-1.1+(k%4)*.72,.3+Math.floor(k/4)*.6,DZ+1.5],520,1.2);if(!ok())return;
   dbTag.set('Database<i>'+queries+(queries===1?' query':' queries')+'</i>','pill '+(queries>ROOM?'gold':''));
   ui.out({queries,waited:0});
  };
  const serve=async(b,i,colour)=>{g.tint(b.m,colour,200);await g.move(b,crowdAt(c.page==='quiet'?1.5:i),480,1)};
  const spare=g.group(DEFX,.22,PZ);cubes.push(spare);
  if(c.def==='none'){
   await Promise.all(crowd.map(async(b,i)=>{await g.wait(i*170);if(ok())await toDb(b)}));if(!ok())return;
  }else if(c.def==='one'){
   const first=toDb(crowd[0]);
   await Promise.all(crowd.slice(1).map(async(b,i)=>{await g.wait(150+i*110);if(ok())await g.move(b,[PX-1.05+(i%4)*.7,.3+Math.floor(i/4)*.6,PZ+1.15],480,.7)}));
   await first;if(!ok())return;
  }else{
   const first=toDb(crowd[0]);
   for(let i=1;i<crowd.length;i++){
    const b=crowd[i];await g.move(b,[DEFX+.9,.4,PZ+1],220,.5);if(!ok())return;await serve(b,i,r.outdated?C.red:C.green);if(!ok())return;
   }
   await first;if(!ok())return;
  }
  await g.wait(500);if(!ok())return;
  if(r.down){
   db.down();await g.shake(db);if(!ok())return;
   await Promise.all(crowd.map(b=>g.tint(b.m,C.red)));if(!ok())return;
  }else{
   const b=g.ball(DX,1.2,DZ+.9,C.green,.24);cubes.push(b);await g.move(b,[PX,1.4,PZ+.3],600,1);if(!ok())return;g.remove(b);
   paint();await g.hop(sheet);if(!ok())return;
   await Promise.all(crowd.map(async(b,i)=>{if(c.def==='stale'&&i)return;await g.wait(i*70);if(ok())await serve(b,i,c.def==='stale'&&r.outdated?C.red:C.green)}));if(!ok())return;
  }
  ui.out({...r,done:true});onSent({...c},r);
 }
 const tap=(k,x,y,z,w,h,name,values,o)=>{if(fixed(k))return;g.button(x,y,z,w,h,name,()=>{cfg[k]=values[(values.indexOf(cfg[k])+1)%values.length];clear();paint();onChange({...cfg});if(o)g.hop(o)})};
 tap('old',PX,1.9,PZ,2.4,3.4,'Page',['ok','no'],sheet);
 tap('def',DEFX,1.1,PZ,2.6,2.8,'Defence',DEF,pad);
 tap('page',-.6,.2,3.1,5,2.6,'Visitors',['popular','quiet']);
 set({});
 return {set,run};
}
