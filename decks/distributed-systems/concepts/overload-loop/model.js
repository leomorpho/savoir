// The overload model: a server does 3 requests a step, callers send 2. A spike passes; does the server recover?
import {C} from '../../../../cards/stage.js';
import {steps,choices,toggle,shown} from '../../../../cards/steps.js';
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
const start=s=>({retry:true,old:'all',line:'long',spike:'big',...s});
function fixed(c){
 if(c.task==='stuck')return {...c,retry:c.kind!=='noretry'};
 if(c.kind==='loss')return {...c,retry:true};
 if(c.kind==='server')return {...c,line:'long'};
 if(c.kind==='callers')return {...c,old:'all'};
 return c;
}
export const tasks={
 fix:{
  make(r){const kind=pick(r,['loss','server','callers']),spike=pick(r,['big','small']);
   const show={loss:['old','line'],server:['retry','old'],callers:['retry','line']}[kind];
   return start({task:'fix',kind,spike,show})},
  q:s=>({loss:'Callers always retry. Set it up so that:',server:'The line has no limit. Set it up so that:',callers:'The server serves old requests too. Set it up so that:'})[s.kind],
  goals:[
   {t:'users get answers again after the spike',ok:c=>sim(fixed(c)).recovered},
   {t:'the caller whose first reply was lost gets an answer',ok:c=>sim(fixed(c)).first},
   {t:'the small bunch before the spike is not refused',ok:c=>!sim(fixed(c)).refused}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({loss:{old:'drop',line:'long'},server:{retry:true,old:'drop'},callers:{retry:true,line:'short'}})[s.kind],
  why:s=>(s.kind==='callers'?'Set <kbd>Line limit</kbd> to <kbd>9</kbd> so queued requests get served before callers give up. A limit of 3 turns some callers away even before the spike.'
    :'Set <kbd>Server</kbd> to <kbd>Skips old</kbd> so it can spend its time on callers who are still waiting.')+' A retry gets another answer when the first reply is lost.',
  real:'Pass a deadline with each request and check it before starting work, or keep the line no longer than you can clear in time. Limit retries as well.'},
 stuck:{
  make(r){const kind=pick(r,['small','noretry','big']);
   return start({task:'stuck',kind,spike:kind==='small'?'small':'big',retry:kind!=='noretry',old:'drop',line:'short',show:['old','line']})},
  q:s=>({small:'Callers retry after a small spike.',noretry:'Callers never retry after a big spike.',big:'Callers retry after a big spike.'})[s.kind]+' Make every answer come too late in the last five steps.',
  solved:(s,c)=>sim(fixed(c)).dead,
  answer:()=>({old:'all',line:'long'}),
  why:s=>'With <kbd>Line limit</kbd> set to <kbd>None</kbd> and <kbd>Server</kbd> set to <kbd>Does all</kbd>, the server keeps working on requests nobody is waiting for. '+(s.kind==='noretry'?
   'The line shrinks by one each step, but answers still come back late.':'Retries add even more work, so new requests wait too long too.'),
  real:'This is why a service can stay down after traffic is normal again. Restarting or holding back traffic empties the line and breaks the loop.'},
};
export const figures={
 loop:{retry:true,old:'all',line:'long',spike:'small',show:['retry']},
 escape:{retry:true,old:'all',line:'long',spike:'small',show:['line']},
};
export const button='Send the spike';
export const settings=s=>shown([
 toggle('retry','Callers','No retry','Retry'),choices('old','Server',{all:'Does all',drop:'Skips old'}),choices('line','Line limit',{long:'None',short:'9',tiny:'3'})
],s);
// The line is redrawn at every step. Below it, one column a step shows which answers were still wanted.
export function timeline(g,c){
 c=fixed(c);
 const r=sim(c),limiting=c.show.includes('line')&&!c.task,x=t=>-4.6+t*.485,Z=3.2,SHOWN=72;
 for(const [px,pz] of [[-4.9,-3.4],[-4.3,-2.3],[-4.9,-1.2]])g.person(px,pz,c.retry?C.blue:C.mute);
 const server=g.rack(4.2,-2.2,C.blue,{w:1.5});g.label('Callers',-4.4,0,.1);g.label('Server',4.2,0,-.7);
 g.slab(0,Z,9.9,1,C.mist,.12);g.label('Spike',x(SPIKE),0,4.2);g.label('Answers: green received, red missed',0,0,5.3);
 const count=g.label('0 in line',-.4,0,.6);let line=[];
 const events=r.steps.map((e,t)=>a=>{
  line.forEach(g.remove);const stale=new Set(e.stale);
  line=e.queue.slice(0,SHOWN).map((id,n)=>g.slab(2.6-(n%12)*.48,-3.4+Math.floor(n/12)*.62,.38,.46,stale.has(id)?C.off:C.sky,.38));
  count.set(e.queue.length+' in line',e.queue.length>9?'bad':'');
  e.served.forEach((s,i)=>{const b=g.group(x(t),.12+i*.42,Z);g.box(b,.38,.38,.6,.06,g.mat(s.ok?C.green:C.red),0,.19,0)});
  if(a&&t===SPIKE)g.shake(server);
  const ok=e.served.filter(s=>s.ok).length,again=e.sent.filter(s=>s.again).length,no=e.sent.filter(s=>s.refused).length;
  if(t===SPIKE)return size[c.spike]+' extra requests arrive at once.'+(no?' '+no+' are refused.':'');
  const answers=ok+' of '+e.served.length+' answers came in time.';
  if(e.served.some(s=>s.lost))return answers+' One reply was lost on the way.';
  if(no)return answers+' The server refused '+no+' requests.';
  if(e.dropped.length)return answers+' The server skipped '+e.dropped.length+' old requests.';
  if(again)return answers+' Callers sent '+again+' retries.';
  return answers+(e.stale.length?' Grey requests cannot finish in time.':'');
 });
 events.push(()=>{
  if(c.task==='fix'){
   if(r.recovered&&!r.first)return 'Users got answers again after the spike. The caller whose first reply was lost never got an answer.';
   if(r.recovered&&r.refused)return 'Users got answers again after the spike. Some requests were refused before it.';
   if(r.recovered)return 'Users got answers again after the spike. The caller got another answer and the small bunch got into the line.';
  }
  if(r.dead)return 'The spike is long over. Every answer in the last five steps came too late.';
  if(r.recovered)return 'Users got answers again after the spike.'+(r.refused?' Some requests were refused before it.':'');
  return 'The spike is long over, but only some answers come in time.';
 });
 const first=c.task==='fix'?'A '+c.spike+' spike is coming. One reply is lost before it.'
  :c.task==='stuck'?'Callers '+(c.retry?'retry':'never retry')+' and there is a '+c.spike+' spike. Watch the final five steps.'
   :c.show.includes('retry')?'The line can grow without limit and the server keeps old requests. Can it recover from a small spike?'
    :'Callers retry and the server keeps old requests. Can a shorter line help it recover without refusing the small bunch?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.recovered&&(!limiting||!r.refused),first,events,480);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 fix:(s,c)=>{
  const k=fixed(c),r=sim(k);
  if(!r.recovered)return '';
  if(!r.first)return 'Callers never retry, so the caller whose reply was lost got nothing.'+(r.refused?' The line of 3 also turned people away before the spike.':' The later recovery did not help that caller.');
  return r.refused?'The line holds only 3, so people in the small bunch before the spike were turned away. That ordinary bunch had to get in.':'';
 },
 stuck:(s,c)=>{
  const k=fixed(c);
  if(!sim(k).recovered)return '';
  if(k.old==='all')return 'The short line turned extra requests away, so nobody in it waited long. After the spike, answers came in time again.';
  return k.line==='long'?'The server skipped requests whose callers had given up, so its time went to people still waiting. Answers came in time again.'
   :'The server skipped old requests and kept the line short. Both help it recover, so answers came in time again.';
 },
};
