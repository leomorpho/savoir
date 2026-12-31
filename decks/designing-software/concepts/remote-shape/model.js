// A screen asks its server once for n orders, each with its customer. def: how the server fetches the customers.
// 'each': one query after another | 'all': one per order at the same time | 'batch': one query for all of them.
// screen: how many orders the screen shows.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,clock,page} from '../../../../cards/parts.js';
export const ROOM=3;   // queries the database can work on at once
export function fetch({def,screen,n=6}){
 const count=screen==='one'?1:n,queries=def==='batch'?1:count;
 const atOnce=def==='all'?count:1;
 return {count,queries,atOnce,crowded:atOnce>ROOM,waits:def==='each'?count:1};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',n:pick(r,[6,8]),def:pick(r,['each','all']),show:['def']}),
  q:s=>'A screen shows '+s.n+' orders with their customers, using one request. Choose how the server fetches the customers so that:',
  goals:[
   {t:'the database gets as few queries as possible',ok:c=>fetch(c).queries===1},
   {t:'the database is never asked more than it can take at once',ok:c=>!fetch(c).crowded}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'batch'}),
  why:()=>'One query with all the customer numbers replaces one query per order. Running the single queries at the same time saves waiting but none of the work.',
  real:'Count the calls a request causes further down, not only the requests that arrive.'},
 break:{
  make:r=>({task:'break',n:pick(r,[6,8]),def:'batch',screen:'one',show:['def','screen']}),
  q:s=>'The client may send only one request. Make that request cause '+s.n+' database queries.',
  solved:(s,c)=>fetch(c).queries===c.n,
  answer:()=>({def:'each',screen:'many'}),
  why:()=>'With a query per order, the work grows with the size of the list, while the client still sends one request. With one order, or one batched query, it stays at one.',
  real:'A list that was fast with test data gets slow with real data, though the request count never changed.'},
};
export const figures={list:{def:'each',n:6,show:['def']}};
export const button='Send one request';
export const settings=s=>shown([
 choices('def','Server fetches',{each:'One by one',all:'All at once',batch:'In one batch'}),
 choices('screen','Screen shows',{one:'1 order',many:s.n+' orders'})
],s);

// Front: the client with one letter. Middle: the server. Back: the database, and every query that reaches it lands in front of it.
export function timeline(g,c){
 const r=fetch(c);
 g.person(0,5.2,C.purple);g.label('Client',-1.8,0,5.2);
 g.rack(0,1.6,C.blue,{w:2,n:1});g.label('Server',-2.7,0,1.6);
 database(g,0,-5,C.sky,{r:1.3,step:.34});g.label('Database',-3.2,0,-5);
 const watch=clock(g,3.3,1.6,{r:.75});
 const letter=page(g,1,.7,5.2,C.white,{w:1,h:.8,lines:2,ink:C.dark});
 const count=g.label('Queries: 0',3,0,-5);
 // every query is a letter, like the one the client sent
 const at=i=>r.count===1?[0,-2.1]:[-2.55+i%4*1.7,-2.3+Math.floor(i/4)*1.5];
 const query=(w=1)=>page(g,0,.9,1.6,C.blue,{w,h:.75,lines:2,ink:C.white});
 const ok=c.task?tasks[c.task].solved(c,c):r.queries===1;
 return steps(r,ok,'One request asks for '+(r.count===1?'one order':r.count+' orders with their customers')+'. Watch what reaches the database.',[
  a=>{place(g,letter,.6,1.9,1.6,a);return 'The client sends a single request. The server now needs '+(r.count===1?'one customer.':r.count+' customers.')},
  a=>{
   if(c.def==='batch'){
    const big=query(2.6);place(g,big,0,.5,-2.1,a);
    count.set('Queries: 1');if(a)watch.turn(600);
    return 'It sends one query that carries '+(r.count===1?'the number.':'all '+r.count+' numbers together.');
   }
   const sent=Array.from({length:r.count},()=>query());
   const land=(q,i,t)=>{const [x,z]=at(i);q.position.set(x*t,.9-.4*t,1.6+(z-1.6)*t)};
   // one by one they arrive in turn, all at once they arrive together
   sent.forEach((q,i)=>land(q,i,a?0:1));
   if(a)g.tween(c.def==='each'?1300:450,t=>sent.forEach((q,i)=>land(q,i,c.def==='each'?Math.min(1,Math.max(0,t*r.count-i)):t)));
   count.set('Queries: '+r.count);
   if(a)watch.turn(c.def==='each'?1300:450,c.def==='each'?r.count:1);
   if(r.crowded){sent.slice(ROOM).forEach(q=>q.m.color.set(C.gold));return 'It sends '+r.count+' queries at once. The database works on '+ROOM+'; the rest must wait.'}
   return r.count===1?'One order needs one query.':'It asks for one customer, waits, then asks for the next: '+r.count+' queries in a row.';
  },
  a=>{
   place(g,letter,1,.7,5.2,a);
   if(a)watch.turn(400);
   if(c.def==='batch'||r.count===1)return 'One query, one answer, and the screen gets its list.';
   if(c.def==='all')return 'The wait was shorter, but the database still did '+r.count+' queries and had a crowd at its door.';
   return 'The screen waited for '+r.count+' trips. One client request became '+r.count+' queries.';
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>{const r=fetch(c);
  if(r.queries===1)return '';
  return c.def==='all'?'Sending them together hid the waiting, but the database still got one query per order, more at once than it can work on.'
   :'The server asked once per order. The client saw one request, and the database got one query for every line of the list.';
 },
 break:(s,c)=>{const r=fetch(c);
  if(r.queries===c.n)return '';
  return c.screen==='one'?'With only one order on the screen there is only one customer to fetch, whatever way the server fetches.'
   :'The server collected the customer numbers and asked once, so the list did not multiply the queries.';
 },
};
