// One clerk (the handler) serves three people in turn and works through a session, a folder that keeps what it saw.
// def: 'startup' one session made at startup | 'kept' a factory called once, its result kept | 'each' the factory called per request.
// A second exercise changes the clerk ('one' for all requests, or a new one 'each' time) and the session ('field' or 'arg').
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
export const NAMES=['Ann','Ben','Cara'];
export function serve({def,clerk,session,first=0}){
 const shared=clerk?clerk==='one'&&session==='field':def!=='each';
 const order=[0,1,2].map(i=>(first+i)%3);
 // whose data each person receives: with one shared folder, everybody gets what the first one left in it
 const got=order.map(who=>shared?order[0]:who);
 return {shared,order,got,leaks:got.filter((w,i)=>w!==order[i]).length,closed:clerk?session==='arg':def==='each'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const who=s=>({a:NAMES[s.first],b:NAMES[(s.first+1)%3]});
export const tasks={
 fix:{
  make:r=>({task:'fix',first:pick(r,[0,1,2]),def:pick(r,['startup','kept']),show:['def']}),
  q:s=>'One handler serves '+who(s).a+', then '+who(s).b+'. It was created at startup. Choose where its session comes from so that:',
  goals:[
   {t:'nobody receives another person’s data',ok:c=>!serve(c).leaks},
   {t:'each session is closed when its request is done',ok:c=>serve(c).closed}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'each'}),
  why:()=>'A session must live as long as one request, so the handler asks the factory for a new one every time and closes it afterwards. Calling the factory once keeps one session for ever.',
  real:'A factory gives a short life only if its result is not stored in something long-lived.'},
 break:{
  make:r=>({task:'break',first:pick(r,[0,1,2]),clerk:'each',session:'field',show:['clerk','session']}),
  q:s=>'Make '+who(s).b+' receive '+who(s).a+'’s data.',
  solved:(s,c)=>serve(c).leaks>0,
  answer:()=>({clerk:'one',session:'field'}),
  why:()=>'The session lives as long as whatever holds it. A handler that serves all requests and keeps a session in a field shares it with everybody.',
  real:'Look at which object holds the reference and how long that object lives, not at what the class is called.'},
};
export const figures={desk:{def:'kept',first:0,show:['def']}};
export const button='Serve three people';
export const settings=s=>shown([
 choices('def','Session comes from',{startup:'Made at startup',kept:'Factory, once',each:'Factory, per request'}),
 choices('clerk','Handler',{one:'One for all',each:'New per request'}),
 choices('session','Session is',{field:'A field',arg:'An argument'})
],s);

const COL=[C.purple,C.cyan,C.pink];
// Front: a queue. Middle: the desk with the handler behind it and the folder on it.
export function timeline(g,c){
 const r=serve(c),DESK=-.4,WAIT=3.4;
 g.slab(0,DESK,6.4,1.7,C.wood,.6);
 let clerk=g.person(0,-2.8,C.steel);
 g.label('Handler',1.9,.8,-2.8);
 g.label('Session',-2.3,0,-2.6);
 const people=r.order.map((w,i)=>{
  const x=-2.9+i*2.9,p=g.person(x,WAIT,COL[w]);
  g.label(NAMES[w],x,0,WAIT+2.9);
  return p;
 });
 let folder;
 const sheet=(x,y,z,w,size=1)=>page(g,x,y,z,COL[w],{w:1.1*size,h:1.2*size,ink:C.white});
 const open=(w,a)=>{
  if(folder)g.remove(folder.o);
  const o=g.group(-1.9,.6,DESK);g.box(o,1.5,.25,1.2,.08,g.mat(COL[w]),0,.14,0);
  folder={o,w};if(a)g.hop(o);
 };
 const taken=[];
 const turn=i=>a=>{
  const me=r.order[i],data=r.got[i],x=-2.9+i*2.9,wrong=data!==me;
  if(c.clerk==='each'&&i){g.remove(clerk);clerk=g.person(0,-2.8,[C.steel,C.brown,C.wood][i]);if(a)g.hop(clerk)}
  if(!r.shared||!folder)open(data,a);
  else if(a)g.hop(folder.o);
  const s=sheet(-1.9,1.2,DESK,data);place(g,s,x,.7,WAIT+1.35,a);taken.push(s);
  if(wrong){people[i].m.color.set(C.red);cross(g,x,2.6,WAIT,.9);if(a)g.shake(people[i])}
  if(!r.shared&&c.session==='arg'){g.remove(folder.o);folder=null}
  else if(c.def==='each'){g.remove(folder.o);folder=null}
  const name=NAMES[me];
  if(wrong)return name+' gets '+NAMES[data]+'’s data: it was still in the one session on the desk.';
  if(r.shared)return 'The session takes in '+name+'’s data and hands it to '+name+'. It stays on the desk.';
  if(r.closed)return name+' gets a new session with '+name+'’s data only. It is closed afterwards.';
  return 'A new handler serves '+name+' with its own session. Both are thrown away together.';
 };
 const ok=c.task?tasks[c.task].solved(c,c):!r.shared;
 const first='Three people come in turn. Watch whose data is in the session each one is served from.';
 return steps(r,ok,first,[turn(0),turn(1),turn(2),
  ()=>r.shared?(c.def==='kept'?'The factory ran only once. The handler lives on, so its one session does too.':'The handler lives on, so the session it holds does too. '+r.leaks+' people got another’s data.')
   :r.closed&&c.clerk!=='one'?'Each session lived for one request. Nobody saw another person’s data.'
   :c.clerk==='each'?'The field is safe here: the handler and its session live for one request only.'
   :'The session travels with each request and is not stored. Nobody saw another person’s data.',
 ],1100);
}
export const miss={
 fix:(s,c)=>{const r=serve(c);
  if(!r.shared)return '';
  return c.def==='kept'?'The factory was called once and its result kept. Every later request used that same session, so a factory alone changed nothing.'
   :'One session made at startup served every request, so later people received what the first one left in it.';
 },
 break:(s,c)=>{const r=serve(c);
  if(r.leaks)return '';
  return c.clerk==='each'?'Each request had its own handler, so whatever it stored was gone with it. Nothing reached the next person.'
   :'The session was passed with each request and never stored in the handler, so the next person got a fresh one.';
 },
};
