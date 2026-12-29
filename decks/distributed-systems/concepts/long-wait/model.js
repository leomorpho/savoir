// Waiting orders: held by a busy worker, or saved as a record. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
// mode = memory | saved, workers = 1..3 with 2 places each, waits = orders that need a yes, restart = a deploy during the wait
export function week({mode,workers,waits,restart}){
 const places=2*workers,held=mode==='memory'?Math.min(waits,places):0;
 const stuck=held>=places,lost=restart?held:0;
 return {places,held,stuck,lost,ok:!stuck&&!lost};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const fewest=s=>s.lock.includes('mode')?s.waits/2+1:1;
export const tasks={
 fix:{
  make(r){const waits=pick(r,[2,4]);return pick(r,[
   {lock:['waits','restart'],mode:'memory',workers:3,waits,restart:true},
   {lock:['mode','waits'],mode:'memory',workers:1,waits,restart:true}])},
  q:s=>s.lock.includes('mode')?'The program can only wait in memory. '+s.waits+' orders need a yes this week. Set it up so that:':'A deploy must happen this week, while '+s.waits+' orders wait for a yes. Set it up so that:',
  goals:[
   {t:'new orders find a free place',ok:c=>!week(c).stuck},
   {t:'no waiting order is forgotten',ok:c=>!week(c).lost},
   {t:'you run as few workers as will do',ok:c=>c.workers===fewest(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.lock.includes('mode')?{workers:fewest(s),restart:false}:{mode:'saved',workers:1},
  why:s=>s.lock.includes('mode')
   ?'Each waiting order holds a place, so '+s.waits+' waits need '+fewest(s)+' workers to leave a place free. A deploy would wipe those waits, so it has to be put off until they end.'
   :'A saved record holds no place, so one worker is enough for new orders. The deploy restarts the worker, but the records stay where they are and are loaded when the yes arrives.',
  real:'Approvals, payment deadlines and reminders often take days. A wait kept in a sleeping program forces you to choose between deploying and keeping the wait.'},
 break:{
  make(r){const waits=pick(r,[2,4]);return pick(r,[
   {want:'lost',lock:['waits'],mode:'saved',workers:1,waits,restart:false},
   {want:'stuck',lock:['workers','restart'],mode:'saved',workers:pick(r,[1,2]),waits:2,restart:false}])},
  q:s=>s.want==='lost'?'Make it go wrong: a waiting order is forgotten, although new orders still get through.':'Make it go wrong without any restart: new orders find no free place.',
  solved:(s,c)=>{const w=week(c);return s.want==='lost'?w.lost>0&&!w.stuck:w.stuck&&!w.lost},
  answer:s=>s.want==='lost'?{mode:'memory',workers:s.waits/2+1,restart:true}:{mode:'memory',waits:2*s.workers},
  why:s=>s.want==='lost'
   ?'A wait in memory ends with the program. There were enough workers for new orders, but the deploy wiped the waits and nothing else knew about them.'
   :'A waiting program does nothing, yet it keeps its place. Once the waits fill all '+2*s.workers+' places, new orders cannot start, although no computing is going on.',
  real:'This looks like a full system with idle machines. A wait that holds a thread, a process or a slot uses something others could have used.'},
};
export const figures={
 sleep:{mode:'memory',workers:2,waits:4,restart:false},
 deploy:{mode:'memory',workers:3,waits:2,restart:true},
};
export const button='Run the week';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the shelf, a worker, the manager or Deploy');
 if(r.done===undefined)return span('','<b>'+r.held+'</b> of '+r.places+' places held by waiting');
 return span(r.held?'many':'','<b>'+r.held+'</b> of '+r.places+' places held')
  +(r.lost&&r.stuck?span('many','New orders had no place'):'')
  +span(r.ok?'good':'bad',r.lost?'✗ '+r.lost+' orders forgotten':r.stuck?'✗ New orders stuck':'✓ All shipped');
}
const WX=[-2.9,-.3,2.3],PALE='#e8ebf2',NEW='#9fb0c9';
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={mode:s.mode,workers:s.workers,waits:s.waits,restart:s.restart},locked=k=>!open&&(s.lock||[]).includes(k);
 let id=0,things=[];
 const shelf=g.slab(-1.6,-3.5,5.4,.8,'#b9a58c',1.35);
 const racks=WX.map(x=>g.rack(x,-2.05,C.blue,{w:1.7,n:1}));
 const desks=WX.map(x=>{const d=g.slab(x,-.4,2.3,1.35);for(const k of [-1,1])g.box(d,.95,.06,.95,.03,g.mat('#ffffff'),k*.55,.24,0);return d});
 const boss=g.person(4.5,-2,'#8a94a6');
 const dep=g.slab(4.2,2.25,1.5,1,'#8a94a6',.4),knob=g.disc(4.2,.4,2.25,.28,.3,'#ffffff');
 const tag=(x,y,z)=>g.label('',x,y,z,'');
 const lf=tag(1,0,2.75),lw=tag(-2.1,.2,1.35),lm=tag(.1,2.5,-3.5),la=tag(4.05,2.8,-2),ld=tag(4.2,.2,3.25);
 g.label('New orders',-3.9,.1,3.95);
 const cls=(k,on)=>'pill '+(locked(k)?'off':'btn'+(on?' blue':''));
 const copy=()=>({...cfg});
 function paint(){
  racks.forEach((r,i)=>{r.visible=desks[i].visible=i<cfg.workers});
  lw.set(cfg.workers+(cfg.workers>1?' workers':' worker')+'<i>2 places each</i>',cls('workers'));
  lm.set('Waits kept<i>'+(cfg.mode==='saved'?'as records':'in memory')+'</i>',cls('mode',cfg.mode==='saved'));
  shelf.m.color.set(cfg.mode==='saved'?'#b9a58c':'#d5d9e0');
  la.set('Manager<i>'+cfg.waits+' to approve</i>',cls('waits'));
  ld.set('Deploy<i>'+(cfg.restart?'restarts workers':'not this week')+'</i>',cls('restart',cfg.restart));
  knob.m.color.set(cfg.restart?C.blue:'#ffffff');
 }
 function clear(){id++;lf.set('','none');things.forEach(g.remove);things=[];racks.forEach(r=>{r.lamp('ok');r.face.color.set(C.blue)});ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 const block=(x,y,z,c,w=.7)=>{const b=g.group(x,y,z);g.box(b,w,.62,w,.12,b.m=g.mat(c),0,.31,0);things.push(b);return b};
 const order=(x,y,z)=>{const b=block(x,y,z,PALE);g.box(b,.46,.04,.56,.02,g.mat('#ffffff'),0,.65,0);g.box(b,.3,.02,.07,.01,g.mat('#8a94a6'),0,.68,-.1);g.box(b,.3,.02,.07,.01,g.mat('#8a94a6'),0,.68,.1);return b};
 const record=(x,y,z)=>{const b=g.group(x,y,z);g.box(b,.66,.85,.14,.05,b.m=g.mat('#ffffff'),0,.42,0);for(const k of [0,1,2])g.box(b,.42,.07,.02,.01,g.mat('#8a94a6'),0,.25+k*.2,.08);things.push(b);return b};
 const pad=i=>[WX[i>>1]+(i%2?.55:-.55),.28,-.4];
 async function run(){
  clear();
  const me=id,c=copy(),r=week(c),live=()=>me===id;
  const places=[...Array(r.places)].map(()=>null),waits=[],line=[];
  const go=async(o,to,ms=300,arc=.8)=>{await g.move(o,to,ms,arc);return live()};
  const ship=async o=>{g.tint(o.m,C.green,150);const n=done++;return go(o,[4.2+(n%2)*.75,.05,.15+(n>>1)*.72],330,1)};
  let done=0;
  // the orders that need a yes arrive
  for(let i=0;i<c.waits;i++){
   const b=order(-5,.1,1.5),p=places.indexOf(null);
   if(p<0){if(!await go(b,[-4.9,.1,1.5-(i-r.places)*.85],220))return;line.push(b);continue}
   if(!await go(b,pad(p)))return;
   if(c.mode==='memory'){places[p]=b;waits.push({b,p});ui.out({held:waits.length,places:r.places})}
   else{const rec=record(...pad(p));g.remove(b);if(!await go(rec,[-3.7+i*1.2,1.35,-3.4],320,1.2))return;waits.push({b:rec})}
  }
  await g.wait(350);if(!live())return;
  // two new, short orders
  const fresh=[0,1].map(i=>block(-4.7+i*.75,.1,2.9,NEW,.6));
  for(const b of fresh){
   const p=places.indexOf(null);
   if(p<0){g.tint(b.m,C.red,200);await g.shake(b);if(!live())return;continue}
   if(!await go(b,pad(p)))return;
   await g.wait(180);if(!live()||!await ship(b))return;
  }
  await g.wait(350);if(!live())return;
  if(c.restart){
   racks.slice(0,c.workers).forEach(x=>x.down());g.hop(knob);
   await g.wait(450);if(!live())return;
   if(c.mode==='memory'){waits.forEach((w,i)=>{g.tint(w.b.m,C.red,200);places[w.p]=null;g.move(w.b,[.25+(i%3)*.8,.05,1.55+(i/3|0)*.6],420,.9);w.gone=true});lf.set('Forgotten','bad')}
   await g.wait(800);if(!live())return;
   racks.slice(0,c.workers).forEach(x=>x.up());await g.wait(400);if(!live())return;
  }
  // the manager says yes, one order after another
  for(const w of waits){
   const ball=g.ball(4.5,2,-2,C.white,.2);things.push(ball);
   const at=c.mode==='memory'?pad(w.p):[w.b.position.x,w.b.position.y+.4,w.b.position.z];
   if(!await go(ball,[at[0],at[1]+.4,at[2]],330,1))return;
   if(w.gone){g.tint(ball.m,C.red,150);await g.wait(220);if(!live())return;g.remove(ball);continue}
   g.remove(ball);
   let b=w.b;
   if(c.mode==='saved'){
    const p=places.indexOf(null);if(!await go(b,pad(p),300,1))return;
    g.remove(b);b=order(...pad(p));await g.wait(120);if(!live())return;
   }else places[w.p]=null;
   if(!await ship(b))return;
  }
  ui.out({...r,done:true});onSent(c,r);
 }
 const tap=(k,x,y,z,w,h,name,next,hop)=>{if(!locked(k))g.button(x,y,z,w,h,name,()=>{cfg[k]=next();clear();paint();onChange(copy());g.hop(hop())})};
 tap('workers',-.3,.7,0,6.6,2.7,'Workers',()=>cfg.workers%3+1,()=>racks[0]);
 tap('mode',-.9,1.7,-3.5,6,1.9,'How waits are kept',()=>cfg.mode==='saved'?'memory':'saved',()=>shelf);
 tap('waits',4.45,1.4,-2,2.3,3.2,'Manager',()=>cfg.waits===2?4:2,()=>boss);
 tap('restart',4.2,.4,2.6,2.6,1.9,'Deploy',()=>!cfg.restart,()=>knob);
 set({});
 return {set,run};
}
