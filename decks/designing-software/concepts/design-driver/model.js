// Two buyers or readers, one near the database and one far away. place: 'one' database, or 'two' copies that update each other later.
// need: 'seat' (the last seat must never be sold twice) or 'likes' (the far reader must get the count fast; an old count is fine).
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place as put} from '../../../../cards/steps.js';
import {database,clock,page,cross} from '../../../../cards/parts.js';
export function serve(c){
 const {place,need}={...c,...c.preset};
 const slow=place==='one',twice=place==='two'&&need==='seat';
 return {slow,twice,ok:need==='seat'?!twice:!slow};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const need=pick(r,['seat','likes']),preset={need};return {task:'fix',need,preset,place:need==='seat'?'two':'one',show:['place']}},
  q:s=>s.need==='seat'?'Two buyers want the last seat. It must never be sold twice. A slow answer is acceptable. Where should the data live?'
   :'A like count is read around the world. It may be a little old, but far readers must get it fast. Where should the data live?',
  solved:(s,c)=>serve({...c,...s.preset}).ok,
  answer:s=>({place:s.need==='seat'?'one':'two'}),
  why:s=>s.need==='seat'?'One database sees both requests and sells once. Copies that update later cannot know what the other just sold.':'An old count is fine, so a copy near each reader answers fast. One database makes the far reader wait.',
  real:'Ask of each feature what must be exactly right now and what may lag. One application can answer differently for each.'},
 break:{
  make(r){const need=pick(r,['seat','likes']),preset={need};return {task:'break',need,preset,place:need==='seat'?'one':'two',show:['place']}},
  q:s=>s.need==='seat'?'Make the last seat be sold twice.':'Make the far reader wait a long time for the like count.',
  solved:(s,c)=>{const r=serve({...c,...s.preset});return s.need==='seat'?r.twice:r.slow},
  answer:s=>({place:s.need==='seat'?'two':'one'}),
  why:s=>s.need==='seat'?'Each copy sells its own view of the seat before it hears about the other sale.':'With one database, every far request crosses the whole distance and back.',
  real:'Each gain in a design costs something. Name the cost before you choose.'},
};
export const figures={seat:{need:'seat',place:'two',show:['place']}};
export const button='Send the requests';
export const settings=s=>shown([choices('place','Data lives in',{one:'One place',two:'Two copies'})],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=serve(c),seat=c.need==='seat',two=c.place==='two';
 const NX=-3,FX=3,PZ=4.2,DZ=-2.6;
 const who=seat?'buyer':'reader';
 const near=g.person(NX,PZ,C.purple),far=g.person(FX,PZ,C.cyan);
 g.label('Near '+who,NX,0,5.9);g.label('Far '+who,FX,0,5.9);
 const dbs=two?[NX,FX]:[NX];
 const made=dbs.map(x=>database(g,x,DZ,C.sky,{r:1.1,step:.34}));
 g.label(two?'Copy':'Database',NX,0,-5.6);
 if(two)g.label('Copy',FX,0,-5.6);
 [NX,FX].forEach((x,i)=>g.link([x,PZ-1.1],[two?x:NX,DZ+1.5],C.pale,.3));
 const watch=clock(g,0,PZ-1.2,{r:.7});
 const dbx=i=>two?dbs[i]:NX,xs=[NX,FX];
 const go=(a)=>xs.map((x,i)=>{const b=g.ball(x,1,PZ-1,i?C.cyan:C.purple,.35);put(g,b,dbx(i)+(two?0:i?.45:-.45),1,DZ+1.6,a);return b});
 let balls;
 const answers=a=>xs.map((x,i)=>{
  const p=page(g,dbx(i),1,DZ+1.5,seat?(r.twice?C.red:i&&!two?C.grey:C.gold):C.gold,{w:.8,h:1,ink:C.dark});
  if(seat&&!two&&i){p.m.color.set(C.grey)}
  put(g,p,x+(i?-1.1:1.1),.6,PZ+.2,a);return p});
 const task=tasks[c.task],ok=task?task.solved(c,c):r.ok;
 return steps(r,ok,seat?'One seat is left. Both buyers ask for it at the same time.':'Both readers ask for the like count at the same time.',[
  a=>{balls=go(a);return two?'Each request goes to the copy close by.':'Both requests go to the one database, which is close to only one of them.'},
  a=>{if(a)watch.turn(two?400:1600,two?1:3);
   balls.forEach(b=>g.remove(b));answers(a);
   if(!seat)return two?'Both answers come back quickly, from the nearby copies.':'The near reader gets the answer fast. The far reader waits for the long trip.';
   return two?'Each copy still sees one free seat, so each sells it.':'The database sells the seat to one buyer and says no to the other.';
  },
  a=>{
   if(r.twice){const x=cross(g,0,1.5,1.5,1.5);if(a)g.shake(x);return 'Two buyers hold the same seat. The copies heard about each other too late.'}
   if(seat)return 'One ticket, one buyer. The far buyer waited for the long trip, which was acceptable here.';
   return two?'Fast for everyone. A copy may be a moment behind, and for likes that is fine.':'The count is exact, but the far reader waited, although an old count would do.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{const r=serve({...c,...s.preset});if(r.ok)return '';return s.need==='seat'?'Two copies that update later each sold the seat, because neither knew of the other sale yet.':'One database makes the far reader wait, and the exactness it buys is not needed for a like count.'},
 break:(s,c)=>{const r=serve({...c,...s.preset});if(s.need==='seat'?r.twice:r.slow)return '';return s.need==='seat'?'With one database, both requests meet in one place, so the seat is sold only once.':'With a copy next to the far reader, the request does not have to travel far.'},
};
