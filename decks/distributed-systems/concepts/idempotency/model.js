// The idempotency model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const ids=['none','new','same'],saves=['charge','note','one'],faults=['reply','crash'];
// id = what ID the tries carry, save = how the bank writes charge and ID, fault = what goes wrong on the first try
export function pay({id,save,fault}){
 let charges=0;const book=[],ev=[];
 for(let n=0;n<2;n++){
  const key=id==='none'?null:id==='same'||!n?'A7':'B2',crash=fault==='crash'&&!n;
  ev.push({do:'send',key,n});
  if(key&&book.includes(key))ev.push({do:'known',key});
  else{
   const charge=()=>{charges++;ev.push({do:'charge'})},note=()=>{book.push(key);ev.push({do:'note',key})};
   if(!key){charge();if(crash){ev.push({do:'crash'});continue}}
   else if(save==='one'){
    ev.push({do:'begin',key});if(crash){ev.push({do:'crash',undo:true});continue}
    charges++;book.push(key);ev.push({do:'commit',key});
   }else{
    const [a,b]=save==='charge'?[charge,note]:[note,charge];
    a();if(crash){ev.push({do:'crash'});continue}b();
   }
  }
  if(fault==='reply'&&!n){ev.push({do:'lost'});continue}
  ev.push({do:'reply'});break;
 }
 return {charges,book,ev};
}
const once=(c,fault)=>pay({...c,fault}).charges===1;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const lock=pick(r,['','id','save']);
   return {lock,fault:pick(r,faults),id:lock==='id'?'same':pick(r,['none','new']),save:lock==='save'?'one':pick(r,['charge','note'])}},
  q:s=>(s.lock==='id'?'The shop already sends the same ID. ':s.lock==='save'?'The bank already saves in one step. ':'')+'Set it up so that:',
  goals:[
   {t:'a lost reply still means one charge',ok:c=>once(c,'reply')},
   {t:'a crash in the bank still means one charge',ok:c=>once(c,'crash')}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({id:'same',save:'one',fault:s.fault}),
  why:s=>'Every try must carry the same ID, or the bank cannot tell that it is a repeat. The ID and the charge must be saved in one step, or a crash can keep one without the other.',
  real:'A payment request gets one ID when the order is created, and every retry and second click reuses it. The receiver writes that ID in the same database transaction as the effect.'},
 break:{
  make(r){const [aim,lock]=pick(r,[['twice','id'],['twice','save'],['never','id']]);
   return {aim,lock,id:'same',save:aim==='never'?'charge':'one',fault:pick(r,faults)}},
  q:s=>(s.lock==='id'?'The shop sends the same ID on every try. ':'The bank saves ID and charge in one step. ')+(s.aim==='twice'?'Still make the customer pay twice.':'Make the charge get lost: the customer never pays, yet the shop is told it is done.'),
  solved:(s,c)=>pay(c).charges===(s.aim==='twice'?2:0),
  answer:s=>s.aim==='never'?{id:'same',save:'note',fault:'crash'}:s.lock==='id'?{id:'same',save:'charge',fault:'crash'}:{id:'new',save:'one',fault:'reply'},
  why:s=>s.aim==='never'?'The bank noted the ID, then crashed before charging. The repeat finds the ID and is told the work is done, so nobody ever charges.'
   :s.lock==='id'?'The bank charged, then crashed before noting the ID. The repeat finds no ID, so it looks new and is charged again.'
   :'Saving in one step cannot help if the repeat does not carry the same ID. To the bank it is a new request.',
  real:'This happens when the handled IDs live in a different store from the data, or when a client makes a fresh ID inside its retry loop. Both pass every test without failures.'},
};
export const figures={
 crash:{id:'same',save:'charge',fault:'crash'},
 reply:{id:'new',save:'one',fault:'reply'},
};
const next=(a,v)=>a[(a.indexOf(v)+1)%a.length];
export const button='Pay the order';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the shop, the bank or its records');
 const t=span('',r.tries>1?'<b>2</b> tries':'<b>1</b> try');
 if(r.charges===undefined)return t;
 return t+span(r.charges===1?'good':'bad',['✗ Never charged','✓ Charged once','✗ Charged twice'][r.charges]);
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={id:s.id,save:s.save,fault:s.fault},lock=open?'':s.lock;
 const SHOP=[-3.8,-1.3],BANK=[1.3,-2.9],BOOK=[-.2,1.6],COIN=[3.5,1.6];
 let id=0,made=[];
 const shop=g.person(...SHOP,'#aebfe8');g.link([-3,-1.4],[.7,-2.6]);
 const bank=g.rack(...BANK,'#8a94a6');
 const plates=[g.slab(BOOK[0],BOOK[1],2.6,2),g.slab(COIN[0],COIN[1],2.6,2)],join=g.slab(1.65,1.6,6.4,2.4,C.blue,.14);
 const book=g.group(BOOK[0],.22,BOOK[1]);for(const d of [-1,1]){g.box(book,.9,.12,1.3,.04,g.mat(C.white),d*.47,.06,0);for(let k=0;k<4;k++)g.box(book,.6,.02,.07,.01,g.mat(C.grey),d*.47,.13,-.4+k*.27)}
 g.disc(COIN[0],.22,COIN[1],.82,.06,'#aebfe8');
 const shopL=g.label('',SHOP[0],2.7,SHOP[1]),bankL=g.label('',BANK[0],3,BANK[1]),bookL=g.label('',BOOK[0],1.35,BOOK[1]-.5),coinL=g.label('',COIN[0]+.2,1.45,COIN[1]-.5),saveL=g.label('',1.6,0,3.85),tag=g.label('',0,0,0,'none');
 const pill=(on,fixed)=>'pill '+(fixed?'off':'btn'+(on?' blue':''));
 function paint(){
  shopL.set('Shop<i>'+{none:'sends no ID',new:'new ID each try',same:'same ID again'}[cfg.id]+(lock==='id'?', fixed':'')+'</i>',pill(cfg.id==='same',lock==='id'));
  bankL.set('Bank<i>'+(cfg.fault==='reply'?'reply gets lost':'will crash once')+'</i>','pill btn');
  saveL.set((lock==='save'?'Fixed: ':'Bank saves: ')+{charge:'charge, then ID',note:'ID, then charge',one:'both in one step'}[cfg.save],pill(cfg.save==='one',lock==='save'));
  join.visible=cfg.save==='one';plates.forEach(p=>p.m.color.set(cfg.save==='one'?'#e4eaf5':C.floor));
 }
 const records=(keys,n)=>{bookL.set('Noted IDs<i>'+(keys.join(', ')||'none yet')+'</i>','');coinL.set('Charged<i>'+n+(n===1?' time':' times')+'</i>',n>1?'bad':'')};
 function clear(){id++;made.forEach(g.remove);made=[];tag.set('','none');bank.up();records([],0);ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 const add=o=>{made.push(o);return o};
 const coin=(k,c)=>{const o=add(g.disc(COIN[0],2.4,COIN[1],.6,.24,c));g.move(o,[COIN[0],.3+k*.3,COIN[1]],320);return o};
 const line=(k,c)=>{const o=add(g.group(BOOK[0]+.47,2,BOOK[1]-.3+k*.5));g.box(o,.7,.12,.24,.04,o.m=g.mat(c),0,0,0);g.move(o,[BOOK[0]+.47,.42,BOOK[1]-.3+k*.5],320);return o};
 async function run(){
  clear();
  const me=id,r=pay(cfg),keys=[];let n=0,tries=0,pend=[];
  const stop=async ms=>{await g.wait(ms);return me!==id};
  const fly=async(o,to,ms,lab)=>{const a=o.position.clone();await g.tween(ms,q=>{o.position.set(a.x+(to[0]-a.x)*q,a.y+(to[1]-a.y)*q,a.z+(to[2]-a.z)*q);if(lab)tag.at(o.position.x,o.position.y+.75,o.position.z)})};
  const at=(p,y=1.1,dz=.6)=>[p[0],y,p[1]+dz];
  for(const e of r.ev){
   if(e.do==='send'){
    tries++;ui.out({tries});if(e.n)g.hop(shop);
    const m=add(g.group(...at([SHOP[0]+.8,SHOP[1]])));g.box(m,.5,.5,.5,.1,g.mat(C.white),0,0,0);
    tag.set(e.key?'ID '+e.key:'no ID','pill');await fly(m,at([BANK[0]-1.4,BANK[1]]),650,true);if(me!==id)return;
    if(await stop(220))return;g.remove(m);tag.set('','none');bank.up();
   }
   if(e.do==='known'){g.shake(book);bookL.set('Noted IDs<i>'+e.key+' is here</i>','pill green');if(await stop(700))return;records(keys,n)}
   if(e.do==='charge'){coin(n,n?C.red:C.green);n++;if(await stop(380))return;records(keys,n);if(await stop(280))return}
   if(e.do==='note'){line(keys.length,C.green);keys.push(e.key);if(await stop(380))return;records(keys,n);if(await stop(280))return}
   if(e.do==='begin'){pend=[coin(n,C.white),line(keys.length,C.white)];if(await stop(600))return}
   if(e.do==='commit'){keys.push(e.key);g.tint(pend[0].children[0].material,n?C.red:C.green);g.tint(pend[1].m,C.green);n++;records(keys,n);if(await stop(500))return}
   if(e.do==='crash'){
    bank.down();g.shake(bank);bankL.set('Bank<i>crashed</i>','pill bad');
    if(e.undo){pend.forEach(o=>g.move(o,[o.position.x,3,o.position.z],500));if(await stop(500))return;pend.forEach(g.remove)}
    if(await stop(900))return;bank.up();paint();shopL.set('Shop<i>no answer</i>','pill');g.shake(shop);if(await stop(600))return;paint();
   }
   if(e.do==='lost'||e.do==='reply'){
    const lost=e.do==='lost',b=add(g.ball(...at([BANK[0]-1.4,BANK[1]]),C.green,.26));
    await fly(b,lost?at([-1,-1.9]):at([SHOP[0]+.8,SHOP[1]]),lost?420:650);if(me!==id)return;
    if(lost){g.tint(b.m,C.red,150);tag.at(-1,2,-1.3);tag.set('reply lost','pill bad');await fly(b,[-1,.2,.2],350);if(await stop(600))return;tag.set('','none');shopL.set('Shop<i>no answer</i>','pill');g.shake(shop);if(await stop(500))return;paint()}
    g.remove(b);
   }
  }
  ui.out({tries,charges:r.charges});onSent({...cfg},r);
 }
 const tap=(f,o)=>()=>{f();clear();paint();onChange({...cfg});g.hop(o)};
 if(lock!=='id')g.button(SHOP[0],1.4,SHOP[1],2.6,3.6,'Shop',tap(()=>cfg.id=next(ids,cfg.id),shop));
 g.button(BANK[0],1.6,BANK[1],2.8,3.2,'Bank',tap(()=>cfg.fault=next(faults,cfg.fault),bank));
 if(lock!=='save')g.button(1.6,0,2.6,6.6,2.4,'Records',tap(()=>cfg.save=next(saves,cfg.save),book));
 set({});
 return {set,run};
}
