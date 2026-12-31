// A server holds messages 1 to 3 and remembers the last one the phone confirmed. The phone crashes while it handles message 2.
// order: it confirms 'ack' first and saves after, or 'save's first and confirms after. The crash falls between the two.
// repeats: the phone 'apply's whatever arrives, or remembers numbers and 'skip's a repeat. kind: does a repeat do 'harm' or stay the 'same'?
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {tile,flag,cross} from '../../../../cards/parts.js';
export function replay({order,repeats}){
 const lost=order==='ack',resent=lost?[3]:[2,3];
 const applied=lost?[1,3]:repeats==='apply'?[1,2,2,3]:[1,2,3];
 return {lost,resent,applied,twice:applied.length>new Set(applied).size};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const KIND={
 harm:'Each message adds money to a balance, so applying one twice is wrong.',
 same:'Each message only marks a chat as read, so applying it twice changes nothing. Memory on the phone is scarce.'};
export const tasks={
 fix:{
  make(r){const kind=pick(r,['harm','same']),[order,repeats]=pick(r,kind==='harm'?[['ack','apply'],['ack','skip'],['save','apply']]:[['ack','apply'],['ack','skip'],['save','skip']]);
   return {task:'fix',kind,order,repeats,show:['order','repeats']}},
  q:s=>'A phone may crash while handling a message, and the server resends whatever was not confirmed. '+KIND[s.kind]+' Set it up so that:',
  goals:[
   {t:'no message is ever lost',ok:c=>!replay(c).lost},
   {t:'no repeat changes the result',ok:c=>c.kind==='same'||!replay(c).twice},
   {t:'the phone keeps no list it does not need',ok:c=>c.kind!=='same'||c.repeats==='apply'}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({order:'save',repeats:s.kind==='harm'?'skip':'apply'}),
  why:s=>'<kbd>Save, then confirm</kbd> never claims more than is saved, so message 2 comes again. '+(s.kind==='harm'?'<kbd>Skip repeats</kbd> keeps it from counting twice.':'Here a repeat is harmless, so <kbd>Apply all</kbd> is enough.'),
  real:'Confirm a message only when its effect is safely stored, and expect to receive some messages again.'},
 break:{
  make(r){const want=r()<.5?'lose':'twice';return {task:'break',want,order:want==='lose'?'save':'ack',repeats:pick(r,['apply','skip']),show:['order','repeats']}},
  q:s=>'The phone crashes while handling message 2 and then reconnects. '+(s.want==='lose'?'Make message 2 disappear for good.':'Make message 2 count twice.'),
  solved:(s,c)=>s.want==='lose'?replay(c).lost:replay(c).twice,
  answer:s=>s.want==='lose'?{order:'ack'}:{order:'save',repeats:'apply'},
  why:s=>s.want==='lose'?'With <kbd>Confirm, then save</kbd>, the server moves past message 2 before it is stored. A crash in between loses it.'
   :'With <kbd>Save, then confirm</kbd> the server never heard about message 2 and sends it again. <kbd>Apply all</kbd> then counts it twice.',
  real:'Losing and repeating are the two sides of where you confirm. A repeat can be detected. A lost message cannot.'},
};
export const figures={drop:{order:'ack',repeats:'skip',kind:'harm',show:['order']}};
export const button='Deliver message 2';
export const settings=s=>shown([
 choices('order','The phone',{ack:'Confirm, then save',save:'Save, then confirm'}),
 choices('repeats','A repeat',{apply:'Apply all',skip:'Skip repeats'})
],s);
export function timeline(g,c){
 const r=replay(c),X=[-2.6,0,2.6],SERVER=-3.2,HAND=.7,SAVED=3.6,early=c.order==='ack';
 g.label('Server',-3.5,0,-5.9);
 g.label('Saved on the phone',0,0,6.3);
 g.slab(0,SERVER,8.4,2.2,C.mist,.14);
 const phone=g.slab(0,2.6,8.4,5.2,C.pale,.14);
 const msg=(n,z,y=.34,col=C.sky)=>{const o=tile(g,X[n-1],y,z,n,col);o.scale.set(1.6,1.3,1.6);return o};
 const fly=(n,to,a,y=.34)=>{const o=msg(n,SERVER);place(g,o,X[n-1],y,to,a);return o};
 for(const n of [1,2,3])msg(n,SERVER);
 const mark=flag(g,X[0]+.55,-4.5,C.blue),tag=g.label('Confirmed',X[0]+.4,0,-1.5);
 const confirm=(n,a)=>{place(g,mark,X[n-1]+.55,0,-4.5,a);tag.at(X[n-1]+.4,0,-1.5)};
 msg(1,SAVED);
 let held;
 const task=tasks[c.task],ok=task?task.solved(c,c):!r.lost&&!r.twice;
 return steps(r,ok,'Message 1 is saved and confirmed. Watch the flag: the server resends what comes after it.',[
  a=>{
   if(early){held=fly(2,HAND,a);confirm(2,a);return 'Message 2 arrives. The phone confirms it at once, and saves it next.'}
   fly(2,SAVED,a);return 'Message 2 arrives. The phone saves it first, and confirms next.';
  },
  a=>{
   if(held)g.remove(held);
   phone.m.color.set(C.mute);if(a)g.shake(phone);
   return early?'The phone crashes before saving. Message 2 was only in memory and is gone.':'The phone crashes before confirming. The server never heard about message 2.';
  },
  a=>{
   phone.m.color.set(C.pale);
   if(!early){
    if(c.repeats==='apply')fly(2,SAVED,a,.82).m.color.set(c.kind==='same'?C.sky:C.red);
    else{const o=fly(2,HAND,a);o.m.color.set(C.mute)}
   }
   fly(3,SAVED,a);confirm(3,a);
   return early?'It reconnects. The server sends only what follows the flag: message 3.'
    :'It reconnects and gets 2 again, then 3. '+(c.repeats==='apply'?'It applies 2 a second time.':'It knows 2 and skips it.');
  },
  ()=>{
   if(r.lost){cross(g,X[1],.3,SAVED,1.3);return 'Message 2 is lost. The server believes the phone has it, so it never comes again.'}
   return r.twice?(c.kind==='same'?'Nothing is lost. Applying message 2 twice changed nothing here.':'Nothing is lost, but message 2 counted twice.'):'All three messages count exactly once on the phone.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  const r=replay(c);
  if(r.lost)return 'The phone confirmed message 2 before saving it. The crash lost it, and the server, trusting the confirmation, never sends it again.';
  if(c.kind==='harm'&&r.twice)return 'Saving first kept message 2, but it came again after the crash and was applied a second time, adding the money twice.';
  if(c.kind==='same'&&c.repeats==='skip')return 'Nothing went wrong on screen, but the phone now stores a list of seen numbers that a harmless repeat does not need.';
  return '';
 },
 break:(s,c)=>s.want==='lose'?'The phone saved message 2 before confirming it, so the crash could not remove it. The server only sent it again.'
  :c.order==='ack'?'The phone had already confirmed message 2, so the server never sent it again. It could not count twice.'
  :'Message 2 did come again, but the phone knew its number and skipped it, so it counted once.',
};
