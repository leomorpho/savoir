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
import {steps,choices,editable,place} from '../../../../cards/steps.js';
import {database,page} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('def','On expiry',{none:'All rebuild',one:'One rebuilds, others wait',stale:'One rebuilds, others get old copy'}),
 choices('old','Page',{ok:'News',no:'Price'}),
 choices('page','Visitors',{popular:'8',quiet:'1'})
],s.fixed,o);
export function timeline(g,c){
 const r=expire(c),n=r.n,PX=-1.2,Z=-2.6,DX=3.7,home=i=>[n===1?PX:-3.3+(i%4)*1.4,.35,2.3+Math.floor(i/4)*1.15];
 g.link([PX,Z],[DX,Z],C.steel);g.slab(PX,Z,2.6,1.2,C.mist);const db=database(g,DX,Z,C.sky);
 const paper=page(g,PX,1.05,Z,C.white,{w:1.5,h:1.6});
 g.label(c.old==='ok'?'News: old is fine':'Price: must be current',PX,0,-5.6);const load=g.label('Database',DX,0,Z+1.7);g.label(n===1?'Visitor':'Visitors',PX,0,4.8);
 const crowd=Array.from({length:n},(_,i)=>g.ball(...home(i),C.blue,.36)),ask=(i,a)=>place(g,crowd[i],DX-1.2+(i%4)*.78,.35+Math.floor(i/4)*.7,Z+2.9,a);
 return steps(r,!r.down&&!r.outdated,'A saved copy of a page runs out. What will the visitors ask of the database?',[
  a=>{paper.m.color.set(C.off);if(a)g.shake(paper);return 'The copy expires. A new one takes a slow query.'},
  a=>{
   const k=c.def==='none'?n:1;for(let i=0;i<k;i++)ask(i,a);
   load.set('Database<i>'+k+(k>1?' queries':' query')+'</i>',k>ROOM?'bad':'');
   return k>1?'All '+n+' visitors find no copy. Each one starts the same query.':'One request starts the query.';
  },
  a=>{
   if(r.down){db.m.color.set(C.red);if(a)g.shake(db);return 'The database can run '+ROOM+' of these at once. It gives in.'}
   if(n===1)return 'Nobody else is waiting for this page.';
   if(c.def==='stale'){for(let i=1;i<n;i++)crowd[i].m.color.set(r.outdated?C.red:C.green);return 'The other '+(n-1)+' get the old copy at once.'}
   for(let i=1;i<n;i++)crowd[i].m.color.set(C.gold);return 'The other '+(n-1)+' wait for that one result.';
  },
  a=>{
   if(!r.down){paper.m.color.set(C.white);if(a)g.hop(paper);load.set('Database');crowd.forEach((b,i)=>{place(g,b,...home(i),a);if(!(c.def==='stale'&&i&&r.outdated))b.m.color.set(C.green)})}
   else crowd.forEach(b=>b.m.color.set(C.red));
   return r.down?'No new copy arrives, so nobody gets the page.':'The new copy is saved.';
  },
  ()=>r.down?'One expired page brought the database down.':r.outdated&&n>1?'One query was enough, but '+(n-1)+' visitors saw an old price.':r.outdated?'This page must be current, and the rule allows an old price.':r.waited?'One query served everyone. '+r.waited+' visitors had to wait for it.':'One query, and nobody waited for someone else.'
 ],1150);
}
