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
  make(r){const show=pick(r,[['id','save'],['save'],['id']]);
   return {task:'fix',show,fault:pick(r,faults),id:show.includes('id')?pick(r,['none','new']):'same',save:show.includes('save')?pick(r,['charge','note']):'one'}},
  q:s=>(!s.show.includes('id')?'The shop reuses the order ID. ':!s.show.includes('save')?'The bank saves the ID and charge together. ':'')+'Keep the payment safe in both cases:',
  goals:[
   {t:'a lost reply still means one charge',ok:c=>once(c,'reply')},
   {t:'a crash in the bank still means one charge',ok:c=>once(c,'crash')}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.show.length===2?{id:'same',save:'one'}:s.show.includes('id')?{id:'same'}:{save:'one'},
  why:s=>'Every try must carry the same ID, or the bank cannot tell that it is a repeat. The ID and the charge must be saved in one step, or a crash can keep one without the other.',
  real:'A payment request gets one ID when the order is created, and every retry and second click reuses it. The receiver writes that ID in the same database transaction as the effect.'},
 break:{
  make(r){const [aim,lock]=pick(r,[['twice','id'],['twice','save'],['never','id']]);
   return {task:'break',aim,id:'same',save:aim==='never'?'charge':'one',fault:pick(r,faults),show:lock==='id'?['save','fault']:['id','fault']}},
  q:s=>(s.show.includes('save')?'The shop reuses the order ID. ':'The bank saves the ID and charge together. ')+(s.aim==='twice'?'Make the customer pay twice.':'Make the shop get a reply saying the payment worked without charging the customer.'),
  solved:(s,c)=>pay(c).charges===(s.aim==='twice'?2:0),
  answer:s=>s.aim==='never'?{save:'note',fault:'crash'}:s.show.includes('save')?{save:'charge',fault:'crash'}:{id:'new',fault:'reply'},
  why:s=>s.aim==='never'?'The bank noted the ID, then crashed before charging. The repeat finds the ID and is told the work is done, so nobody ever charges.'
   :s.show.includes('save')?'The bank charged, then crashed before noting the ID. The repeat finds no ID, so it looks new and is charged again.'
   :'Saving in one step cannot help if the repeat does not carry the same ID. To the bank it is a new request.',
  real:'This happens when the handled IDs live in a different store from the data, or when a client makes a fresh ID inside its retry loop. Both pass every test without failures.'},
};
export const figures={
 crash:{id:'same',save:'charge',fault:'crash',show:['save']},
 reply:{id:'new',save:'one',fault:'reply',show:['id']},
};
export const button='Pay the order';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('id','Order ID',{none:'None',new:'New each try',same:'Reuse ID'}),
 choices('fault','Failure',{reply:'Lost reply',crash:'Bank crash'}),
 choices('save','Bank writes',{one:'Together',charge:'Charge first',note:'ID first'})
],s);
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
   case 'crash':
    bank.lamp('bad');
    return e.undo?'The bank crashes. Neither change survives.':c.id==='none'?'The bank crashes after charging. There is no ID to save.':'The bank crashes between writes. Only the first survives.';
   case 'lost':packet=g.ball(3,.6,-2,C.red);place(g,packet,0,.6,-2,a);return 'The reply is lost. The shop cannot tell if it paid.';
   case 'known':return 'This ID is already recorded. The bank skips the charge.';
   case 'reply':{
    if(r.charges===2)return 'One order, two charges. The retry looked new.';
    if(r.charges===0)return 'The bank says the payment worked. It never charged the customer.';
    if(c.task==='fix'){
     const other=c.fault==='crash'?'reply':'crash',count=pay({...c,fault:other}).charges;
     return 'One charge in this run. '+(count===1?'The other failure also leaves one charge.':(other==='crash'?'A bank crash':'A lost reply')+' would leave '+(count===0?'no charge.':'two charges.'));
    }
    return 'One order, one charge.';
   }
  }
 });
 const task=tasks[c.task];
 const failure=c.fault==='crash'?'The bank crashes during the first try.':'The first reply is lost.';
 const first=c.show.includes('fault')?'The shop tries again if it gets no reply. Watch the charges.'
  :failure+' '+(!c.show.includes('id')?'The shop reuses the same ID.':!c.show.includes('save')?'The bank saves the ID and charge together.':'Watch the IDs and charges.');
 return steps(r,task?task.solved(c,c):r.charges===1,first,events);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>pay(c).charges!==1?''
  :c.id!=='same'?'This crash did no harm. But after a lost reply, the retry carries a new ID, so the bank takes it for a new payment and charges again.'
  :c.save==='charge'?'The lost reply did no harm. But if the bank crashes after charging and before saving the ID, the retry looks new and is charged again.'
  :'The lost reply did no harm. But if the bank crashes after saving the ID and before charging, the retry is skipped and nobody pays.',
 break:(s,c)=>{
  const n=pay(c).charges,undone='The charge and the ID are saved together, so the crash undid both. ';
  if(s.aim==='never')return n===2?'The customer paid twice, not zero times. The bank charged, crashed before saving the ID, then charged the retry too.'
   :c.fault==='reply'?'The bank finished its work and only the reply got lost. The customer was charged, and the retry was skipped.'
   :undone+'The retry then charged the customer once.';
  return !n?'The bank saved the ID, then crashed before charging. The retry was skipped, so the customer paid nothing, not twice.'
   :c.fault==='reply'?'The bank saved the ID before the reply was lost. The retry carried the same ID, so it was not charged again.'
   :undone+(c.id==='new'?'Only the retry charged, so the new ID did no harm.':'The retry charged once, as it should.');
 },
};
