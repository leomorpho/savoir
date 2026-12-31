// Support and Billing both deal with "customers". model: one 'shared' record, or each team has its 'own' and translates at the border.
// change: 'field' (Billing now requires a tax number) or 'rate' (a discount both teams must quote the same changes; only Billing is told).
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,page,cross} from '../../../../cards/parts.js';
export function apply(c){
 const {model,change}={...c,...c.preset};
 const turnedAway=change==='field'&&model==='shared',differ=change==='rate'&&model==='own';
 return {turnedAway,differ,fine:!turnedAway&&!differ};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const change=pick(r,['field','rate']),preset={change};return {task:'fix',change,preset,model:change==='field'?'shared':'own',show:['model']}},
  q:s=>s.change==='field'?'Billing will require a tax number. Support must still open a chat for anyone. Should the two teams share one customer record?'
   :'Support and Billing must quote the same discount, and it changes often. Billing edits it, and nobody tells Support. Should it be shared?',
  solved:(s,c)=>apply({...c,...s.preset}).fine,
  answer:s=>({model:s.change==='field'?'own':'shared'}),
  why:s=>s.change==='field'?'Billing’s rule must not apply to Support’s customer. Each context keeps its own model and translates between them.':'The meaning and the rule are the same for both, so one shared piece keeps them equal. Its changes need coordination.',
  real:'Share a model only where its meaning and rules agree, and accept that sharing means changing it together.'},
 break:{
  make(r){const change=pick(r,['field','rate']),preset={change};return {task:'break',change,preset,model:change==='field'?'own':'shared',show:['model']}},
  q:s=>s.change==='field'?'Billing now requires a tax number. Make a new chat customer get turned away by Support.'
   :'A shared discount changes and only Billing is told. Make the two teams quote different prices.',
  solved:(s,c)=>{const r=apply({...c,...s.preset});return s.change==='field'?r.turnedAway:r.differ},
  answer:s=>({model:s.change==='field'?'shared':'own'}),
  why:s=>s.change==='field'?'With one record, Billing’s required field also applies to Support, whose customer has no tax number.':'With two copies, only the copy that was edited changes, so the quotes drift apart.',
  real:'One universal record spreads one team’s rules to all. A copy of a shared rule can drift.'},
};
export const figures={customer:{change:'field',model:'shared',show:['model']}};
export const button='Billing changes it';
export const settings=s=>shown([choices('model','Model',{shared:'One shared',own:'One per team'})],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=apply(c),shared=c.model==='shared',field=c.change==='field';
 const SX=-3,BX=3,DZ=1.6,MZ=-2.6;
 const desk=(x,col,name)=>{const d=g.slab(x,DZ,2.4,2.2,C.pale,.3);g.person(x-.4,DZ,col).position.y=.3;g.label(name,x,0,3.6);return d};
 const sd=desk(SX,C.purple,'Support'),bd=desk(BX,C.cyan,'Billing');
 const sheet=(x,z,col=C.white)=>page(g,x,1.05,z,col,{w:1.3,h:1.6,ink:C.dark});
 const xs=shared?[0]:[SX,BX],sheets=xs.map(x=>sheet(x,MZ));
 xs.forEach(x=>g.slab(x,MZ,1.9,1.5,C.mist,.2));
 g.label(field?(shared?'Shared customer':'Support’s customer'):(shared?'Shared discount':'Support’s copy'),shared?0:SX,0,-6.4);
 if(!shared)g.label(field?'Billing’s customer':'Billing’s copy',BX,0,-6.4);
 (shared?[SX,BX]:xs).forEach(x=>g.link([x,DZ-1.1],[shared?0:x,MZ+.8],C.steel,.2));
 const person=field?g.person(-.9,5.4,C.gold):null;
 const newChat=field?g.label('New chat',1,0,5.4):null;
 const tag=(x,z,col)=>brick(g,x,1.9,z,.7,.14,.5,col);
 const task=tasks[c.task],ok=task?task.solved(c,c):r.fine;
 return steps(r,ok,field?'A new customer wants a chat. Billing adds a rule: every customer needs a tax number.':'Both teams quote a discount. Billing changes it and tells nobody.',[
  a=>{
   const i=shared?0:1,mark=tag(xs[i],MZ,C.blue);if(a)g.hop(mark);
   return field?'Billing adds "tax number required" to '+(shared?'the shared record.':'its own record.'):'Billing puts the new discount in '+(shared?'the shared piece.':'its own copy.');
  },
  a=>{
   if(field){
    place(g,person,SX+1.2,0,DZ+.5,a);newChat.at(.2,0,DZ+.9);
    return 'The new customer asks Support for a chat. They have no tax number.';
   }
   return shared?'Support reads the same piece, so it sees the new discount too.':'Support still reads its old copy.';
  },
  a=>{
   if(field){
    if(r.turnedAway){sheets[0].m.color.set(C.red);person.m.color.set(C.red);const x=cross(g,SX+1.2,2.5,DZ+.5,1.2);if(a)g.shake(person);return 'The record now demands a tax number, so Support cannot open the chat.'}
    person.m.color.set(C.green);return 'Support’s record needs no tax number. The chat opens, and Billing translates when it must.';
   }
   if(r.differ){sd.m.color.set(C.red);bd.m.color.set(C.gold);return 'Support and Billing quote different prices. The copies drifted apart.'}
   sd.m.color.set(C.green);bd.m.color.set(C.green);return 'Both quote the new discount. One shared piece kept them equal.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{if(apply({...c,...s.preset}).fine)return '';return s.change==='field'?'The shared record applies Billing’s required tax number to Support too, so a chat customer is turned away.':'Each team has its own copy and nobody tells Support, so it keeps quoting the old discount.'},
 break:(s,c)=>{const r=apply({...c,...s.preset});if(s.change==='field'?r.turnedAway:r.differ)return '';return s.change==='field'?'Support has its own record without the tax rule, so the chat opens as before.':'Both teams read one shared piece, so they quote the same discount.'},
};
