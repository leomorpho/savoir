// Reachability needs both directions: a request goes to the server and its reply has to get back.
// filter: 'stateful' remembers the request | 'stateless' checks each direction alone.
// inRule: requests on port 443 are let in. reply: the outbound rule, 'none' | 'web' (port 443) | 'temp' (the caller's temporary port).
// route: whether the server's network has a route back to the caller.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
export function sim({filter,inRule,reply,route}){
 const arrives=inRule,leaves=arrives&&(filter==='stateful'||reply==='temp'),delivered=leaves&&route;
 return {arrives,leaves,delivered,stuck:!arrives?'in':!leaves?'rule':!route?'route':''};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>({...c,...s.preset});
const full=(s,c)=>{
 const k={...c,...s.preset};
 if(c.task==='fix')Object.assign(k,{reply:c.change==='temp'?'temp':c.change==='web'?'web':k.reply,route:c.change==='route'?true:k.route});
 if(c.task==='break')Object.assign(k,{inRule:c.take!=='in',reply:c.take==='rule'?'none':'temp',route:c.take!=='route'});
 return k;
};
export const tasks={
 fix:{
  make(r){const filter=pick(r,['stateful','stateless']),preset={filter,inRule:true,reply:'none',route:filter==='stateless'};
   return {...preset,preset,task:'fix',change:'web',show:['change']}},
  q:s=>'Requests are let in, but no reply arrives. The filter is '+s.filter+'. There is no outbound rule'+(s.filter==='stateless'?', and the route back exists.':', and no route back.')+' What should you add?',
  solved:(s,c)=>sim(full(s,c)).delivered,
  answer:s=>({change:s.preset.filter==='stateful'?'route':'temp'}),
  why:s=>s.preset.filter==='stateful'?'A stateful filter already lets replies out. The reply only lacks a route back.'
   :'A stateless filter checks the reply on its own, and the reply goes to the caller’s temporary port.',
  real:'When a request reaches a server but the caller times out, check the way back: its route and, on stateless filters, the temporary ports.'},
 break:{
  make(r){const filter=pick(r,['stateful','stateless']),preset={filter};
   return {...preset,preset,task:'break',take:'in',show:['take']}},
  q:s=>'Everything works, with a '+s.filter+' filter. Remove one thing so that the request still arrives but no reply does'+(s.filter==='stateless'?'. Keep the route back.':'.'),
  solved:(s,c)=>{const k=full(s,c),r=sim(k);return r.arrives&&!r.delivered&&(s.preset.filter==='stateful'||k.route)},
  answer:s=>({take:s.preset.filter==='stateful'?'route':'rule'}),
  why:s=>s.preset.filter==='stateful'?'Without a route back the reply is allowed to leave but has no path.'
   :'A stateless filter remembers nothing, so without the outbound rule it stops the reply.',
  real:'A request in the server’s log proves one direction only.'},
};
export const figures={
 memory:{filter:'stateless',inRule:true,reply:'none',route:true,show:['filter']},
};
export const button='Send the request';
export const settings=s=>shown([
 choices('filter','Filter',{stateless:'Stateless',stateful:'Stateful'}),
 toggle('inRule','Request rule','Block','Allow'),
 toggle('route','Route back','Missing','Present'),
 choices('change','Add',{web:'Outbound port 443',temp:'Outbound temp ports',route:'A route back'}),
 choices('take','Remove',{in:'The request rule',rule:'The outbound rule',route:'The route back'}),
],s);

// Ports are colours: blue is 443, cyan is the caller's temporary port. Each message shows the port it is going to,
// and passes the filter only when that colour is found in the filter's memory or in the outbound rule.
export function timeline(g,c){
 c=c.task?full(c,c):c;
 const r=sim(c),IN=-2.1,OUT=2.1,stateful=c.filter==='stateful';
 g.rack(0,-5.3,C.blue,{w:3.4,n:1});
 g.link([IN,-4.3],[IN,4.9],C.grey,.45);
 if(c.route)g.link([OUT,-4.3],[OUT,4.9],C.grey,.45);
 else{
  g.link([OUT,-4.3],[OUT,1.7],C.grey,.45);g.link([OUT,3.8],[OUT,4.9],C.grey,.45);
  g.label('No route',.5,0,2.75,'bad');
 }
 g.link([IN,4.9],[-.9,5.6],C.grey,.45);g.link([OUT,4.9],[.9,5.6],C.grey,.45);
 g.slab(0,5.6,2,1,C.cyan,.6);
 g.label('Caller :51000',0,0,6.8);
 const result=g.label('Server :443',3.3,0,-6);
 // the filter: a bar over each road, flat and green once a message is let through
 const bar=x=>{
  const o=g.slab(x,0,1.7,.4,C.dark,.7);
  o.open=a=>{o.m.color.set(C.green);if(a)g.tween(360,q=>o.scale.y=1-.85*q);else o.scale.y=.15};
  return o;
 };
 const inBar=bar(IN),outBar=bar(OUT);
 // what a stateful filter remembers: both port colours of one connection, joined
 let memory;
 if(stateful){
  g.slab(0,0,1.8,1.3,C.white,.16);
  memory=g.label('Memory: empty',0,0,1.35);
 }else g.label('No memory',0,0,1);
 const remember=a=>{
  const parts=[g.slab(0,0,.8,.14,C.dark,.24),g.slab(-.45,0,.55,.55,C.cyan,.34),g.slab(.45,0,.55,.55,C.blue,.34)];
  memory.set('51000 and 443');
  if(a)parts.forEach(o=>g.hop(o));
 };
 // the outbound rule: a socket holding the one port colour it lets out
 g.slab(3.7,0,.9,.9,C.white,.16);
 g.slab(3.7,0,.5,.5,c.reply==='temp'?C.cyan:c.reply==='web'?C.blue:C.mist,.3);
 g.label(c.reply==='temp'?'Out: temp':c.reply==='web'?'Out: 443':'No out rule',3.65,0,1.3);
 const message=(x,z,col,text,side)=>{
  const o=g.group(x,.75,z),white=g.mat(C.white);o.m=white;
  g.box(o,1.3,.3,1,.08,white,0,0,0);
  const dot=g.mat(col);g.box(o,.6,.14,.6,.06,dot,0,.2,0);
  const tag=g.label(text,x+side,.75,z);
  o.go=(nx,y,nz,a)=>{
   const from=o.position.clone();
   const set=q=>{o.position.set(from.x+(nx-from.x)*q,from.y+(y-from.y)*q,from.z+(nz-from.z)*q);tag.at(o.position.x+side,y,o.position.z)};
   // the port label waits for its message to stop, so it never sweeps across another label
   if(a){tag.set('');g.tween(420,q=>{set(q);if(q>=1)tag.set(text)})}else set(1);
  };
  return o;
 };
 const refuse=(o,x,z)=>{o.m.color.set(C.red);cross(g,x,1.9,z,1,C.red)};
 const ask=message(IN,4,C.blue,'to 443',-1.45);
 let answer;
 const ok=c.task?tasks[c.task].solved(c,c):r.delivered;
 return steps(r,ok,(stateful?'A stateful':'A stateless')+' filter. Colours are ports. Watch how the reply gets past.',[
  a=>{
   if(!c.inRule){ask.go(IN,.75,1.1,a);refuse(ask,IN,1.1);return 'No rule lets the request in.'}
   inBar.open(a);ask.go(IN,.75,-1.5,a);
   if(stateful){remember(a);return 'The request gets in. The filter remembers its two ports.'}
   return 'The request gets in. The filter remembers nothing.';
  },
  a=>{
   if(!c.inRule)return 'The server never sees the request.';
   ask.go(IN,.75,-3.8,a);
   answer=message(OUT,-3.8,C.cyan,'to 51000',1.65);
   return 'The reply goes back to 51000, the caller’s temporary port.';
  },
  a=>{
   if(!c.inRule)return 'With nothing to answer, there is no reply either.';
   if(!r.leaves){answer.go(OUT,.75,-1.2,a);refuse(answer,OUT,-1.2);return c.reply==='web'?'The rule holds port 443, not 51000.':'No outbound rule holds port 51000.'}
   if(stateful)g.link([.8,0],[OUT,-1.3],C.green,.18);
   else g.link([3.7,0],[OUT,-1.3],C.green,.18);
   outBar.open(a);answer.go(OUT,.75,c.route?3.3:1.1,a);
   return stateful?'The reply matches the memory, so it may leave.':'The rule holds its port, so it may leave.';
  },
  a=>{
   if(r.delivered){answer.go(OUT,.75,4.1,a);answer.m.color.set(C.green);result.set('Reply arrived','green');return 'The reply had permission and a path.'}
   result.set('Timed out','bad');
   if(r.stuck==='route'){answer.go(OUT,-.1,2.75,a);answer.m.color.set(C.red);answer.rotation.x=-1.1;cross(g,OUT,.9,2.75,1,C.red);return 'No route leads back, so the reply is lost.'}
   return r.stuck==='in'?'An address alone did not make the server reachable.':'The request arrived, yet the caller gives up.';
  },
 ],1400);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const r=sim(full(s,c));
  if(r.stuck==='rule')return c.change==='web'?'The reply does not go to port 443. It goes to the caller’s temporary port, which this rule does not cover.':'A stateless filter does not remember the request, so the reply needs an outbound rule of its own.';
  return 'The reply may leave, but it still has no route back to the caller. Permission is not a path.';
 },
 break:(s,c)=>{
  const k=full(s,c),r=sim(k);
  if(!r.arrives)return 'The request is now blocked, so it never reaches the server. The question wants it to arrive.';
  if(s.preset.filter==='stateless'&&!k.route)return 'That stops the reply, but the question says to keep the route back.';
  return 'The reply still arrived: a stateful filter lets it out without any outbound rule.';
 },
};
