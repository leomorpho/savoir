// The retry model. Pure rules first (check.js brute-forces them), then the board you play with.
import {C} from '../../../../cards/stage.js';
import {steps,choices,numbers,shown} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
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
// Layers count from Billing up. Services outside the chosen layers try once.
export function run({who,tries,layers=0,database,charge},db=database){
 const att=[0,1,2].map(i=>(i>=3-layers||who==='all'||who===i)?tries:1);
 return send({att,db,charge});
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({charge:pick(r,[1,2]),database:'blip',who:'all',tries:3,show:['who','tries']}),
  q:s=>names[s.charge]+' charges the card. Set retries to meet all three goals.',
  goals:[
   {t:'one dropped call doesn’t lose the order',ok:c=>run(c,'blip').ok},
   {t:'the card is charged only once',ok:c=>run(c,'blip').charges===1},
   {t:'a database that is down gets 3 calls at most',ok:c=>run(c,'down').n[3]<=3}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({who:s.charge,tries:3}),
  why:s=>names[s.charge]+' charges the card once and retries only the call below it. The order survives one dropped call. If the database is down, it gets at most 3 calls.',
  real:'Retries hide in client libraries, service meshes and your own code. Choose one place and turn the others off. If a retry has to sit above a payment, give the payment an idempotency key, so that a repeat does not charge again.'},
 find:{
  make:r=>({who:Math.floor(r()*3),charge:-1,database:'down',hidden:true,tries:3,pick:null,show:['pick']}),
  q:()=>'One service is retrying. Send an order, then choose that service.',
  solved:(s,c)=>c.pick===s.who,
  answer:s=>({pick:s.who}),
  why:s=>names[s.who]+' got 1 call and sent 3 calls to '+names[s.who+1]+'. Each other service sent one call for each call it got.',
  real:'On a dashboard, compare each service’s calls out with its calls in. The first one where the ratio jumps is the one retrying.'},
 twice:{
  make:r=>({charge:pick(r,[1,2]),database:'up',who:-1,tries:3,show:['who','database']}),
  q:s=>names[s.charge]+' charges the card. Make one order charge it more than once.',
  solved:(s,c)=>run(c).charges>1,
  answer:s=>({who:s.charge-1,database:'blip'}),
  why:s=>'The database drops a call after the first charge. '+names[s.charge-1]+' tries again, so '+names[s.charge]+' runs again and charges the card a second time.',
  real:'This is how customers get billed twice after a timeout. The caller cannot tell whether the first attempt worked. An idempotency key lets the payment service recognise the repeat.'},
};
// What went wrong with one wrong setup, for the box on the back. An order can go through and still miss a goal.
export const miss={
 fix:(s,c)=>{
  const one=run(c,'blip'),down=run(c,'down').n[3];
  return !one.ok?'The database dropped one call and nobody tried again, so the order was lost.'
   :one.charges>1?'The order went through, but the card was charged '+one.charges+' times. A service above '+names[c.charge]+' tried again, so '+names[c.charge]+' did its work again.'
   :'One dropped call is fine here. But when the database is down, the tries multiply and it gets '+down+' calls.';
 },
 twice:(s,c)=>c.database!=='blip'?'No call was dropped, so there was nothing to try again. The card was charged once.'
  :!run(c).ok?'The database dropped one call and nobody tried again. The order was lost after one charge.'
  :'The retry happened at or below '+names[c.charge]+', so '+names[c.charge]+' itself ran only once. The card was charged once.',
};
// Starting points of the models inside the lesson (lesson.md names them as lab:<name>).
export const figures={
 one:{who:2,tries:1,database:'blip',charge:-1,show:['tries']},
 storm:{layers:3,tries:3,database:'down',charge:-1,show:['layers']},
 twice:{who:0,tries:3,database:'blip',charge:2,show:['who']},
};
// The button that starts a run.
export const button='Send an order';
export function settings(s){
 const services=(s.names||names).slice(0,3).map((name,i)=>[i,name]),who=[...services];
 if(s.show.includes('tries'))who.push(['all','All three']);
 if(s.show.includes('database'))who.unshift([-1,'Nobody']);
 return shown([
  ['who','Who retries?',who],
  numbers('tries',s.show.includes('who')?'Tries':'Billing tries',[1,2,3]),
  numbers('layers','Layers that retry',[1,2,3]),
  choices('database','Database',{up:'Healthy',blip:'Drops one call'}),
  ['pick','Who retries?',[[null,'Choose'],...services],{keep:true}],
 ],s);
}
// Every call that reaches a service leaves a block in front of it: white while open, then green or red.
export function timeline(g,c){
 const who=[...(c.names||names).slice(0,3),names[3]],r=run(c),X=[-4.1,-1.37,1.37,4.1],RZ=-3.4,TZ=1.9,down=c.database==='down';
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
   :n[e.i]>1?who[e.i]+' gets call '+n[e.i]+'.':e.i?who[e.i-1]+' calls '+who[e.i]+'.':'The order reaches '+who[0]+'.'});
 else{ // a storm has too many calls to show one by one: one step for each database call
  let part=[];const parts=[];
  for(const e of r.ev){part.push(e);if(e.i===3&&e.back){parts.push(part);part=[]}}
  parts.at(-1).push(...part);
  parts.forEach((p,k)=>events.push(a=>{p.forEach(e=>apply(e,a&&e.i===3));return 'Database call '+(k+1)+(p.find(e=>e.i===3&&e.back).ok?' works.':' fails.')}));
 }
 events.push(()=>(r.ok?'The order went through':'The order is lost')+' after '+calls+' database call'+(calls>1?'s':'')+'.'+(r.charges>1?' The card was charged '+r.charges+' times.':c.hidden?' Look for the first jump in calls.':!r.ok&&calls>3?' Retries multiplied.':''));
 const first=c.hidden?'The database is down, and one service tries 3 times. Where does the call count jump?'
  :c.layers?'The database is down, and each layer that retries tries 3 times. How many calls reach it?'
  :c.show.includes('database')?'A service that retries gets up to 3 tries. Watch the charge count.'
  :c.charge>=0?'The database drops one call. Watch the charge count.'
  :'The database drops one call. Will the order go through?';
 return steps(r,r.ok&&r.charges<2,first,events,r.ev.length>20?Math.max(230,6000/events.length):560);
}
