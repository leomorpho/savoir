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
  q:()=>'One service is retrying. Send an order, then choose that service.',
  solved:(s,c)=>c.pick===s.culprit,
  answer:s=>({att:one(s.culprit),db:'down',pick:s.culprit}),
  why:s=>names[s.culprit]+' received 1 call and sent 3 to '+names[s.culprit+1]+'. '+(s.culprit<2?'Everything after it also gets 3, but only passes on what it receives.':'The services before it passed on exactly what they received.')+' Set the database to Healthy and the retries disappear: they only show while something fails.',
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
// The button that starts a run.
export const button='Send an order';
import {steps,choices} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
export function settings(s,{open}){
 const who=s.names||names,db=choices('db','Database',{up:'Healthy',blip:'Drops one call',down:'Down'});
 if(s.hidden&&!open)return [['pick','Who retries?',[[undefined,'Choose'],[0,who[0]],[1,who[1]],[2,who[2]]],{keep:true}],db];
 return [...[0,1,2].filter(i=>open||i!==s.lock).map(i=>['att',who[i]+' tries',[1,2,3].map(n=>[n,String(n)]),{at:i}]),db];
}
// Every call that reaches a service leaves a block in front of it: white while open, then green or red.
export function timeline(g,c,{open}={}){
 const who=[...(c.names||names).slice(0,3),names[3]],r=send(c),X=[-4.1,-1.37,1.37,4.1],RZ=-3.4,TZ=1.9,down=c.db==='down';
 X.slice(1).forEach((x,i)=>g.link([X[i],RZ],[x,RZ],C.steel));
 X.forEach((x,i)=>{
  if(i<3)g.rack(x,RZ,i===c.charge?C.purple:C.blue,{n:1});else database(g,x,RZ,down?C.red:C.sky);
  g.label(who[i]+(i===c.charge?'<i>charges card</i>':''),x,0,-1.85);g.slab(x,TZ,2.3,2.3,C.mist);
 });
 const count=X.map(x=>g.label('',x,0,3.7,'id')),paid=c.charge<0?null:g.label('Charged 0×',X[c.charge],0,4.9),n=[0,0,0,0],waiting=[];let charges=0;
 function apply(e,a){
  if(e.back){waiting[e.i].m.color.set(e.ok?C.green:C.red);return}
  const k=n[e.i]++,q=k%9,b=waiting[e.i]=g.group(X[e.i]+(q%3-1)*.7,.22+Math.floor(k/9)*.58,TZ+(Math.floor(q/3)-1)*.7);
  g.box(b,.54,.54,.54,.1,b.m=g.mat(C.white),0,.27,0);if(a)g.hop(b);
  count[e.i].set(String(n[e.i]));if(e.i===c.charge)paid.set('Charged '+(++charges)+'×',charges>1?'bad':'');
 }
 const calls=r.n[3],events=[];
 if(r.ev.length<=20)for(const e of r.ev)events.push(a=>{apply(e,a);
  return e.back?e.ok?who[e.i]+' answers.':e.i===3?'The database call fails.':who[e.i]+' gives up and reports the failure.'
   :n[e.i]>1?who[e.i]+' is called again, call '+n[e.i]+'.':e.i?who[e.i-1]+' calls '+who[e.i]+'.':'The order reaches the website.'});
 else{ // a storm has too many calls to show one by one: one step for each database call
  let part=[];const parts=[];
  for(const e of r.ev){part.push(e);if(e.i===3&&e.back){parts.push(part);part=[]}}
  parts.at(-1).push(...part);
  parts.forEach((p,k)=>events.push(a=>{p.forEach(e=>apply(e,a&&e.i===3));return 'Database call '+(k+1)+(p.find(e=>e.i===3&&e.back).ok?' works.':' fails. Somebody above tries again.')}));
 }
 const good=r.ok&&charges<2&&r.charges<2,hidden=c.hidden&&!open;
 events.push(()=>(r.ok?'The order went through':'The order is lost')+' after '+calls+' database call'+(calls>1?'s':'')+'.'+(r.charges>1?' The card was charged '+r.charges+' times.':hidden?' Compare the calls each service got.':!r.ok&&calls>3?' The retries multiplied.':''));
 return steps(r,good,'One order goes down the chain. How often will each service be called?',events,r.ev.length>20?Math.max(230,6000/events.length):560);
}
