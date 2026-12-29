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
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap callers, line or server, then run');
 return span(r.line>6?'many':'','<b>'+r.line+'</b> in line')+span('','<b>'+r.wasted+'</b> wasted')
  +(r.recovered===undefined?'':span(r.recovered?'good':'bad',r.recovered?'✓ Answers are back':'✗ Still swamped'));
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={retry:s.retry,old:s.old,line:s.line,spike:s.spike,kind:s.kind};
 let id=0,made=[];
 const people=[[-4.5,-2.4],[-3.75,-1.6],[-4.6,-.9]].map(([x,z])=>g.person(x,z,'#aab2c0'));
 g.slab(-.15,-1.45,5.5,2.1,'#aab5c8',.14);
 const server=g.rack(3.9,-1.6,'#aebfe8',{w:1.5});
 const gate=g.group(-.45,0,-1.45);g.box(gate,.14,.62,2.2,.04,g.mat(C.blue),0,.4,0);
 const CX=t=>-4.45+t*.47,CZ=2;
 g.slab(0,CZ,9.8,1,'#aab5c8',.12);
 g.box(g.group(CX(SPIKE),0,CZ),.44,.04,1.25,.01,g.mat(C.gold),0,.14,0);
 g.label('Spike',CX(SPIKE),0,3.2,'name');
 g.label('Columns: green answer used, red not<i>Grey in line: caller gave up</i>',0,0,4.45,'name');
 const tags={retry:g.label('',-3.9,2.75,-2.1,''),line:g.label('',0,2.3,-2.4,''),old:g.label('',3.8,2.95,-1.6,'')};
 const hit={retry:[-4.1,.9,-1.5,2.1,3.6],line:[-.1,.9,-1.5,5,2.6],old:[3.9,1.2,-1.6,2.2,3.4]};
 function paint(n){
  const text={retry:'Callers<i>'+(cfg.retry?'retry':'don’t retry')+'</i>',line:'Line<i>'+(cfg.line==='long'?'no limit':'holds '+holds[cfg.line])+(n===undefined?'':', '+n+' in it')+'</i>',
   old:'Server<i>'+(cfg.old==='drop'?'skips old ones':'works on all')+'</i>'};
  for(const key in tags){const locked=s.lock===key&&!open;tags[key].set(text[key],'pill '+(locked?'off':'btn'))}
  gate.visible=cfg.line!=='long';gate.position.x=2.3-(Math.min(holds[cfg.line],12)-.5)*.46;
  server.face.color.set(cfg.old==='drop'?C.blue:'#aebfe8');people.forEach(p=>p.m.color.set(cfg.retry?C.blue:'#aab2c0'));
 }
 function clear(){id++;made.forEach(g.remove);made=[];ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 // where the n-th request in line stands: front of the line is next to the server
 const spot=n=>[2.3-(n%12)*.46,.36+Math.floor(n/36)*.45,-.85-(Math.floor(n/12)%3)*.6];
 function block(x,y,z,c,d=.38){const b=g.group(x,y,z);made.push(b);g.box(b,d,d,d,.08,b.m=g.mat(c),0,0,0);return b}
 async function run(){
  clear();
  const me=id,r=sim(cfg),blocks=new Map(),ms=270;let wasted=0;
  const gone=(b,to,c,time)=>{if(c)b.m.color.set(c);g.move(b,to,time,.6).then(()=>g.remove(b),()=>{})};
  for(let t=0;t<r.steps.length;t++){
   const e=r.steps[t];
   e.sent.forEach((x,i)=>{const b=block(-3.9,1,-1.5,x.again?'#7f9cf0':C.white);
    if(x.refused){if(i<8)g.move(b,[-1.1,1,-.4],ms*.5,.4).then(()=>gone(b,[-3.9,.4,-.4],C.red,ms*.6),()=>{});else g.remove(b)}else blocks.set(x.id,b)});
   for(const x of e.served){const b=blocks.get(x.id);blocks.delete(x.id);if(b)gone(b,[3.9,1,-.9],x.ok?C.green:C.red,ms*.8)}
   for(const x of e.dropped){const b=blocks.get(x);blocks.delete(x);if(b)gone(b,[b.position.x,-.5,b.position.z],'#596273',ms*.7)}
   e.queue.forEach((x,n)=>{const b=blocks.get(x);b.visible=n<72;g.move(b,spot(n),ms*.75)});
   for(const x of e.stale)blocks.get(x).m.color.set('#596273');
   paint(e.queue.length);
   e.served.forEach((x,i)=>{const c=block(CX(t),.34+i*.42,CZ,x.ok?C.green:C.red);wasted+=!x.ok&&!x.lost;g.tween(ms*.7,q=>c.scale.setScalar(.2+.8*q))});
   ui.out({line:e.queue.length,wasted});
   await g.wait(t===SPIKE||t===SPIKE+PATIENCE?ms*2.4:ms);if(me!==id)return;
  }
  ui.out({line:r.line,wasted:r.wasted,recovered:r.recovered});onSent({...cfg},r);
 }
 const cycle={retry:[true,false],line:['long','short','tiny'],old:['all','drop']},names={retry:'Callers',line:'Line',old:'Server'};
 for(const key in hit){
  if(s.lock===key&&!open)continue;
  g.button(...hit[key],names[key],()=>{const c=cycle[key];cfg[key]=c[(c.indexOf(cfg[key])+1)%c.length];clear();paint();onChange({...cfg});
   if(key==='retry')people.forEach(g.hop);else g.hop(key==='old'?server:gate)});
 }
 set({});
 return {set,run};
}
