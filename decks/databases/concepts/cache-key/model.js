import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,dependent=b<2,wrong=a===0&&dependent,keys=a===2?6:a===1&&dependent?2:1;
 return {ok:!wrong&&keys<=2,text:wrong?'Answer reused for the wrong caller':keys>2?'Tracking codes destroy reuse':'Right answers share useful copies',wrong,keys};
}
const spec={"controls": [["Key includes", ["address only", "answer inputs", "all request data"]], ["Page varies by", ["language", "account", "neither"]]], "button": "Run", "real": "Inspect every input used to build an answer. Partition by those inputs and remove irrelevant tracking noise."};
spec.tasks={fix:{q:s=>`Six requests alternate ${s.v===0?"languages":"signed-in accounts"}. Tracking codes change every time but do not affect the answer. Share copies safely without making six separate entries.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b===s.v},why:s=>`Include inputs that change the answer and omit tracking noise. Address alone confuses callers.`},break:{q:s=>`Six requests differ only by tracking code. Their generated reply is identical. Reuse one stored entry without preserving irrelevant request details.`,ok:(r,c)=>c.a<2&&c.b===2,why:s=>`Only answer-changing inputs belong in the key. Tracking codes make identical replies occupy different entries.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
// With identical replies the address alone also works; the answer shown is the key that stays right.
tasks.break.answer=()=>({a:1,b:2});
// Six visitors, a cache of pigeonholes and the server behind it. A hole's front shows what its key is made of,
// in the same marks as the visitors' requests: colour = what changes the page, dots = the tracking code.
const WHO=[C.purple,C.cyan],X=i=>-3.75+i*1.5,VZ=1.5,SZ=-2.1,BZ=-4.6;
const card=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// a page: white sheet, printed in the colour of the caller it was built for
const sheet=(k,x,y,z,col)=>{const o=card(k,x,y,z,.95,.95,.12,C.white);k.box(o,.68,.6,.05,.02,k.mat(col),0,0,.08);return o};
// a request's parts, lying flat: the colour band and n dots
function marks(k,x,z,col,n){
 card(k,x,.07,z,1.2,.14,.85,C.white);
 if(col)card(k,x,.16,z-.2,1,.08,.3,col);
 for(let d=0;d<n;d++)card(k,x-.3+(d%3)*.3,.17,z+.08+Math.floor(d/3)*.23,.2,.08,.18,C.dark);
}
function draw(k,c){
 const r=simulate(c),who=i=>c.b<2?WHO[i%2]:C.mute;
 const people=[0,1,2,3,4,5].map(i=>{marks(k,X(i),VZ+1.05,who(i),i+1);
  return {ring:k.disc(X(i),0,VZ,.6,.06,C.mute),p:k.person(X(i),VZ,who(i))}});
 if(c.b<2)(c.b?['Ann','Ben']:['French','German']).forEach((t,i)=>k.label(t,X(i)+(i?.2:-.2),2.3,VZ,'pill'));
 const holes=Array.from({length:r.keys},(_,n)=>{
  const x=r.keys===6?X(n):r.keys===2?(n?1:-1):0;
  card(k,x,.06,SZ,1.36,.12,1.1,C.mute);card(k,x,.55,SZ-.55,1.36,1,.12,C.mute);
  for(const d of [-.64,.64])card(k,x+d,.36,SZ,.09,.6,1.1,C.mute);
  marks(k,x,SZ+1.05,r.keys>1&&c.b<2?who(n):null,c.a===2?n+1:0);
  return {x}});
 const server=k.rack(-.6,BZ,C.mute);
 k.label('Server',-2.7,.8,BZ,'');k.label('Cache',r.keys===6?-4.1:holes[0].x-1.7,r.keys===6?2.2:.8,SZ,'');k.label('pages built',3,1.5,BZ,'');
 return {r,who,people,holes,server};
}
async function act(k,c,{r,who,people,holes,server}){
 let built=0;
 for(const [i,v] of people.entries()){
  const h=holes[i%r.keys];
  if(!h.page){                                   // miss: the server builds the page for this caller
   const ask=card(k,X(i),1,VZ-.6,.5,.5,.12,who(i));
   await k.move(ask,[-.6,1.2,BZ+1],230,.8);k.hop(server);k.remove(ask);
   card(k,1.5+(built%3)*.7,.16+Math.floor(built/3)*.34,BZ,.6,.28,.85,C.mute);
   if(++built>2)k.tint(server.face,C.gold);
   h.col=c.b<2?who(i):C.mute;h.page=sheet(k,-.6,1.2,BZ+1,h.col);
   await k.move(h.page,[h.x,.62,SZ],230,.8);
  }
  const copy=sheet(k,h.x,.62,SZ+.2,h.col);
  await k.move(copy,[X(i),.65,VZ+.5],260,1);
  const bad=c.b<2&&h.col!==who(i);
  k.tint(v.ring.m,bad?C.red:C.green);if(bad){k.shake(v.p);k.shake(copy)}
 }
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{const need=s.v===0?'language':'account',who=['French and German visitors','Ann and Ben'][c.b];
  if(c.a===2)return 'Every tracking code went into the key, so the six requests made six entries. No copy was ever reused.';
  if(c.b===2)return 'Here the page is the same for everyone, so one copy was enough. The task has pages that differ by '+need+'.';
  if(c.a===0)return 'The key was the address only, so '+who+' shared one copy. Half of the requests got a page built for someone else.';
  return 'The key kept the pages apart, but they differ by '+(c.b?'account':'language')+' here. The task is about '+(s.v===0?'alternating languages':'signed-in accounts')+'.';},
 break:(s,c)=>c.a===2?'The tracking code was part of the key, so six identical replies were stored as six entries. Nothing was reused.'
  :c.a===0?'The replies here differ by '+(c.b?'account':'language')+', yet all shared one copy. Some got the wrong page. The task has identical replies.'
  :'The replies here differ by '+(c.b?'account':'language')+', so the cache kept two copies. The task has six identical replies that can share one.',
};
