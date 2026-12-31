// Three networks. A's courier has to get to C: what each kind of connection lets through, and what it brings with it.
// link: 'chain' (A-B and B-C peered) | 'direct' (A-C peered too) | 'hub' | 'endpoint' (one door to one service of C).
// fail: 'none' | 'hub' | 'b'. overlap: A and C use the same addresses.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {brick,database,cross,padlock} from '../../../../cards/parts.js';
export function sim({link,fail='none',overlap=false}){
 const routed=link==='direct'||link==='hub';
 const stopped=link==='hub'&&fail==='hub'?'hub':link==='chain'?'chain':routed&&overlap?'overlap':'';
 const api=!stopped,data=api&&link!=='endpoint';
 return {api,data,stopped,shared:link==='hub'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// what each round needs, and the one link that gives it
const NEEDS={
 one:{data:false,overlap:true,best:'endpoint',q:'A and C use the same addresses. A needs C’s API, and must not be able to reach C’s database.'},
 all:{data:true,overlap:false,best:'direct',q:'A must reach C’s API and database. No shared box may stand in the way or charge per byte.'},
 many:{data:true,overlap:false,best:'hub',q:'A needs C’s API and database, and ten more networks will join. All routes must be managed in one place.'},
};
const at=(s,c)=>({...c,...s.preset});
export const tasks={
 fix:{
  make(r){const need=pick(r,['one','all','many']),preset={need,overlap:NEEDS[need].overlap,fail:'none'};
   return {...preset,preset,task:'fix',link:need==='many'?'chain':'hub',show:['link']}},
  q:s=>NEEDS[s.need].q+' Choose the Connection.',
  solved:(s,c)=>{const r=sim(at(s,c)),n=NEEDS[s.preset.need];
   return r.api&&r.data===n.data&&(s.preset.need!=='all'||!r.shared)&&(s.preset.need!=='many'||r.shared)},
  answer:s=>({link:NEEDS[s.need].best}),
  why:s=>s.need==='one'?'An endpoint offers one service without joining the networks, so equal addresses do not matter.'
   :s.need==='all'?'Peering A with C gives the whole network with nothing in between.'
   :'A hub holds the routes of many networks in one place. The price is a shared dependency.',
  real:'Ask what must be reached and what should fail together. Then pick the smallest connection that does it.'},
 break:{
  make(r){const want=pick(r,['shared','chain']),preset=want==='shared'?{want,link:'hub'}:{want,fail:'none'};
   return {link:'direct',fail:'none',...preset,preset,task:'break',show:want==='shared'?['fail']:['link']}},
  q:s=>s.want==='shared'?'All three networks connect through a hub. Cut A off from C by breaking one thing between them.'
   :'Nothing is broken. Choose a Connection that leaves A unable to reach C, although B is linked to both.',
  solved:(s,c)=>sim(at(s,c)).stopped===(s.preset.want==='shared'?'hub':'chain'),
  answer:s=>s.want==='shared'?{fail:'hub'}:{link:'chain'},
  why:s=>s.want==='shared'?'Everything that passes through a hub fails with it.'
   :'B has a link to each side but does not pass A’s traffic on to C.',
  real:'A shared hub is a shared failure. Plan for what each network does when it goes away.'},
};
export const figures={three:{link:'chain',fail:'none',overlap:false,show:['link']}};
export const button='Send a courier';
const LINKS={chain:'Peer A-B-C',direct:'Also peer A-C',hub:'Hub',endpoint:'Endpoint'};
export const settings=s=>shown([
 choices('link','Connection',Object.fromEntries(offered(s).map(k=>[k,LINKS[k]]))),
 choices('fail','Broken',{none:'Nothing',b:'Network B',hub:'The hub'}),
],s);
// three connections at a time, the ones that matter for this round
function offered(s){
 if(s.want==='chain'||s.need==='many')return ['chain','direct','hub'];
 return s.need?['direct','hub','endpoint']:['chain','hub','endpoint'];
}

// B stands at the back, A and C in front, and a hub, when there is one, in the middle.
export function timeline(g,c){
 c={fail:'none',...c,...c.preset};
 const r=sim(c),{link,fail}=c,hub=link==='hub';
 const A=[-2.75,3.9],B=[0,-4.7],Cn=[2.75,3.9];
 const land=([x,z],col)=>g.slab(x,z,3.1,3.8,col,.3);
 land(A,C.lilac);const bLand=land(B,fail==='b'?C.blush:C.pale);land(Cn,C.mint);
 g.label(c.overlap?'A · 10.0.x':'A',A[0],0,6.7,'id');
 g.label(c.overlap?'C · 10.0.x':'C',1.9,0,6.8,'id');
 g.label('B',-2.6,0,-4.7,'id');
 if(fail==='b')cross(g,0,1.6,-4.6,1.3);
 g.rack(2.25,2.9,C.blue,{w:1.25,n:1});database(g,3.35,4.9,C.purple,{r:.55,step:.3});
 const bridge=(a,b,col=C.wood,w=.75)=>g.link(a,b,col,w);
 let hubTop;
 if(hub){
  bridge([-2.3,2],[-.3,0]);bridge([2.3,2],[.3,0]);bridge([0,-2.8],[0,0]);
  hubTop=g.disc(0,.05,0,1.15,.35,fail==='hub'?C.red:C.sky);
  if(fail==='hub')cross(g,0,.9,0,1.5,C.white);
 }else if(link!=='endpoint'){
  bridge([-2.2,2],[-.8,-2.8]);bridge([.8,-2.8],[2.2,2]);
  if(link==='direct')bridge([-1.25,4.2],[1.25,4.2]);
 }else{
  bridge([-1.25,3.4],[1.65,3.0],C.cyan,.34);
  brick(g,-1.2,.75,3.4,.25,1.5,.95,C.cyan);
 }
 const courier=g.person(-2.9,4.3,C.gold);
 const sheet=brick(g,.42,.75,.35,.45,.55,.1,C.white);courier.add(sheet);
 const note=g.label('',0,0,1.6);
 const go=(x,z,a)=>place(g,courier,x,.3,z,a);
 courier.position.y=.3;
 const halt=(x,z,a,text,noteX,noteZ)=>{go(x,z,a);courier.m.color.set(C.red);note.at(noteX,0,noteZ);note.set(text,'bad')};
 const coins=(a,n)=>{const m=g.disc(.75+n*.1,.2+n*.18,.9,.4,.16,C.gold);if(a)g.hop(m)};
 const ok=c.task?tasks[c.task].solved(c,c):r.api;
 const intro={chain:'A peers with B, and B with C.',direct:'A also peers directly with C.',hub:'All three connect to one hub.',endpoint:'C offers one service inside A.'}[link];
 return steps(r,ok,intro+' Watch A’s courier.',[
  a=>{
   if(link==='chain'){go(B[0]-1,B[1]+1.2,a);return 'The courier crosses into B.'}
   if(hub){
    if(r.stopped==='hub'){halt(-1,1,a,'Hub down',2.7,-.2);return 'Every path from A goes through the broken hub.'}
    go(0,0,a);courier.position.y=a?courier.position.y:.45;coins(a,0);
    return 'The hub passes it on, and charges for that.';
   }
   if(link==='direct'){go(0,4.2,a);return 'The courier takes the direct link.'}
   go(-.2,3.3,a);return 'The courier enters the endpoint.';
  },
  a=>{
   if(link==='chain'){halt(B[0]+.9,B[1]+1.3,a,'No forwarding',3.2,-4.2);return 'B does not pass A’s courier on to C.'}
   if(r.stopped==='hub')return 'C is healthy, yet A has no way to it.';
   if(r.stopped==='overlap'){halt(hub?0:-.6,hub?0:4.2,a,'Which 10.0?',hub?2.8:0,hub?-.2:1.6);return 'Both use the same addresses, so no route can tell them apart.'}
   go(1.5,3.7,a);return 'The courier reaches C’s API.';
  },
  a=>{
   if(link==='endpoint'){const lock=padlock(g,3.35,.9,4.9,C.gold);if(a)g.hop(lock);return 'The endpoint leads only to the API. The database stays closed.'}
   if(!r.data)return 'It never gets near C’s database either.';
   go(2.7,5.4,a);return 'The same link also reaches C’s database.';
  },
  a=>{
   courier.m.color.set(r.api?C.green:C.red);
   if(!r.api)return r.stopped==='chain'?'Two peerings do not add up to a route from A to C.':r.stopped==='hub'?'One broken hub cut A off from a healthy C.':'Equal addresses leave A with no route to C.';
   if(link==='endpoint')return 'A got the one service and nothing more.';
   return hub?'A reaches all of C, and depends on the hub.':'All of C is now open to A.';
  },
 ],1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const k=at(s,c),r=sim(k),n=NEEDS[s.preset.need];
  if(r.stopped==='chain')return 'B does not pass A’s traffic on to C, so A gets nothing from C through two peerings.';
  if(r.stopped==='overlap')return 'A and C use the same addresses, so routing between the two networks cannot name a destination.';
  if(r.data&&!n.data)return 'A gets the API, but the whole network is joined, so the database is exposed too.';
  if(!r.data&&n.data)return 'An endpoint offers only one service. A also needs the database.';
  if(s.preset.need==='all')return 'It works, but the hub is a shared box in the path, with its own charges and failures.';
  return 'A reaches C, but each pair of networks needs its own link and routes, with no one place to manage them.';
 },
 break:(s,c)=>{
  if(s.preset.want==='shared')return c.fail==='b'?'Network B is not on the way from A to C through the hub, so A still reaches C.':'Nothing is broken, so A still reaches C.';
  return 'A still reaches C here: there is a direct link or a hub that passes the traffic on.';
 },
};
