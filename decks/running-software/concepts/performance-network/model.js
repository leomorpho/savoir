// Clients cross a link and wait in the accept queue until the program picks them up. A full queue turns the next one away.
// traffic: 'few' clients, a 'rush' of seven at once, a 'steady' stream of three per turn, or one big 'download'. add: a wider 'link', faster 'accept' or a longer 'queue'.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick} from '../../../../cards/parts.js';
export function sim({traffic,add='none'}){
 const cap=add==='queue'?7:3,rate=add==='accept'?3:1;
 let away=0,q=0;
 if(traffic==='rush')away=Math.max(0,7-cap);
 if(traffic==='steady')for(let t=0;t<4;t++){const fit=Math.min(3,cap-q);away+=3-fit;q=Math.max(0,q+fit-rate)}
 return {cap,rate,away,full:traffic==='download'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const traffic=pick(r,['rush','steady']);return {task:'fix',traffic,add:pick(r,['link',traffic==='rush'?'accept':'queue']),show:['add']}},
  q:s=>(s.traffic==='rush'?'Seven clients connect at the same instant, then nobody for a long while.':'Three clients connect every turn, on and on, but the program accepts only one a turn.')+' The queue holds three. Choose what to Add so that nobody is turned away.',
  solved:(s,c)=>sim(c).away===0,
  answer:s=>({add:s.traffic==='rush'?'queue':'accept'}),
  why:s=>s.traffic==='rush'?'A <kbd>Longer queue</kbd> holds a short burst until the program gets to it. Picking up faster cannot help clients that all arrive first.'
   :'Only <kbd>Faster accept</kbd> keeps up with a steady stream. Any queue fills up when more come in than go out.',
  real:'Watch the queue length and the rejected connections, not only the bytes per second.'},
 break:{
  make(r){const want=pick(r,['refuse','fill']);return {task:'break',want,traffic:'few',add:'none',show:['traffic']}},
  q:s=>s.want==='refuse'?'A link has plenty of bandwidth and the queue holds three. Choose Traffic that gets clients turned away.'
   :'A link feeds a queue that holds three. Choose Traffic that fills the link while nobody is turned away.',
  solved:(s,c)=>{const r=sim(c);return s.want==='refuse'?r.away>0:r.full&&!r.away},
  answer:s=>({traffic:s.want==='refuse'?'rush':'download'}),
  why:s=>s.want==='refuse'?'<kbd>Many at once</kbd> overflows the queue while the link stays nearly empty. Small connections cost queue places, not bandwidth.'
   :'A <kbd>Big download</kbd> is one connection with many bytes. It fills the link and takes one queue place at most.',
  real:'Connections per second and bytes per second run out separately. Measure both.'},
};
export const figures={rush:{traffic:'rush',add:'link',show:['add']}};
export const button='Let them connect';
export const settings=s=>shown([
 choices('add','Add',{link:'Wider link',accept:'Faster accept',queue:'Longer queue'}),
 choices('traffic','Traffic',{few:'Two clients',download:'Big download',rush:'Many at once'})
],s);
// From back to front: the program, the accept queue, the link.
export function timeline(g,c){
 const r=sim(c),seat=k=>-3.3+k*1.1,QZ=-1.2;
 g.label('Program',-2.2,0,-5);g.label('Queue',-3.3,0,.5);g.label('Link',-3.2,0,3.4);
 const worker=g.person(0,-4.6,C.purple);
 const road=g.slab(0,3.4,2.4,4.6,C.mist,.1);
 const seats=[];
 const seatUp=(k,a)=>{const s=g.slab(seat(k),QZ,.95,1.3,C.pale,.2);seats.push(s);if(a)g.hop(s)};
 for(let k=0;k<3;k++)seatUp(k);
 const q=[];let done=0,away=0,left=false;
 const arrive=(n,a)=>{for(let i=0;i<n;i++){
  const p=g.person(0,6.6,C.cyan);
  if(q.length<r.cap){place(g,p,seat(q.length),.2,QZ,a);q.push(p)}
  else{p.m.color.set(C.red);place(g,p,2.7+away%3*.75,0,2.8+Math.floor(away/3)*1.7,a);away++;if(!left){left=true;g.label('Turned away',3.2,0,6.6)}}
 }};
 const accept=(n,a)=>{for(let i=0;i<n&&q.length;i++){
  g.remove(q.shift());
  const b=g.ball(1.2+done%6*.55,.3,-4.9+Math.floor(done/6)*.8,C.green,.25);done++;if(a)g.hop(b);
 }q.forEach((p,k)=>place(g,p,seat(k),.2,QZ,a))};
 const parcel=(i,a)=>{const x=-.6+i%2*1.2,z=1.6+Math.floor(i/2)*.65,b=brick(g,x,.3,z,.8,.35,.45,C.gold);if(a)g.hop(b)};
 const ok=c.task?tasks[c.task].solved(c,c):r.away===0;
 const events=[a=>{
  if(c.add==='link'){road.scale.x=1.6;if(a)g.hop(road);return 'The link gets much wider. Now watch the queue.'}
  if(c.add==='accept'){worker.m.color.set(C.blue);if(a)g.hop(worker);return 'The program now accepts three clients a turn instead of one.'}
  if(c.add==='queue'){for(let k=3;k<r.cap;k++)seatUp(k,a);return 'The queue gets room for seven instead of three.'}
  return 'The queue holds three. The program accepts one client a turn.';
 }];
 if(c.traffic==='download')events.push(a=>{arrive(1,a);accept(1,a);for(let i=0;i<14;i++)parcel(i,a);road.m.color.set(C.gold);return 'One client downloads a big file. Its data fills the link.'});
 else if(c.traffic==='steady'){
  const turn=a=>{accept(r.rate,a);return q.length};
  events.push(a=>{arrive(3,a);turn(a);return 'Three arrive. The program accepts what it can.'});
  events.push(a=>{arrive(3,a);turn(a);return 'Three more arrive every turn.'});
  events.push(a=>{for(let t=0;t<2;t++){arrive(3,a);turn(a)}return away?'The queue has filled up and newcomers are turned away.':'The program keeps up, and the queue never fills.'});
 }else{
  const n=c.traffic==='rush'?7:2;
  events.push(a=>{arrive(n,a);parcel(0,a);return away?'Seven arrive together. The queue fills, and '+away+' are turned away.':n===2?'Two clients arrive and take a place in the queue.':'Seven arrive together, and every one finds a place.'});
  events.push(a=>{accept(q.length,a);return 'The program accepts the clients that found a place.'});
 }
 events.push(()=>{
  if(c.traffic==='download')return 'The link is full, yet nobody is turned away. One connection needs one place.';
  if(r.away)return 'Clients were turned away while the link was nearly empty.';
  return 'Every client got in. The link was never the limit.';
 });
 return steps(r,ok,c.task==='break'?'Watch the queue and the link.':c.traffic==='steady'?'Clients keep coming, three a turn. Watch the queue.':'Seven clients connect at once. Watch the queue.',events,1300);
}
export const miss={
 fix:(s,c)=>sim(c).away===0?'':c.add==='link'?'The link was nearly empty already. The clients were turned away at the queue, which a wider link leaves as it was.'
  :c.traffic==='rush'?'All seven arrived before the program could take any, so the queue of three was full at once.'
  :'A longer queue only stored the backlog for a while. Clients still came faster than they were accepted, so it filled.',
 break:(s,c)=>s.want==='refuse'?(c.traffic==='few'?'Two clients fit in a queue of three, so none of them was turned away.':c.traffic==='download'?'One download filled the link but used a single connection, so the queue stayed almost empty.':'')
  :c.traffic==='few'?'Two small requests leave the link nearly empty, so it was not filled.':c.traffic==='rush'?'Many small connections filled the queue and not the link, and some clients were turned away.':'',
};
