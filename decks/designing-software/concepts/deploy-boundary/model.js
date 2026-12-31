// Orders and Billing are two services. link: how they are joined: a shared 'table', a direct 'call' or a 'queue' of messages.
// event: 'rename' (Orders renames one of its own columns) or 'down' (Billing is down for a while).
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,page,cross} from '../../../../cards/parts.js';
export function outcome(c){
 const {link,event}={...c,...c.preset};
 const billing=event==='rename'&&link==='table',orders=event==='down'&&link==='call';
 return {billingBreaks:billing,ordersStop:orders,fine:!billing&&!orders};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const need=pick(r,['now','later']),preset={need,event:need==='now'?'rename':'down'};
   return {task:'fix',need,preset,link:'table',show:['link']}},
  q:s=>s.need==='now'?'Orders must get a yes or no from Billing before it answers the buyer. Orders also renames its own columns. How should they talk?'
   :'Billing is often down for a few minutes. Orders must keep taking orders and still rename its own columns. Billing may work later. How should they talk?',
  solved:(s,c)=>c.link===(s.need==='now'?'call':'queue'),
  answer:s=>({link:s.need==='now'?'call':'queue'}),
  why:s=>s.need==='now'?'A <kbd>Direct call</kbd> gives the answer at once, and the interface hides Orders’ columns. A queue gives no answer now, and a shared table ties the two to one layout.'
   :'A <kbd>Queue</kbd> holds the orders until Billing is back, and the message hides Orders’ columns.',
  real:'Separate processes are not independence. Look at what each one must know about the other and who has to be up.'},
 break:{
  make(r){const want=pick(r,['billing','orders']),preset={want};
   return {task:'break',want,preset,link:'queue',event:want==='billing'?'down':'rename',show:['link','event']}},
  q:s=>s.want==='billing'?'Make a change inside Orders break Billing.':'Make a Billing problem stop Orders.',
  solved:(s,c)=>{const r=outcome(c);return s.want==='billing'?r.billingBreaks:r.ordersStop},
  answer:s=>s.want==='billing'?{link:'table',event:'rename'}:{link:'call',event:'down'},
  why:s=>s.want==='billing'?'Billing reads the table that Orders renames, so the two have to be released together.':'With a direct call, Orders cannot finish while Billing is down.',
  real:'Both are shared fate: a hidden contract in the data, or a required call.'},
};
export const figures={shared:{event:'rename',link:'table',show:['link']}};
export const button='Change one side';
export const settings=s=>shown([
 choices('link','Between them',{table:'Shared table',call:'Direct call',queue:'Queue'}),
 choices('event','Event',{rename:'Column renamed',down:'Billing down'}),
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=outcome(c),OX=-3,BX=3,Z=.2;
 const desk=x=>g.slab(x,Z,2.4,2.8,C.pale,.3);
 const od=desk(OX),bd=desk(BX);
 const orders=g.person(OX,Z-.4,C.purple),billing=g.person(BX,Z-.4,C.cyan);orders.position.y=billing.position.y=.3;
 g.label('Orders',OX,0,2.6);g.label('Billing',BX,0,2.6);
 let thing,tag;
 if(c.link==='table'){thing=brick(g,0,.55,Z,1.9,1.1,1.5,C.wood);brick(g,0,1.2,Z,1.3,.16,1.1,C.white);tag=g.label('Shared table',0,0,-3)}
 else{thing=g.link([OX+1.1,Z],[BX-1.1,Z],c.link==='call'?C.sky:C.steel,.35);tag=g.label(c.link==='call'?'Direct call':'Queue',0,0,-3);
  if(c.link==='queue')g.slab(0,Z,1.5,1.3,C.steel,.3)}
 const env=(x,y,z,col=C.gold)=>page(g,x,y,z,col,{w:.8,h:.6,lines:1,ink:C.dark});
 const rename=c.event==='rename';
 const buyer=g.person(-.9,4.9,C.pink);g.label('Buyer',.9,0,4.9);
 const first=rename?'Orders wants to rename one of its own columns. Watch who is affected.':'Billing goes down. A buyer places an order. Watch whether Orders can finish.';
 const task=tasks[c.task],ok=task?task.solved(c,c):r.fine;
 const note=(a,x,y,z,col)=>{const p=env(a?OX:x,y,a?Z:z,col);place(g,p,x,y,z,a);return p};
 return steps(r,ok,first,[
  a=>{
   if(rename){const tagp=page(g,OX,1.9,Z+.3,C.blue,{w:.9,h:.7,lines:2,ink:C.white});if(a)g.hop(tagp);g.label('price → total',OX,0,-4.3);return 'Orders renames "price" to "total".'}
   bd.m.color.set(C.down);billing.m.color.set(C.off);const x=cross(g,BX,2.4,Z,1.4);if(a)g.shake(x);return 'Billing goes down.';
  },
  a=>{
   if(c.link==='table'){note(a,0,1.7,Z,C.gold);
    return rename?'The new column name lands in the table that Billing reads too.':'Orders writes the order into the table. Billing can read it later.'}
   if(c.link==='call'){if(rename){note(a,BX-1.3,1,Z,C.gold);return 'Orders calls Billing. The call still says "price", as the two agreed.'}
    note(a,0,1,Z,C.red);orders.m.color.set(C.gold);if(a)g.shake(orders);return 'Orders calls Billing and gets no answer.'}
   note(a,0,1,Z,C.gold);return rename?'Orders puts a message on the queue, still in the agreed shape.':'Orders puts the order on the queue, where it waits.';
  },
  a=>{
   if(r.billingBreaks){bd.m.color.set(C.red);billing.m.color.set(C.red);cross(g,BX,2.4,Z,1.4);if(a)g.shake(billing);return 'Billing looks for "price" and finds nothing. Both now have to be released together.'}
   if(r.ordersStop){orders.m.color.set(C.red);od.m.color.set(C.red);buyer.m.color.set(C.red);return 'Orders cannot finish the sale. A Billing problem became an Orders problem.'}
   buyer.m.color.set(C.green);
   if(rename)return c.link==='call'?'Billing works as before, and gets its answer at once.':'Billing works as before. It reads the message whenever it is ready.';
   return 'Orders takes the order. Billing handles it when it is back.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{if(c.link===(s.need==='now'?'call':'queue'))return '';
  if(c.link==='table')return 'A shared table lets Billing depend on Orders’ column names, so renaming one means releasing both together.';
  return s.need==='now'?'A queue gives Orders no answer when the buyer is waiting. Billing reads the message later.':'With a direct call, Orders cannot take an order while Billing is down.'},
 break:(s,c)=>{if(tasks.break.solved(s,c))return '';const r=outcome(c);
  if(s.want==='billing')return c.event==='down'?'Billing being down is not a change inside Orders, so this does not show a change breaking it.':'Billing gets data through an agreed shape, so the renamed column does not reach it.';
  return c.event==='rename'?'A renamed column is a change in Orders, not a Billing problem that stops Orders.':'Orders does not wait for Billing here, so it carries on while Billing is down.'},
};
