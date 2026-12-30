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
import {steps,choices,editable,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('id','Order ID',{none:'None',new:'New each try',same:'Reuse ID'}),
 choices('fault','Failure',{reply:'Lost reply',crash:'Bank crash'}),
 choices('save','Bank writes',{one:'Together',charge:'Charge first',note:'ID first'})
],s.lock,o);
export function timeline(g,c){
 const r=pay(c),bank=g.rack(3,-2,C.blue);
 g.person(-3,-2,C.blue);g.label('Shop',-3,0,-.6);g.label('Bank',3,0,-.6);
 g.link([-2.5,-2],[2.5,-2]);
 for(const [x,title] of [[-2.5,'IDs'],[2.5,'Charges']]){
  g.slab(x,2.4,4,1.9,C.mist);g.label(title,x,0,5.3);
 }
 const key=g.label('',0,0,-3.6,'id');
 let n=0,k=0,packet;
 function note(id,a){
  const x=-3.3+1.6*k++;
  place(g,page(g,3,1,-2),x,.85,2.4,a);
  g.label(id,x,0,4,'id');
 }
 function charge(a){
  const coin=g.disc(3,1,-2,.6,.27,++n===1?C.gold:C.red);
  place(g,coin,1.7+(n-1)*1.55,.25,2.4,a);
 }
 const events=r.ev.map(e=>a=>{
  if(packet){g.remove(packet);packet=null}
  switch(e.do){
   case 'send':
    key.set(e.key||'No ID');bank.lamp('ok');
    packet=g.ball(-3,.6,-2,C.blue);place(g,packet,2,.6,-2,a);
    return (e.n?'The shop retries':'The shop sends the payment')+(e.key?' with ID <b>'+e.key+'</b>.':' without an ID.');
   case 'begin':return 'The bank prepares both changes. Neither is permanent yet.';
   case 'commit':note(e.key,a);charge(a);return 'The ID and charge become permanent together.';
   case 'charge':charge(a);return 'The charge is now permanent.';
   case 'note':note(e.key,a);return 'The ID goes into the bank’s records.';
   case 'crash':bank.lamp('bad');return e.undo?'The bank crashes. Neither change survives.':'The bank crashes between writes. Only the first survives.';
   case 'lost':packet=g.ball(3,.6,-2,C.red);place(g,packet,0,.6,-2,a);return 'The reply is lost. The shop cannot tell if it paid.';
   case 'known':return 'This ID is already recorded. The bank skips the charge.';
   case 'reply':return r.charges===1?'One order, one charge.':r.charges?'One order, two charges. The retry looked new.':'The recorded ID blocked the retry, but nothing was charged.';
  }
 });
 return steps(r,r.charges===1,'Compare the IDs the bank remembers with the charges it keeps.',events);
}
