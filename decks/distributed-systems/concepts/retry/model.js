// The retry model. Pure rules first (check.js brute-forces them), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const names=['Website','Orders','Billing','Database'];
// att = tries per service, db = up | blip (drops one call) | down, charge = the service that charges the card (-1: nobody)
export function send({att,db,charge}){
 const n=[0,0,0,0],ev=[];let charges=0,first=true;
 const call=i=>{
  n[i]++;ev.push({i});if(i===charge)charges++;let ok=false;
  if(i===3){ok=db==='up'||(db==='blip'&&!first);first=false}
  else for(let k=0;k<att[i]&&!ok;k++)ok=call(i+1);
  ev.push({i,back:true,ok});return ok;
 };
 const ok=call(0);return {ok,n,charges,ev};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)],one=i=>[0,1,2].map(j=>j===i?3:1);
export const tasks={
 fix:{
  make(r){const [charge,lock]=pick(r,[[2,-1],[2,0],[1,-1],[1,2],[1,1],[2,1]]);return {charge,lock,db:'blip',att:[0,1,2].map(i=>i===lock?1:3)}},
  q:()=>'Set the retries so that:',
  goals:[
   {t:'one dropped call doesn’t lose the order',ok:c=>send({...c,db:'blip'}).ok},
   {t:'the card is charged only once',ok:c=>send({...c,db:'blip'}).charges===1},
   {t:'a database that is down gets 3 calls at most',ok:c=>send({...c,db:'down'}).n[3]<=3}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({att:one([2,1].find(i=>i!==s.lock&&i>=s.charge)),db:'blip'}),
  why(s){const i=tasks.fix.answer(s).att.indexOf(3);
   return 'Only '+names[i]+' retries. That is enough to survive a dropped call, and when the database is down it gets 3 calls instead of 9 or 27. '+(i===s.charge?names[i]+' charges the card once, then repeats only the call below it.':names[i]+' sits below '+names[s.charge]+', so the charge is never repeated.')},
  real:'Retries hide in client libraries, service meshes and your own code. Choose one place and turn the others off. If a retry has to sit above a payment, give the payment an idempotency key, so that a repeat does not charge again.'},
 find:{
  make(r){const culprit=Math.floor(r()*3);return {culprit,charge:-1,lock:-1,db:'down',hidden:true,att:one(culprit)}},
  q:()=>'One service is retrying. Send an order, then tap that service.',
  solved:(s,c)=>c.pick===s.culprit,
  answer:s=>({att:one(s.culprit),db:'down',pick:s.culprit}),
  why:s=>names[s.culprit]+' received 1 call and sent 3 to '+names[s.culprit+1]+'. '+(s.culprit<2?'Everything after it also gets 3, but only passes on what it receives.':'The services before it passed on exactly what they received.')+' Tap the database until it is healthy and the retries disappear: they only show while something fails.',
  real:'On a dashboard, compare each service’s calls out with its calls in. The first one where the ratio jumps is the one retrying.'},
 twice:{
  make:r=>({charge:pick(r,[1,2]),lock:-1,db:'up',att:[1,1,1]}),
  q:()=>'Make one order charge the card more than once.',
  solved:(s,c)=>send(c).charges>1,
  answer:s=>({att:one(s.charge-1),db:'blip'}),
  why:s=>'It takes two things: a call that fails, and a retry above '+names[s.charge]+'. '+names[s.charge-1]+' tries again, so '+names[s.charge]+' runs again and charges again. The first charge had already gone through.',
  real:'This is how customers get billed twice after a timeout. The caller cannot tell whether the first attempt worked. An idempotency key lets the payment service recognise the repeat.'},
};
// Starting points of the models inside the lesson (lessons.md names them as lab:<name>).
export const figures={
 one:{att:[1,1,1],db:'blip',charge:-1},
 storm:{att:[3,3,3],db:'down',charge:-1},
 twice:{att:[3,1,1],db:'blip',charge:2},
};
const states=['up','blip','down'];
// The one button, and the line above it. r = null: nothing sent yet.
export const button='Send an order';
export function result(r,s,opts,span){
 if(!r)return span('dim',s.hidden&&!opts.open?'Send an order and watch the calls':'Tap a service or the database to change it');
 return span(r.calls>3?'many':'','<b>'+r.calls+'</b> database call'+(r.calls===1?'':'s'))
  +(r.charges===null?'':span(r.charges>1?'many':'','Charged <b>'+r.charges+'×</b>'))
  +(r.ok===undefined?'':span(r.ok?'good':'bad',(r.ok?'✓ Order placed':'✗ Order lost')));
}
export const room=.06;   // the run ends lower than the scene before it
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const X=[-3.9,-1.3,1.3,3.9],BZ=-2.5,TZ=1.75,who=s.names||names,cfg={att:[...s.att],db:s.db,charge:s.charge,pick:s.pick},hidden=s.hidden&&!open;
 let id=0,cubes=[];
 X.slice(1).forEach((x,i)=>g.link([X[i],BZ],[x,BZ]));
 const nodes=X.map((x,i)=>g.rack(x,BZ,i===3?C.mute:C.blue));X.forEach(x=>g.slab(x,TZ,2.15,2.15));
 if(s.charge>=0)g.label('Charges card',X[s.charge],0,-.85,'pill');
 const count=X.map(x=>g.label('',x,0,3.5,'num none')),pills=X.map(x=>g.label('',x,3,BZ,''));
 const copy=()=>({...cfg,att:[...cfg.att]});
 function paint(){
  pills[3].set('Database<i>'+{up:'healthy',blip:'drops 1 call',down:'down'}[cfg.db]+'</i>','pill btn '+{up:'green',blip:'',down:'bad'}[cfg.db]);
  pills.slice(0,3).forEach((p,i)=>{
   const locked=i===s.lock,on=hidden?cfg.pick===i:cfg.att[i]>1;
   p.set(who[i]+'<i>'+(hidden?(on?'retrying':'? tries'):locked&&!open?'1 try, fixed':'↻ '+cfg.att[i]+(cfg.att[i]>1?' tries':' try'))+'</i>','pill '+(locked&&!open?'off':'btn'+(on?' blue':'')));
   nodes[i].face.color.set(locked&&!open?C.mute:on?C.blue:C.pale);
  });
  nodes[3].lamp(cfg.db==='down'?'bad':'ok');nodes[3].face.color.set(cfg.db==='down'?C.down:C.mute);
 }
 function clear(){id++;cubes.forEach(g.remove);cubes=[];count.forEach(c=>c.set('','num none'));ui.out(null)}
 function set(c){Object.assign(cfg,c,{att:[...(c.att||cfg.att)]});clear();paint()}
 // every call that reaches a service leaves a block in front of it
 function cube(i,k){
  const a=k%9,b=g.group(X[i]+(a%3-1)*.62,.22+Math.floor(k/9)*.56,TZ+(Math.floor(a/3)-1)*.62);
  g.box(b,.52,.52,.52,.12,b.m=g.mat(C.white),0,.26,0);cubes.push(b);return b;
 }
 async function run(){
  clear();
  const me=id,r=send(cfg),n=[0,0,0,0],waiting=[],ms=Math.max(55,Math.min(430,5200/r.ev.length)),at=i=>i<0?X[0]-1.6:X[i];let charges=0;
  for(const e of r.ev){
   if(e.back)g.tint(waiting[e.i].m,e.ok?C.green:C.red,Math.min(200,ms*2));   // a block is white while its call is open
   const b=g.ball(at(e.back?e.i:e.i-1),1.1,BZ+.9,e.back?(e.ok?C.green:C.red):C.white,.2);
   await g.move(b,[at(e.back?e.i-1:e.i),1.1,BZ+.9],ms,.5);g.remove(b);if(me!==id)return;
   if(e.back)continue;
   const c=cube(e.i,n[e.i]++);
   waiting[e.i]=c;count[e.i].set(n[e.i]+'<i>call'+(n[e.i]>1?'s':'')+'</i>','num'+(e.i===3&&n[3]>3?' many':''));
   g.tween(Math.min(200,ms*2),q=>c.scale.setScalar(.2+.8*q));
   if(e.i===cfg.charge)charges++;
   ui.out({calls:n[3],charges:cfg.charge<0?null:charges});
  }
  ui.out({calls:n[3],charges:cfg.charge<0?null:charges,ok:r.ok});onSent(copy(),r);
 }
 [0,1,2].forEach(i=>{
  if(i===s.lock&&!open)return;
  g.button(X[i],.9,-1.6,2.45,4.8,who[i],()=>{
   if(hidden)cfg.pick=cfg.pick===i?undefined:i;   // marking a suspect keeps the evidence on the board
   else{cfg.att[i]=cfg.att[i]%3+1;clear()}
   paint();onChange(copy());g.hop(nodes[i]);
  });
 });
 g.button(X[3],.9,-1.6,2.45,4.8,'Database',()=>{cfg.db=states[(states.indexOf(cfg.db)+1)%3];clear();paint();onChange(copy());g.hop(nodes[3])});
 set({});
 return {set,run};
}
