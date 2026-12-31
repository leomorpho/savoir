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
import {database,clock,padlock,cross,page} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('def','On expiry',{none:'All rebuild',one:'Wait for one',stale:'Serve old'}),
 choices('old','Page',{ok:'News',no:'Price'}),
 choices('page','Visitors',{popular:'8',quiet:'1'})
],s);

// From front to back: the visitors, the shelf with the copy, the database with room for three.
export function timeline(g,c){
 c={...c,...c.preset};   // a saved setup can still have fields the round has fixed since
 const r=expire(c),{n}=r,one=n===1,SHELF=1.1,DB=-3.2;
 g.label('Database',-4.35,0,-5.6);
 g.label('Cache',-4.35,0,SHELF);
 g.label(c.old==='ok'?'News page':'Price page',4.25,0,SHELF);
 const db=database(g,0,-5.6,C.sky,{r:1.4,step:.36});
 const spots=[-1,0,1].map(k=>g.slab(k*2.2,DB,1.8,1.5,C.pale,.16));
 g.slab(0,SHELF,4.6,1.5,C.pale,.4);
 const watch=clock(g,1.5,SHELF,{r:.55});watch.position.y=.42;
 const sheet=(x,y,z,col,size=1)=>page(g,x,y,z,col,{w:1.25*size,h:1.4*size,ink:C.dark});
 const copy=sheet(-.3,1.12,SHELF,C.green);
 const home=i=>one?[0,5.4]:[-3.6+i%4*2.4,i<4?4.2:6.9];
 const people=Array.from({length:n},(_,i)=>g.person(...home(i),C.blue));
 const go=(i,x,y,z,a)=>place(g,people[i],x,y,z,a);
 // everybody gets a sheet from the shelf, where they stand
 const handOut=(col,a)=>people.map((p,i)=>{
  const [x,z]=home(i),s=sheet(-.3,1.12,SHELF,col,.62);
  place(g,s,x+.62,.8,z+.45,a);
  return s;
 });
 const crowd=[[-3.3,-1.5],[-1.1,-1.5],[1.1,-1.5],[3.3,-1.5],[4.3,-3.2]];   // no room for these at the database
 const who=one?'The visitor':'All 8 visitors',stale=c.def==='stale',rush=c.def==='none';
 let runner,lock;
 const come=one?'One visitor comes as the copy expires.':'Eight visitors come as the copy expires.';
 const first=(c.old==='ok'?'Old news is fine.':'The price must be current.')+' '+come;
 const ok=c.task?tasks[c.task].solved(c,c):!broken(c);
 return steps(r,ok,first,[
  a=>{
   if(a)watch.turn(700);
   if(stale){copy.m.color.set(C.gold);if(a)g.shake(copy);return 'Time is up. The copy is old now, but it stays on the shelf.'}
   g.remove(copy);
   return 'Time is up. The old copy is thrown away and the shelf is empty.';
  },
  a=>{
   if(stale){
    handOut(C.gold,a);
    runner=g.ball(-.3,.9,SHELF,C.blue,.38);place(g,runner,0,.55,DB,a);spots[1].m.color.set(C.sky);
    return who+(one?' gets':' get')+' the old copy at once. The cache sends one query for a new one.';
   }
   if(rush)people.forEach((p,i)=>i<ROOM?go(i,one?0:(i-1)*2.2,.16,DB,a):go(i,crowd[i-ROOM][0],0,crowd[i-ROOM][1],a));
   else{
    go(0,0,.16,DB,a);
    lock=padlock(g,-.3,.4,SHELF,C.gold);if(a)g.hop(lock);
   }
   spots.forEach((s,i)=>{if(rush&&!one||i===1)s.m.color.set(C.sky)});
   return one?'The visitor finds no copy, so the database gets one query.'
    :rush?'Nobody finds a copy, so all 8 run to the database with the same query.'
    :'The first visitor locks the shelf and goes to the database. The other 7 wait.';
  },
  a=>{
   if(r.down){
    [db,...spots].forEach(o=>o.m.color.set(C.red));
    people.slice(ROOM).forEach((p,i)=>{p.m.color.set(C.gold);if(a)g.shake(p)});
    cross(g,0,1.35,-5.4,1.8,C.white);
    if(a)g.shake(db);
    return 'The database has room for '+ROOM+' queries. Eight at once are too many, and it stops.';
   }
   if(a)watch.turn(900,2);
   if(!stale)people.slice(1).forEach(p=>p.m.color.set(C.gold));
   db.m.color.set(C.blue);
   return 'The database has room for '+ROOM+' and runs one slow query. '+(stale?'Nobody waits for it.':one?'The visitor waits.':'Seven visitors wait.');
  },
  a=>{
   if(r.down){
    people.forEach(p=>p.m.color.set(C.red));
    return 'The shelf stays empty and nobody gets the page. 8 equal queries stopped the database.';
   }
   db.m.color.set(C.sky);spots[1].m.color.set(C.pale);
   if(stale)g.remove(runner);
   else{const [x,z]=home(0);if(lock)g.remove(lock);go(0,x,0,z,a)}
   const fresh=sheet(0,1.1,DB,C.green);place(g,fresh,-.3,1.12,SHELF,a);
   if(!stale)handOut(C.green,a);
   people.forEach(p=>p.m.color.set(r.outdated?C.red:C.green));
   if(r.outdated)return 'The new price is on the shelf, but '+(one?'the visitor':'all 8 visitors')+' already got the old one.';
   if(stale)return who+' got old news without waiting. One query put a new copy on the shelf.';
   return one?'One query made a new copy. The visitor waited for it and got a current page.'
    :'One query made a copy for everyone, but 7 visitors had to wait for it.';
  },
 ],1500);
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
