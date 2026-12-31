// A balancer shares requests among backends, one of them just added. Equal numbers are not equal load.
// mode: 'conn' each client's open connection stays on one old backend | 'turn' each request to the next | 'free' each to the least loaded.
// costs: 'mixed' some requests are three times the work | 'equal'. backends: 3 or 4, the last ones newly added.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {brick} from '../../../../cards/parts.js';
export const ROOM=4,COSTS={mixed:[3,1,1,3,1,1],equal:[2,2,2,2,2,2]};
export function sim({mode,costs,backends}){
 const load=Array(backends).fill(0),count=Array(backends).fill(0);
 const sent=COSTS[costs].map((cost,i)=>{
  const to=mode==='conn'?i%2:mode==='turn'?i%backends:load.indexOf(Math.min(...load));
  const at=load[to];load[to]+=cost;count[to]++;
  return {cost,to,at,client:i%2};
 });
 return {sent,load,count,over:load.filter(v=>v>ROOM).length,idle:count.filter(n=>!n).length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>{
 const k={...c,...s.preset};
 if(c.task==='fix')Object.assign(k,{mode:c.fix==='add'||c.fix==='close'?'conn':c.fix,backends:c.fix==='add'?4:3});
 return k;
};
export const tasks={
 fix:{
  make(r){const costs=pick(r,['mixed','equal']),preset={costs};
   return {...preset,preset,task:'fix',fix:'add',mode:'conn',backends:3,show:['fix']}},
  q:s=>'A third backend was added, but the two old ones are late. '+(s.costs==='mixed'?'Some requests are three times the work of others.':'All requests are the same work.')+' Choose the Change that gets all of them done in time.',
  solved:(s,c)=>sim(at(s,c)).over===0,
  answer:s=>({fix:s.preset.costs==='mixed'?'free':'turn'}),
  why:s=>s.preset.costs==='mixed'?'Sending each request to the least loaded backend counts the work, not the requests.'
   :'Choosing a backend for each request puts the new one to work, and equal requests spread evenly in turns.',
  real:'A balancer can only spread what it can see and move: connections, requests or measured load.'},
 break:{
  make(r){const want=pick(r,['count','idle']),preset=want==='count'?{want,mode:'turn'}:{want,costs:'equal'};
   return {backends:3,mode:'free',costs:'equal',...preset,preset,task:'break',show:want==='count'?['costs']:['mode']}},
  q:s=>s.want==='count'?'The balancer takes turns, so each backend gets two requests. Choose requests that still overload one.'
   :'A third backend was just added. Choose how to balance so that it gets nothing to do.',
  solved:(s,c)=>{const r=sim(at(s,c));return s.preset.want==='count'?r.over>0:r.idle>0},
  answer:s=>s.want==='count'?{costs:'mixed'}:{mode:'conn'},
  why:s=>s.want==='count'?'One backend gets both big requests, so equal counts are far from equal load.'
   :'The clients opened their connections before the third backend existed, so it gets no request.',
  real:'Requests per server can look perfectly even while one server drowns in expensive ones.'},
};
export const figures={share:{mode:'conn',costs:'mixed',backends:3,show:['mode']}};
export const button='Send six requests';
export const settings=s=>shown([
 choices('mode','Balance',{conn:'By connection',turn:'In turns',free:'Least loaded'}),
 choices('costs','Requests',{equal:'All alike',mixed:'Some big'}),
 // the round offers the three changes that are worth comparing
 choices('fix','Change',s.costs==='mixed'?{add:'Add a fourth server',turn:'Take turns',free:'Least loaded'}:{add:'Add a fourth server',close:'Close idle ones',turn:'Take turns'}),
],s);

// From back to front: the backends, each one's queue of work, the balancer, the two clients.
export function timeline(g,c){
 c=c.task?at(c,c):c;
 const r=sim(c),n=c.backends,conn=c.mode==='conn';
 const x=i=>(i-(n-1)/2)*(n>3?2.15:2.8),Z=j=>-3.25+j*1.02,BAL=4.3,client=i=>i?2.4:-2.4;
 const racks=Array.from({length:n},(_,i)=>{
  const k=g.rack(x(i),-5.2,i>1?C.cyan:C.blue,{w:n>3?1.5:1.8,n:1});
  for(let j=0;j<ROOM;j++)g.slab(x(i),Z(j),1.35,.88,C.mist,.08);
  g.label(i>1?'New':'AB'[i],x(i),0,-8.5,'id');
  return k;
 });
 const wire=(a,b,col=C.grey)=>g.link(a,b,col,.16);
 [0,1].forEach(i=>wire([client(i),6.3],[0,BAL],i?C.lilac:C.wood));
 // by connection, a client's line runs straight on to the backend it was opened with
 if(conn)[0,1].forEach(i=>wire([0,BAL],[x(i),Z(ROOM-1)+.6],i?C.lilac:C.wood));
 else for(let i=0;i<n;i++)wire([0,BAL],[x(i),Z(ROOM-1)+.6]);
 g.person(0,BAL-.1,C.gold);
 [0,1].forEach(i=>g.person(client(i),6.5,i?C.purple:C.brown));
 const note=g.label('',-3,0,3.4);
 // a request: as long as the work it takes
 const make=(q,i)=>{
  const col=q.client?C.purple:C.brown;
  const p=brick(g,client(q.client),.6,5.2,1.05,.34,q.cost*1.02-.24,col);
  p.visible=false;return p;
 };
 const parcels=r.sent.map(make);
 const send=(from,to,a)=>r.sent.slice(from,to).forEach((q,k)=>{
  const p=parcels[from+k];p.visible=true;
  place(g,p,x(q.to),.36,Z(q.at)+(q.cost-1)*.51,a);
 });
 const intro={conn:'Two clients connected before the third backend was added.',turn:'Requests go to the backends in turn.',free:'Each request goes to the least loaded backend.'}[c.mode];
 const ok=c.task?tasks[c.task].solved(c,c):!r.over;
 return steps(r,ok,intro,[
  a=>{send(0,3,a);return conn?'Requests follow the open connections to A and B.':'The new backend gets work too.'},
  a=>{send(3,6,a);return conn?'Nothing moves to the new backend.':c.costs==='mixed'?(c.mode==='turn'?'The turns ignore how big a request is.':'A big request goes where little is waiting.'):'Three more equal requests arrive.'},
  a=>{
   r.sent.forEach((q,i)=>{if(q.at+q.cost>ROOM){parcels[i].m.color.set(C.red);if(a)g.shake(parcels[i])}});
   r.load.forEach((v,i)=>{if(v>ROOM)racks[i].down();else if(!r.count[i])racks[i].lamp('off')});
   if(r.over){note.set('Too much','bad');return 'Work past the fourth tile is late.'}
   return 'Every queue fits within its four tiles.';
  },
  ()=>{
   const counts=r.count.join(', ');
   if(!r.over)return 'No backend is late. Requests each: '+counts+'.';
   if(r.idle&&conn)return 'Two backends are late and the new one does nothing.';
   return new Set(r.count).size===1?r.count[0]+' requests each, but not equal load.':'One backend got too much work.';
  },
 ],1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.fix==='add')return 'The open connections stay on the two old backends, however many servers you add.';
  if(c.fix==='close')return 'Closing idle connections leaves the two busy ones where they are, so A and B are still late.';
  return 'Taking turns ignores how big a request is, so both big ones landed on one backend.';
 },
 break:(s,c)=>s.preset.want==='idle'?'Here a backend is chosen for every request, so the new one got work. Something must tie requests to the old ones.'
  :'With requests all alike, two each is also equal load. Equal counts hide trouble only when requests differ.',
};
