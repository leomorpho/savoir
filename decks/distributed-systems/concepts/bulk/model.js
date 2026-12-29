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
   return {kind:'fix',risky,vital:one?others:[a],hang:risky[0],own:-1,timeout:false,busy:-1}},
  q:s=>list(s.risky).replace(' and ',' or ')+' may hang. '+list(s.vital)+' must keep working. Set it up so that:',
  goals:[
   {t:'what must keep working never loses a request',ok:holds},
   {t:'a service that hung works again after the hang ends',ok:returns}],
  solved:(s,c)=>holds(c)&&returns(c),
  answer:s=>({own:s.risky.length===1?s.risky[0]:s.vital[0],timeout:true,hang:s.hang}),
  why:s=>(s.risky.length===1?'Only one service may hang, so give it its own pool: it can fill 2 workers and no more.':'Two services may hang, so give '+names[s.vital[0]]+' its own pool. Whatever fills the shared one cannot touch it.')+' The timeout frees stuck workers, so the service comes back.',
  real:'Separate connection or thread pools per dependency are how one broken partner stays one broken feature. Each call still needs a timeout.'},
 find:{
  make(r){const culprit=Math.floor(r()*3),busy=pick(r,[0,1,2].filter(i=>i!==culprit));return {kind:'find',culprit,busy,hang:culprit,own:-1,timeout:false,ends:TICKS,hidden:true,risky:[culprit],vital:[0,1,2].filter(i=>i!==culprit)}},
  q:()=>'Requests are being lost and all workers are taken. Run it, then tap the service that causes it.',
  solved:(s,c)=>c.pick===s.culprit,
  answer:s=>({pick:s.culprit,hang:s.culprit}),
  why:s=>names[s.culprit]+' never answers, so every call keeps its worker. '+names[s.busy]+' gets the most calls, but each one comes back and frees the worker.',
  real:'Look for calls that go out and never come back, not for the dependency with the most traffic.'},
};
export const figures={
 pool:{own:-1,timeout:false,hang:0,busy:-1,risky:[0,1,2],vital:[0,1,2]},
};
export const button='Start the traffic';
export function result(r,s,opts,span){
 if(!r)return span('dim',s.hidden&&!opts.open?'Start, and watch which calls never return':'Tap a service, the own pool or the clock');
 const vital=r.vital||[0,1,2],down=r.lost.filter(i=>vital.includes(i));
 return span(r.stuck>2?'many':'','<b>'+r.stuck+'</b> stuck for good')+(r.done&&!s.hidden?span('',names[r.hang]+(r.back?' came back':' stays down')):'')
  +(r.done?span(down.length?'bad':'good',down.length?'✗ '+list(down)+' lost requests':vital.length>1?'✓ The others never stopped':'✓ '+names[vital[0]]+' never stopped'):'');
}
const WAIT='#aab2c0',STUCK='#4a5264';
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const X=[-3.5,0,3.5],RZ=-3.3,WZ=-.5,SZ=2.6,cfg={own:s.own,timeout:s.timeout,hang:s.hang,pick:s.pick,busy:s.busy,ends:s.ends},hidden=s.hidden&&!open;
 let id=0,made=[];
 const nodes=X.map(x=>g.rack(x,RZ,'#aebfe8'));
 g.slab(-1.45,WZ,6.9,1.5,'#aab5c8',.14);
 const pool=g.slab(3.65,WZ,2.6,1.5,'#aab5c8',.14);
 const men=[0,1,2,3,4,5].map(i=>g.person(0,WZ,WAIT));
 const spot=w=>cfg.own>=0&&w>3?3.05+(w-4)*1.2:-4.35+w*1.16;
 X.forEach(x=>g.slab(x,SZ,3.1,.7,'#aab5c8',.1));
 g.disc(-4.15,0,4.4,.78,.1,'#8a94a6');
 const clock=g.disc(-4.15,.1,4.4,.64,.1,'#ffffff'),hand=g.box(clock,.09,.06,.5,.02,g.mat(C.dark),0,.24,-.18);
 g.label('Answers over time',1.6,0,3.75,'name');
 const pills=X.map(x=>g.label('',x,2.85,RZ,'')),own=g.label('',3.65,0,.65,''),shared=g.label('',-2,0,.85,'name'),timer=g.label('',-1.85,0,4.5,'');
 function paint(){
  pills.forEach((p,i)=>{
   const mark=hidden?cfg.pick===i:cfg.hang===i,can=hidden||s.kind!=='fix'||s.risky.includes(i)&&s.risky.length>1;
   p.set(names[i]+'<i>'+(hidden?(mark?'suspect':'?'):mark?'hangs':'answers')+'</i>','pill '+(mark?(hidden?'btn blue':'bad'+(can?' btn':'')):can?'btn':''));
   nodes[i].face.color.set(mark&&!hidden?'#343b48':'#aebfe8');nodes[i].lamp(mark&&!hidden?'bad':'ok');
  });
  own.set('Own pool<i>'+(cfg.own<0?'nobody':names[cfg.own])+'</i>','pill '+(hidden?'off':'btn'+(cfg.own<0?'':' blue')));
  timer.set('Timeout<i>'+(cfg.timeout?'5 seconds':'none')+'</i>','pill '+(hidden?'off':'btn'+(cfg.timeout?' blue':'')));
  shared.set('Shared: '+(cfg.own<0?6:4)+' workers');hand.visible=cfg.timeout;pool.m.color.set(cfg.own<0?'#aab5c8':'#8fb0ff');
  men.forEach((m,w)=>{m.position.x=spot(w);m.scale.setScalar(.8)});
 }
 function clear(){id++;made.forEach(g.remove);made=[];men.forEach(m=>m.m.color.set(WAIT));ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 const add=o=>{made.push(o);return o};
 async function run(){
  clear();
  const me=id,r=sim(cfg),ms=330,line=[],facts=()=>({stuck:men.filter(m=>m.m.color.getHexString()===STUCK.slice(1)).length,lost:r.lost,vital:s.vital,back:r.back,hang:cfg.hang});
  const tile=(i,n,ok)=>{const many=r.got[i].length,w=2.9/many;add(g.box(g.group(X[i]-1.45+w*(n+.5),.1,SZ),w*.82,.3,.55,.03,g.mat(ok?C.green:C.red),0,.15,0))};
  for(let t=0;t<TICKS;t++){
   const e=r.steps[t];
   for(const {w} of e.freed)if(line[w]){g.remove(line[w]);line[w]=null;men[w].m.color.set(WAIT)}
   for(const c of e.calls){
    if(c.w===undefined){tile(c.i,c.nth,false);continue}
    const from=[spot(c.w),1.55,WZ],ball=add(g.ball(...from,C.white,.17));
    if(c.stuck){
     men[c.w].m.color.set(STUCK);line[c.w]=add(g.link([from[0],WZ-.3],[X[c.i]+(c.w-2.5)*.22,RZ+.8],'#4a5264',.09));
     g.move(ball,[X[c.i]+(c.w-2.5)*.22,.35,RZ+1],ms*.8,.7).then(()=>g.remove(ball),()=>{});tile(c.i,c.nth,false);
    }else g.move(ball,[X[c.i],1,RZ+.9],ms*.4,.6).then(()=>g.move(ball,from,ms*.4,.6)).then(()=>{g.remove(ball);tile(c.i,c.nth,true)},()=>{});
   }
   if(t===BACK&&!hidden&&cfg.ends===undefined){nodes[cfg.hang].lamp('ok');g.tint(nodes[cfg.hang].face,'#aebfe8');pills[cfg.hang].set(names[cfg.hang]+'<i>back again</i>','pill green')}
   ui.out(facts());
   await g.wait(t===BACK?ms*2:ms);if(me!==id)return;
  }
  ui.out({...facts(),done:true});onSent({...cfg},r);
 }
 const change=()=>{onChange({...cfg})};
 X.forEach((x,i)=>{
  if(!hidden&&s.kind==='fix'&&!(s.risky.length>1&&s.risky.includes(i)))return;
  g.button(x,1.1,RZ,2.5,3.2,names[i],()=>{
   if(hidden){cfg.pick=cfg.pick===i?undefined:i;paint()}else{cfg.hang=i;clear();paint()}
   change();g.hop(nodes[i]);
  });
 });
 if(!hidden){
  g.button(3.65,.8,WZ+.3,2.8,2.6,'Own pool',()=>{cfg.own=(cfg.own+2)%4-1;clear();paint();change();g.hop(pool)});
  g.button(-3.2,.2,4.4,3.6,1.5,'Timeout',()=>{cfg.timeout=!cfg.timeout;clear();paint();change();g.hop(clock)});
 }
 set({});
 return {set,run};
}
