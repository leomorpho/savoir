// The bulkhead model: six workers call three services. A call to a hanging service holds its worker.
import {C} from '../../../../cards/stage.js';
export const names=['Payments','Search','Reviews'];
export const TICKS=14,BACK=7,LIMIT=5;   // the hang ends at second 7; a timeout gives up after 5
// own = the service with 2 workers of its own (-1: none), hang = the broken service, busy = gets twice the calls, ends = when the hang is over
export function sim({own,timeout,hang,busy=-1,ends=BACK}){
 const until=Array(6).fill(0),on=Array(6).fill(-1),steps=[],got=[[],[],[]];
 for(let t=0;t<TICKS;t++){
  const freed=[],calls=[];
  for(let w=0;w<6;w++)if(on[w]>=0&&until[w]<=t){freed.push({w,i:on[w]});on[w]=-1}
  for(const i of [0,1,2,busy].filter(i=>i>=0)){
   const pool=own<0?[0,1,2,3,4,5]:i===own?[4,5]:[0,1,2,3],w=pool.find(w=>on[w]<0),stuck=i===hang&&t<ends;
   got[i].push(w!==undefined&&!stuck);
   if(w!==undefined){on[w]=i;until[w]=!stuck?t+1:timeout?t+LIMIT:Infinity}
   calls.push({i,w,stuck,nth:got[i].length-1});
  }
  steps.push({freed,calls});
 }
 const lost=[0,1,2].filter(i=>i!==hang&&got[i].includes(false));
 return {steps,got,lost,back:hang<0||got[hang].slice(-2).every(Boolean),stuck:until.filter((u,w)=>on[w]===hang&&u===Infinity).length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const list=a=>a.map(i=>names[i]).join(' and ');
const holds=c=>c.risky.every(h=>{const r=sim({...c,hang:h});return c.vital.every(i=>!r.lost.includes(i))});
const returns=c=>c.risky.every(h=>sim({...c,hang:h}).back);
export const tasks={
 fix:{
  make(r){const a=Math.floor(r()*3),others=[0,1,2].filter(i=>i!==a),one=r()<.5,risky=one?[a]:others;
   return {kind:'fix',risky,vital:one?others:[a],hang:risky[0],own:-1,timeout:false,busy:-1,show:['own','timeout']}},
  q:s=>list(s.risky).replace(' and ',' or ')+' may hang. '+list(s.vital)+' must keep working. The goals check each hang on its own.',
  goals:[
   {t:'the services you must protect lose no requests',ok:holds},
   {t:'a service that hung works again after the hang ends',ok:returns}],
  solved:(s,c)=>holds(c)&&returns(c),
  answer:s=>({own:s.risky.length===1?s.risky[0]:s.vital[0],timeout:true}),
  why:s=>(s.risky.length===1?'Only one service may hang, so give it its own pool: it can fill 2 workers and no more.':'Two services may hang, so give '+names[s.vital[0]]+' its own pool. Whatever fills the shared one cannot touch it.')+' Set <kbd>Timeout</kbd> to <kbd>5 s</kbd> to free stuck workers so the service can come back.',
  real:'Separate connection or thread pools per dependency are how one broken partner stays one broken feature. Each call still needs a timeout.'},
 find:{
  make(r){const culprit=Math.floor(r()*3),busy=pick(r,[0,1,2].filter(i=>i!==culprit));return {kind:'find',culprit,busy,hang:culprit,own:-1,timeout:false,ends:TICKS,hidden:true,risky:[culprit],vital:[0,1,2].filter(i=>i!==culprit),pick:null,show:['pick']}},
  q:()=>'Requests are being lost and all workers are taken. Run the traffic, choose the service that causes it, then run again to check.',
  solved:(s,c)=>c.pick===s.culprit,
  answer:s=>({pick:s.culprit}),
  why:s=>names[s.culprit]+' never answers, so every call keeps its worker. '+names[s.busy]+' gets the most calls, but each one comes back and frees the worker.',
  real:'Look for calls that go out and never come back, not for the dependency with the most traffic.'},
};
export const figures={
 pool:{own:-1,timeout:false,hang:0,busy:-1,show:['own']},
};
export const button='Start the traffic';
import {steps,shown,toggle} from '../../../../cards/steps.js';
const three=names.map((n,i)=>[i,n]);
export const settings=s=>shown([
 ['own','Own workers',[[-1,'None'],...three]],
 ['hang','Hangs',three],
 toggle('timeout','Timeout','None','5 s'),
 ['pick','Which service?',[[null,'Choose'],...three]]
],s);
// Six workers in the middle. A line shows a call that has not come back; the strips below collect the answers.
export function timeline(g,c){
 if(c.kind==='fix')c={...c,hang:c.risky[0]};
 const r=sim(c),X=[-3.7,0,3.7],RZ=-3.3,WZ=-.3,SZ=2.9,hidden=c.hidden,own=c.own>=0,at=w=>own&&w>3?3.1+(w-4)*1.25:-4.5+w*1.15,vital=c.vital||[0,1,2],down=r.lost.filter(i=>vital.includes(i));
 const racks=X.map((x,i)=>{g.label(names[i],x,0,-6);g.slab(x,SZ,3.3,.9,C.mist,.12);return g.rack(x,RZ,!hidden&&i===c.hang?C.red:C.blue,{n:1})});
 g.slab(own?-2.78:-1.63,WZ,own?4.7:7,1.3,C.mist,.12);if(own)g.slab(3.72,WZ,2.6,1.3,C.sky,.12);
 g.label('Shared workers',own?-2.78:-1.63,0,1.1);if(own)g.label('Only '+names[c.own],3.72,0,1.1);
 g.label('Answers over time',0,0,4.2);
 const men=[0,1,2,3,4,5].map(w=>{const p=g.person(at(w),WZ,C.mute);p.scale.setScalar(.8);return p}),line=[];
 const held=()=>line.filter(Boolean).length;
 const events=r.steps.map((e,t)=>a=>{
  for(const {w} of e.freed)if(line[w]){g.remove(line[w]);line[w]=null;men[w].m.color.set(C.mute)}
  if(t===(c.ends??BACK)&&!hidden)racks[c.hang].face.color.set(C.blue);
  for(const k of e.calls){
   const ok=r.got[k.i][k.nth],w=3.2/r.got[k.i].length;
   g.slab(X[k.i]-1.6+w*(k.nth+.5),SZ,w*.8,.65,ok?C.green:C.red,.3);
   if(k.w===undefined)continue;
   if(k.stuck){men[k.w].m.color.set(C.red);line[k.w]=g.link([at(k.w),WZ-.5],[X[k.i]+(k.w-2.5)*.2,RZ+.8],C.red,.1)}
   else if(a)g.hop(men[k.w]);
  }
  const n=held();
  return t===(c.ends??BACK)&&!hidden?names[c.hang]+' can answer again. '+(n?n+' workers still wait for old calls.':'No worker is stuck.')
   :n===6?'All six workers wait for an answer. Every new request fails.':n?n+' of 6 workers wait for a call that does not come back.':'Every call comes back, so the workers stay free.';
 });
 const task=tasks[c.kind],ok=task?task.solved(c,c):!down.length&&(!c.timeout||r.back);
 events.push(()=>{
  if(hidden){
   if(ok)return names[c.hang]+' never gave a worker back and filled the pool.';
   return c.pick==null?'Every worker is taken. Which service never gave one back?'
    :names[c.pick]+' answered and freed workers. Follow the calls that never came back.';
  }
  if(down.length)return list(down)+' lost requests even though '+(down.length>1?'they were':'it was')+' healthy.';
  if(c.kind==='fix'&&!holds(c)){
   const other=c.risky.find(hang=>sim({...c,hang}).lost.some(i=>vital.includes(i)));
   return 'The services you had to protect stayed up here. They would lose requests if '+names[other]+' hung instead.';
  }
  if(r.back)return (c.kind==='fix'?'The services you had to protect':'The healthy services')+' stayed up. '+names[c.hang]+' took new calls again.';
  return 'The healthy services stayed up. '+names[c.hang]+' still has workers stuck on old calls.';
 });
 const first=hidden?'All workers share one pool, with no timeout. One service gets twice the calls and another never answers.'
  :c.kind==='fix'?names[c.hang]+' hangs for 7 s in this run.'+(c.risky.length>1?' The goals also check a hang in '+names[c.risky[1]]+' on its own.':' Watch what happens to '+list(vital)+'.')
   :names[c.hang]+' hangs for 7 s, and '+(c.timeout?'calls time out after 5 s.':'calls have no timeout.')
    +(c.busy>=0?' '+names[c.busy]+' gets twice the calls.':' Watch what happens to the other services.');
 return steps(r,ok,first,events,520);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 find:(s,c)=>c.pick==null?'No service is chosen yet. Look for the one whose calls never come back, so their workers are never free again.':'',
};
