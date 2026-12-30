// Cache stampede: a cached page expires and visitors arrive before the new copy is ready.
// def: 'none' | 'one' rebuilds, the others wait | 'stale': everyone gets the old copy while one rebuilds.
// old: is old data fine on this page ('ok' | 'no'). page: how many arrive during one rebuild ('popular' | 'quiet').
import {C} from '../../../../cards/stage.js';
export const arrive={popular:8,quiet:1},ROOM=3;   // queries the database can run at once
export function expire(c){
 const {def,old,page}={...c,...c.preset};
 const n=arrive[page],queries=def==='none'?n:1;
 return {n,queries,down:queries>ROOM,outdated:def==='stale'&&old==='no',waited:def==='stale'?0:def==='one'?n-1:0};
}
const broken=c=>{const r=expire(c);return r.down||r.outdated};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const old=pick(r,['ok','no']),preset={old,page:'popular'};
   return {...preset,preset,task:'fix',def:pick(r,['none',old==='ok'?'one':'stale']),show:['def']}},
  q:s=>'Eight visitors arrive as the copy expires. '+(s.old==='ok'?'Old news is fine.':'The price must be current.')+' Choose On expiry so that:',
  goals:[
   {t:'the database runs the query only once',ok:c=>expire(c).queries===1},
   {t:'a page that must be current is never served old',ok:c=>!expire(c).outdated},
   {t:'if old data is fine, nobody waits for another request',ok:c=>(c.preset?.old??c.old)==='no'||expire(c).waited===0}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({def:s.old==='ok'?'stale':'one'}),
  why:s=>s.old==='ok'?'Old data is fine here, so hand out the old copy while one request rebuilds it. Making everyone wait would also spare the database, but for no reason.'
   :'This page must be current, so the old copy is out. Let one request rebuild it and the others wait for that result.',
  real:'A cache can share one rebuild across requests or serve the old copy during a refresh. Decide how old each page may be.'},
 break:{
  make(r){const traffic=r()<.5,preset=traffic?{old:'ok'}:{page:'quiet'};
   return {task:'break',def:'one',old:'ok',page:'quiet',preset,show:traffic?['def','page']:['def','old']}},
  q:s=>s.show.includes('page')?'The news page can be served old. Make the queries overload the database.'
   :'One visitor comes as the copy expires. Make that visitor see an old price.',
  solved:(s,c)=>broken(c),
  answer:s=>s.show.includes('page')?{def:'none',page:'popular'}:{def:'stale',old:'no'},
  why:s=>s.show.includes('page')?'With <kbd>Visitors</kbd> at <kbd>8</kbd> and <kbd>All rebuild</kbd>, each visitor starts the same query. A single visitor starts only one.'
   :'With <kbd>Page</kbd> set to <kbd>Price</kbd> and <kbd>On expiry</kbd> set to <kbd>Serve old</kbd>, the visitor sees an old price while the cache rebuilds.',
  real:'A rule that works for a news page can give a visitor the wrong price or show a page after their access has ended.'},
};
export const figures={
 rush:{def:'none',old:'ok',page:'popular',show:['def']},
 price:{def:'stale',old:'no',page:'popular',show:['old']},
};
export const button='Let the copy expire';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,page} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('def','On expiry',{none:'All rebuild',one:'Wait for one',stale:'Serve old'}),
 choices('old','Page',{ok:'News',no:'Price'}),
 choices('page','Visitors',{popular:'8',quiet:'1'})
],s);
export function timeline(g,c){
 // A saved setup can still include fields from before the round fixed them.
 c={...c,...c.preset};
 const r=expire(c),n=r.n,PX=-1.2,Z=-2.6,DX=3.7,home=i=>[n===1?PX:-3.3+(i%4)*1.4,.35,2.3+Math.floor(i/4)*1.15];
 g.link([PX,Z],[DX,Z],C.steel);g.slab(PX,Z,2.6,1.2,C.mist);const db=database(g,DX,Z,C.sky);
 const paper=page(g,PX,1.05,Z,C.white,{w:1.5,h:1.6});
 g.label(c.old==='ok'?'News: old is fine':'Price: must be current',PX,0,-5.6);const load=g.label('Database',DX,0,Z+1.7);g.label(n===1?'Visitor':'Visitors',PX,0,4.8);
 const crowd=Array.from({length:n},(_,i)=>g.ball(...home(i),C.blue,.36)),ask=(i,a)=>place(g,crowd[i],DX-1.2+(i%4)*.78,.35+Math.floor(i/4)*.7,Z+2.9,a);
 const traffic=n===1?'One visitor comes as the copy expires.':'Eight visitors come as the copy expires.';
 const first=c.show.length===1&&c.show.includes('old')?traffic+' They get the old copy during the rebuild.':
  c.show.includes('old')?traffic+' Can the visitor see an old price?':
  (c.old==='ok'?'Old news is fine.':'The price must be current.')+' '+(c.show.includes('page')?'What can overload the database?':traffic);
 const ok=c.task?tasks[c.task].solved(c,c):!broken(c);
 return steps(r,ok,first,[
  a=>{paper.m.color.set(C.off);if(a)g.shake(paper);return 'The copy expires. A new one takes a slow query.'},
  a=>{
   const k=c.def==='none'?n:1;for(let i=0;i<k;i++)ask(i,a);
   load.set('Database<i>'+k+(k>1?' queries':' query')+'</i>',k>ROOM?'bad':'');
   return k>1?'All '+n+' visitors find no copy. Each one starts the same query.':'One request starts the query.';
  },
  a=>{
   if(r.down){db.m.color.set(C.red);if(a)g.shake(db);return 'The database can run '+ROOM+' of these at once. It is overloaded.'}
   if(c.def==='stale'){
    crowd.forEach((b,i)=>{place(g,b,...home(i),a);b.m.color.set(r.outdated?C.red:C.green)});
    return n===1?'The visitor gets the old copy at once.':'All '+n+' visitors get the old copy at once.';
   }
   if(n===1)return 'Nobody else is waiting for this page.';
   for(let i=1;i<n;i++)crowd[i].m.color.set(C.gold);return 'The other '+(n-1)+' wait for that one result.';
  },
  a=>{
   if(!r.down){paper.m.color.set(C.white);if(a)g.hop(paper);load.set('Database');if(c.def!=='stale')crowd.forEach((b,i)=>{place(g,b,...home(i),a);b.m.color.set(C.green)})}
   else crowd.forEach(b=>b.m.color.set(C.red));
   return r.down?'No new copy arrives, so nobody gets the page.':'The new copy is saved.';
  },
  ()=>{
   if(r.down)return n+' queries overloaded the database.';
   if(r.outdated)return (n===1?'The visitor saw':'All '+n+' visitors saw')+' an old price. The database ran one query.';
   if(c.task==='break'){
    if(c.show.includes('page'))return 'The database ran one query and handled the load.';
    return c.old==='no'?'The visitor got a current price.':'The visitor got news.';
   }
   if(r.waited)return 'One query served everyone. '+r.waited+' visitors had to wait for it.';
   return c.def==='stale'?'The old copy went out at once. One query rebuilt it.':'One query served the visitor.';
  }
 ],1150);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 fix:(s,c)=>{
  const r=expire(c);
  if(r.down)return 'All '+r.n+' visitors started the same slow query. The database can run only '+ROOM+' at once, so it was overloaded.';
  return !r.outdated&&r.waited?'The database was safe, but '+r.waited+' visitors had to wait although old news is fine and could be handed out at once.':'';
 },
 break:(s,c)=>{
  const k={...c,...s.preset},r=expire(k);
  if(s.show.includes('page'))return r.n===1?'Only one visitor came, so only one query ran. The database can take '+ROOM+' at once.'
   :'Eight visitors came, but only one request ran the query. The database can take '+ROOM+' at once, so it coped.';
  if(k.old==='ok')return 'This was a news page, where old content is fine, so no visitor could be shown an old price.';
  return 'The visitor waited while a new copy was built, so the price shown was the current one.';
 },
};
