// The two-saves model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const orders=['db','msg','outbox'],crashes=['none','first','sent'],recvs=['every','skip'];
// order = what is written first, crash = where the writer dies once, recv = what the warehouse does with a repeat
export function place({order,crash,recv}){
 const saved=order!=='msg'||crash==='none';
 const sent=order==='db'?+(crash!=='first'):order==='msg'?1:crash==='sent'?2:1;
 return {saved,sent,shipped:recv==='skip'?Math.min(1,sent):sent};
}
const all=c=>crashes.map(crash=>place({...c,crash}));
const pick=(r,a)=>a[Math.floor(r()*a.length)],next=(a,v)=>a[(a.indexOf(v)+1)%a.length];
export const tasks={
 safe:{
  make(r){const lock=pick(r,['','order','recv']);
   return {lock,order:lock==='order'?'outbox':pick(r,['db','msg']),recv:lock==='recv'?'skip':'every',crash:pick(r,crashes)}},
  q:s=>(s.lock==='order'?'The program already uses an outbox. ':s.lock==='recv'?'The warehouse already skips repeats. ':'')+'Whenever the crash comes, make sure that:',
  goals:[
   {t:'every saved order is shipped',ok:c=>all(c).every(o=>!o.saved||o.shipped)},
   {t:'nothing is shipped without a saved order',ok:c=>all(c).every(o=>o.saved||!o.shipped)},
   {t:'no order is shipped twice',ok:c=>all(c).every(o=>o.shipped<2)}],
  solved:(s,c)=>tasks.safe.goals.every(g=>g.ok(c)),
  answer:s=>({order:'outbox',recv:'skip',crash:s.crash}),
  why:()=>'The outbox saves the order and the wish to send in one step, so neither exists without the other. A crash can make the message go twice, so the warehouse must skip repeats.',
  real:'Services that change a database and announce it use an outbox, or read the database’s own change log. Either way the reader of the messages still has to cope with repeats.'},
 break:{
  make(r){const [aim,lock]=pick(r,[['ghost',''],['silent',''],['silent','recv'],['twice','order'],['twice','']]);
   return {aim,lock,order:lock==='order'?'outbox':aim==='ghost'?'db':aim==='silent'?pick(r,['msg','outbox']):pick(r,['db','msg']),recv:lock==='recv'?'skip':aim==='twice'?pick(r,recvs):'every',crash:'none'}},
  q:s=>(s.lock==='order'?'The program uses an outbox. ':s.lock==='recv'?'The warehouse skips repeats. ':'')
   +{ghost:'Make the warehouse ship an order that was never saved.',silent:'Save an order that the warehouse never hears about.',twice:'Make the warehouse ship one order twice.'}[s.aim],
  solved(s,c){const o=place(c);return s.aim==='ghost'?!o.saved&&o.shipped>0:s.aim==='silent'?o.saved&&!o.shipped:o.shipped>1},
  answer:s=>s.aim==='ghost'?{order:'msg',crash:'first'}:s.aim==='silent'?{order:'db',crash:'first'}:{order:'outbox',crash:'sent',recv:'every'},
  why:s=>({ghost:'The message left first, and the program died before saving. A sent message cannot be taken back.',
   silent:'The order was saved and the program died before sending. Nothing remembers that a message was due, so retrying cannot help.',
   twice:'The relay sent the message and died before marking it sent. After the restart the mark is missing, so it sends again.'}[s.aim]),
  real:'These gaps are a few milliseconds wide, so tests pass. In production, restarts and lost connections find them.'},
};
export const figures={
 gap:{order:'db',crash:'first',recv:'every'},
 outbox:{order:'outbox',crash:'sent',recv:'every'},
};
export const button='Place an order';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the program, the warehouse or the crash');
 const t=span(r.shipped>1?'many':'','Shipped <b>'+r.shipped+'×</b>');
 if(r.saved===undefined)return t;
 return t+(!r.saved?span('bad','✗ Shipped, but no order'):!r.shipped?span('bad','✗ Order never shipped'):r.shipped>1?span('bad','✗ Shipped twice'):span('good','✓ Saved, shipped once'));
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={order:s.order,crash:s.crash,recv:s.recv},lock=open?'':s.lock;
 const APP=[-3.5,-2.6],DB=[-3.2,1.1],Q=[.3,-1.5],RELAY=[.3,1.3],WH=[3.6,-2.5],OUT=[3.6,.4],CR=[-.1,-4.1];
 let id=0,made=[];
 const app=g.rack(...APP,'#aebfe8'),wh=g.rack(...WH,'#8a94a6'),relay=g.rack(...RELAY,'#aebfe8',{w:1.3,n:1});
 g.slab(...DB,3.2,2.4,'#dde5ee');g.slab(...OUT,2.4,1.9,'#dde5ee');g.slab(...Q,2.6,.9,'#aeb8c8',.3);
 const frame=g.slab(DB[0],DB[1],3,2.1,C.blue,.25);
 const sw=g.group(CR[0],0,CR[1]),sm=g.mat('#8a94a6');g.box(sw,1.3,.3,.9,.1,g.mat(C.white),0,.15,0);const lever=g.box(sw,.5,.34,.55,.1,sm,-.3,.42,0);
 const appL=g.label('',APP[0]+.3,3.05,APP[1]),dbL=g.label('',DB[0],0,DB[1]+1.95),qL=g.label('Message queue',Q[0],1,Q[1]),relayL=g.label('',RELAY[0],0,RELAY[1]+1.55),whL=g.label('',WH[0]-.3,3.05,WH[1]),outL=g.label('',OUT[0],0,OUT[1]+1.5),crL=g.label('',CR[0],2.3,CR[1]);
 const pill=(on,fixed)=>'pill '+(fixed?'off':'btn'+(on?' blue':''));
 function paint(){
  appL.set('Program<i>'+(lock==='order'?'outbox, fixed':{db:'save, then send',msg:'send, then save',outbox:'with outbox'}[cfg.order])+'</i>',pill(cfg.order==='outbox',lock==='order'));
  whL.set('Warehouse<i>'+(lock==='recv'?'skips, fixed':cfg.recv==='skip'?'skips repeats':'ships each one')+'</i>',pill(cfg.recv==='skip',lock==='recv'));
  crL.set('Crash<i>'+{none:'none',first:'after step 1',sent:'after send'}[cfg.crash]+'</i>','pill btn');
  lever.position.x=cfg.crash==='none'?-.3:.3;sm.color.set(cfg.crash==='none'?'#8a94a6':'#343b48');
  relay.visible=frame.visible=cfg.order==='outbox';
  relayL.set(cfg.order==='outbox'?'Relay':'',cfg.order==='outbox'?'':'none');dbL.set('Database<i>empty</i>','');outL.set('Parcels<i>none</i>','');
 }
 function clear(){id++;made.forEach(g.remove);made=[];app.up();relay.up();ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 const add=o=>{made.push(o);return o};
 const doc=p=>{const o=add(g.group(...p));g.box(o,.85,.14,1.15,.04,o.m=g.mat(C.white),0,.07,0);for(let k=0;k<3;k++)g.box(o,.55,.02,.08,.01,g.mat('#8a94a6'),0,.15,-.3+k*.28);return o};
 const letter=p=>{const o=add(g.group(...p));g.box(o,1,.16,.7,.04,o.m=g.mat(C.white),0,.08,0);for(const d of [-1,1]){const f=g.box(o,.58,.03,.07,.01,g.mat(C.dark),d*.23,.17,-.1);f.rotation.y=d*.5}return o};
 const APPOUT=[APP[0]+.3,1,APP[1]+1],DOC=[DB[0]-.7,.3,DB[1]],ROW=[DB[0]+.7,.3,DB[1]];
 async function run(){
  clear();paint();
  const me=id,o=place(cfg);let parcels=0,seen=false,saved=false;
  const stop=async ms=>{await g.wait(ms);return me!==id};
  const crash=async(who,label,name)=>{who.down();g.shake(who);label.set(name+'<i>crashed</i>','pill bad');if(await stop(900))return true;who.up();return false};
  const save=async()=>{const d=doc(APPOUT);await g.move(d,DOC,500,1);if(me!==id)return true;g.tint(d.m,C.green);saved=true;dbL.set('Database<i>order saved</i>','pill green');return await stop(250)};
  // one delivery: into the queue, on to the warehouse, which packs a parcel unless it knows the message
  const send=async from=>{
   const m=letter(from);await g.move(m,[Q[0]-.6,.4,Q[1]],420,.7);if(me!==id)return true;
   await g.move(m,[Q[0]+.6,.4,Q[1]],220);if(me!==id)return true;
   await g.move(m,[WH[0]-.5,1,WH[1]+1],380,.6);if(me!==id)return true;g.remove(m);
   if(seen&&cfg.recv==='skip'){g.shake(wh);outL.set('Parcels<i>repeat skipped</i>','pill green');return await stop(700)}
   seen=true;const p=add(g.group(WH[0],1.2,WH[1]+1)),pm=g.mat(C.white);g.box(p,.85,.55,.85,.08,pm,0,.28,0);g.box(p,.16,.58,.87,.02,g.mat(C.grey),0,.28,0);
   const n=parcels++;await g.move(p,[OUT[0]-.55+n*1.1,.22,OUT[1]],380,1);if(me!==id)return true;
   const good=!n&&o.saved;g.tint(pm,good?C.green:C.red);outL.set('Parcels<i>'+(parcels>1?parcels+' for 1 order':good?'1 shipped':'1, but no order')+'</i>',good?'':'pill bad');ui.out({shipped:parcels});return await stop(300);
  };
  const appCrash=()=>crash(app,appL,'Program');
  if(cfg.order==='db'){
   if(await save())return;
   if(cfg.crash==='first'){if(await appCrash())return;g.shake(wh);outL.set('Parcels<i>nothing came</i>','pill bad')}
   else{if(await send(APPOUT))return;if(cfg.crash==='sent'&&await appCrash())return}
  }else if(cfg.order==='msg'){
   if(await send(APPOUT))return;
   if(cfg.crash==='none'){if(await save())return}
   else{if(await appCrash())return;g.shake(frame.visible?frame:app);dbL.set('Database<i>no order!</i>','pill bad')}
  }else{
   const d=doc(APPOUT),row=letter([APPOUT[0]+.4,APPOUT[1],APPOUT[2]]);
   g.move(row,ROW,600,1);await g.move(d,DOC,600,1);if(me!==id)return;g.tint(d.m,C.green);saved=true;dbL.set('Database<i>order + outbox</i>','pill green');if(await stop(350))return;
   paint();dbL.set('Database<i>order + outbox</i>','pill green');
   if(cfg.crash==='first'){if(await appCrash())return}
   if(await send(ROW))return;
   if(cfg.crash==='sent'){
    dbL.set('Database<i>not marked</i>','pill');if(await crash(relay,relayL,'Relay'))return;relayL.set('Relay<i>sends again</i>','');
    if(await send(ROW))return;
   }
   g.tint(row.m,C.green);dbL.set('Database<i>marked sent</i>','pill green');if(await stop(250))return;
  }
  ui.out(o);onSent({...cfg},o);
 }
 const tap=(f,o)=>()=>{f();clear();paint();onChange({...cfg});g.hop(o)};
 if(lock!=='order')g.button(APP[0],1.6,APP[1],2.8,3.4,'Program',tap(()=>cfg.order=next(orders,cfg.order),app));
 if(lock!=='recv')g.button(WH[0],1.6,WH[1],2.6,3.4,'Warehouse',tap(()=>cfg.recv=next(recvs,cfg.recv),wh));
 g.button(CR[0],.9,CR[1],2.8,2.2,'Crash',tap(()=>cfg.crash=next(crashes,cfg.crash),sw));
 set({});
 return {set,run};
}
