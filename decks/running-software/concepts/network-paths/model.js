// Reachability needs both directions: a request goes to the server and its reply has to get back.
// filter: 'stateful' remembers the request | 'stateless' checks each direction alone.
// inRule: requests on port 443 are let in. reply: the outbound rule, 'none' | 'web' (port 443) | 'temp' (the caller's temporary port).
// route: whether the server's network has a route back to the caller.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {page,cross,brick} from '../../../../cards/parts.js';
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

// The server stands at the back and the caller in front. The request goes up the left road, the reply comes down the right one.
export function timeline(g,c){
 c=c.task?full(c,c):c;
 const r=sim(c),IN=-1.65,OUT=1.65,GATE=-1.4,GAP=2.3,stateful=c.filter==='stateful';
 g.rack(0,-5.3,C.blue,{w:3.4,n:1});
 g.link([IN,-4.3],[IN,4.9],C.grey,1.1);
 if(c.route)g.link([OUT,-4.3],[OUT,4.9],C.grey,1.1);
 else{
  g.link([OUT,-4.3],[OUT,1.5],C.grey,1.1);g.link([OUT,3.6],[OUT,4.9],C.grey,1.1);
  g.label('No route',3.6,0,GAP+.3,'bad');
 }
 // a barrier across a road. Raised when its rule lets the letter through
 const barrier=x=>{
  brick(g,x-.82,.5,GATE,.3,1,.3,C.dark);
  const arm=g.group(x-.82,.9,GATE);arm.m=g.mat(C.gold);g.box(arm,1.65,.22,.2,.06,arm.m,.82,0,0);
  arm.lift=a=>a?g.tween(360,q=>{arm.rotation.z=q*1.25}):arm.rotation.z=1.25;
  return arm;
 };
 const inBar=barrier(IN),outBar=barrier(OUT);
 g.label(stateful&&c.reply==='none'?'Out: replies':stateful?(c.reply==='web'?'Out: 443 too':'Out: temp too'):c.reply==='temp'?'Out: temp ports':c.reply==='web'?'Out: 443':'Out: nothing',4.05,0,GATE);
 g.person(0,GATE-.2,C.purple);
 const notes=stateful?page(g,0,.75,GATE+.45,C.white,{w:.8,h:.7,lines:0}):null;
 g.person(0,5.7,C.cyan);
 g.label('Caller',-2.5,0,6.3);
 const result=g.label('Public address',3.6,0,-6.6);
 const letter=(x,z,col)=>page(g,x,.75,z,col,{w:1.05,h:.85,ink:C.dark});
 const ask=letter(IN,4.6,C.white);
 let answer;
 const go=(o,x,y,z,a)=>place(g,o,x,y,z,a);
 const refuse=(o,x,y,z)=>{o.m.color.set(C.red);cross(g,x,1.9,z,1,C.red)};
 const ok=c.task?tasks[c.task].solved(c,c):r.delivered;
 return steps(r,ok,(stateful?'A stateful filter':'A stateless filter')+' guards the server. Watch the reply.',[
  a=>{
   if(!c.inRule){go(ask,IN,.75,GATE+.7,a);refuse(ask,IN,0,GATE+.7);return 'No rule lets the request in.'}
   inBar.lift(a);go(ask,IN,.75,GATE-1,a);
   if(notes){g.box(notes,.55,.16,.06,.02,g.mat(C.green),0,0,.1);if(a)g.hop(notes);return 'The filter lets the request in and notes who asked.'}
   return 'The filter lets the request in and notes nothing.';
  },
  a=>{
   if(!c.inRule)return 'The server never sees the request.';
   go(ask,IN,.75,-4,a);
   answer=letter(OUT,-4,C.sky);
   return 'The reply is addressed to the caller’s temporary port.';
  },
  a=>{
   if(!c.inRule)return 'With nothing to answer, there is no reply either.';
   if(!r.leaves){go(answer,OUT,.75,GATE-.8,a);refuse(answer,OUT,0,GATE-.8);return c.reply==='web'?'The rule allows port 443, not the caller’s port.':'No outbound rule allows the reply.'}
   outBar.lift(a);go(answer,OUT,.75,c.route?GAP:1.1,a);
   return stateful?'The reply matches the note, so it may leave.':'A rule lets the temporary port out.';
  },
  a=>{
   if(r.delivered){go(answer,OUT,.75,4.9,a);answer.m.color.set(C.green);result.set('Reply arrived','green');return 'The reply had permission and a path.'}
   result.set('Timed out','bad');
   if(r.stuck==='route'){go(answer,OUT,-.1,GAP+.2,a);answer.m.color.set(C.red);answer.rotation.x=-1.3;cross(g,OUT,.9,GAP+.2,1,C.red);return 'No route leads back, so the reply is lost.'}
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
