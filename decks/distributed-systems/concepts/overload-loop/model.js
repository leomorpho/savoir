// The overload model: a server does 3 requests a step, callers send 2. A spike passes; does the server recover?
import {C} from '../../../../cards/stage.js';
export const STEPS=20,SPIKE=5,size={small:10,big:24};
export const holds={tiny:3,short:9,long:Infinity};
const CAN=3,PATIENCE=3,TRIES=4;   // a caller waits 3 steps; with retries it sends the same thing up to 4 times
export function sim({retry,old,line,spike='big'}){
 const room=holds[line],q=[],callers=[],steps=[];let wasted=0,refused=0,n=0;
 for(let t=0;t<STEPS;t++){
  const sends=[],s={sent:[],served:[],dropped:[]};
  for(const c of callers)if(!c.done&&c.due===t&&retry&&c.tries<TRIES)sends.push(c);
  const fresh=2+(t===1?5:0)+(t===SPIKE?size[spike]:0);   // a small bunch at step 1, the spike at step 5
  for(let i=0;i<fresh;i++){const c={tries:0,born:t,lost:t===0&&i===0};callers.push(c);sends.push(c)}
  for(const c of sends){
   const e={id:n++,again:c.tries>0,refused:q.length>=room};c.tries++;c.due=t+(e.refused?1:PATIENCE);s.sent.push(e);
   if(e.refused){if(t<SPIKE)refused++}else q.push({c,t,id:e.id});
  }
  for(let left=CAN;left&&q.length;){
   const r=q.shift();
   if(old==='drop'&&t-r.t>=PATIENCE){s.dropped.push(r.id);continue}
   left--;let ok=t-r.t<PATIENCE&&!r.c.done;
   if(ok&&r.c.lost){r.c.lost=false;ok=false;s.served.push({id:r.id,ok,lost:true});continue}   // the answer gets lost on the way
   if(ok)r.c.done=true;else wasted++;
   s.served.push({id:r.id,ok});
  }
  s.queue=q.map(r=>r.id);s.stale=q.filter(r=>t-r.t>=PATIENCE-1).map(r=>r.id);steps.push(s);
 }
 const late=steps.slice(-5).reduce((a,s)=>a+s.served.filter(x=>x.ok).length,0);
 // useful answers in the last five steps: callers send 10 new requests in that time
 return {steps,late,recovered:late>=10,dead:late===0,wasted,refused,line:q.length,first:callers[0].done===true};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const start=s=>({retry:true,old:'all',line:'long',spike:'big',lock:'',...s});
const back={t:'users get answers again after the spike',ok:c=>sim(c).recovered};
export const tasks={
 fix:{
  make(r){const kind=pick(r,['loss','server','callers']),spike=pick(r,['big','small']);
   return start({kind,spike,lock:{loss:'',server:'line',callers:'old'}[kind]})},
  q:s=>({loss:'A spike is coming. Set it up so that:',server:'The line cannot be limited. Set it up so that:',callers:'The server cannot skip old requests. Set it up so that:'})[s.kind],
  goals:[
   {t:'users get answers again after the spike',ok:c=>sim(c).recovered},
   {t:'a reply lost on the way is asked for again',ok:c=>sim(c).first},
   {t:'the small bunch before the spike is not refused',ok:c=>!sim(c).refused}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({retry:true,old:s.kind==='callers'?'all':'drop',line:s.kind==='callers'?'short':'long'}),
  why:s=>(s.kind==='callers'?'A line of 9 is what the server clears before callers give up, so nothing in it goes stale. A line of 3 would refuse even the small bunch.'
    :'Skipping requests whose caller has given up means every step goes to someone still waiting.')+' Retries stay, so a lost reply is asked for again.',
  real:'Pass a deadline with each request and check it before starting work, or keep the line no longer than you can clear in time. Limit retries as well.'},
 stuck:{
  make(r){const kind=pick(r,['small','noretry','big']);
   return start({kind,spike:kind==='small'?'small':'big',lock:kind==='noretry'?'retry':'',retry:kind!=='noretry',old:'drop',line:'short'})},
  q:s=>({small:'Make even a small spike leave users with no answers at all, long after it.',noretry:'Callers never retry. Still make users get no answers long after the spike.',big:'Make users get no answers at all, long after a big spike.'})[s.kind],
  solved:(s,c)=>sim(c).dead,
  answer:s=>({retry:s.kind!=='noretry',old:'all',line:'long'}),
  why:s=>s.kind==='noretry'?'Without retries the pile does drain, but only one request a step. Until then every answer goes to a caller who left long ago.'
   :'Requests wait so long that callers give up and send them again. The server works through the abandoned copies, so the new ones are late too. The loop now makes its own load.',
  real:'This is why a service can stay down after traffic is normal again. Restarting or holding back traffic empties the line and breaks the loop.'},
};
export const figures={
 loop:{retry:true,old:'all',line:'long',spike:'small',lock:''},
};
export const button='Send the spike';
import {steps,choices,toggle,editable} from '../../../../cards/steps.js';
export const settings=(s,o)=>editable([
 toggle('retry','Callers','No retry','Retry'),choices('old','Server',{all:'Does all',drop:'Skips old'}),choices('line','Line limit',{long:'None',short:'9',tiny:'3'})
],s.lock,o);
// The line is redrawn at every step. Below it, one column a step shows which answers were still wanted.
export function timeline(g,c){
 const r=sim(c),x=t=>-4.6+t*.485,Z=3.2,SHOWN=72;
 for(const [px,pz] of [[-4.9,-3.4],[-4.3,-2.3],[-4.9,-1.2]])g.person(px,pz,c.retry?C.blue:C.mute);
 const server=g.rack(4.2,-2.2,C.blue,{w:1.5});g.label('Callers',-4.4,0,.1);g.label('Server',4.2,0,-.7);
 g.slab(0,Z,9.9,1,C.mist,.12);g.label('Spike',x(SPIKE),0,4.2);g.label('Answers: green in time, red too late',0,0,5.3);
 const count=g.label('0 in line',-.4,0,.6);let line=[];
 const events=r.steps.map((e,t)=>a=>{
  line.forEach(g.remove);const stale=new Set(e.stale);
  line=e.queue.slice(0,SHOWN).map((id,n)=>g.slab(2.6-(n%12)*.48,-3.4+Math.floor(n/12)*.62,.38,.46,stale.has(id)?C.off:C.sky,.38));
  count.set(e.queue.length+' in line',e.queue.length>9?'bad':'');
  e.served.forEach((s,i)=>{const b=g.group(x(t),.12+i*.42,Z);g.box(b,.38,.38,.6,.06,g.mat(s.ok?C.green:C.red),0,.19,0)});
  if(a&&t===SPIKE)g.shake(server);
  const ok=e.served.filter(s=>s.ok).length,again=e.sent.filter(s=>s.again).length,no=e.sent.filter(s=>s.refused).length;
  return t===SPIKE?'The spike: '+size[c.spike||'big']+' extra requests at once.'+(no?' '+no+' are refused.':'')
   :ok+' of '+e.served.length+' answers came in time.'+(again?' '+again+' callers ask again.':e.dropped.length?' '+e.dropped.length+' old requests were skipped.':e.stale.length?' Grey callers have given up.':'');
 });
 events.push(()=>r.recovered?'The spike is over, and users get answers again.':r.dead?'The spike is long over, yet every answer still comes too late.':'The spike is long over, but only some answers come in time.');
 return steps(r,r.recovered,'The server handles 3 requests a step, and 2 arrive. Then a spike comes.',events,480);
}
