// An open order. One person pays it, another cancels it, both after reading that it is open.
// def: 'set' writes the status as asked | 'check' tests the status it read, then writes | 'move' changes it only if it is still open.
// first: who saves first. when: the second reads together with the first, or after the first has saved.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
export function play({def,first='pay',when='together'}){
 // only a conditional write looks at the stored status; after the first save, a late reader sees the new one too
 const refused=def!=='set'&&(def==='move'||when==='after');
 const second=first==='pay'?'cancel':'pay';
 const status=refused?first:second;
 const paid=first==='pay'||!refused;   // whether the payer's coins were taken
 return {refused,status,paid,broken:!refused};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const NAME={pay:'the payment',cancel:'the cancellation'};
export const tasks={
 fix:{
  make:r=>({task:'fix',first:pick(r,['pay','cancel']),def:pick(r,['set','check']),show:['def']}),
  q:s=>'Two callers read an order as open. '+(s.first==='pay'?'One pays, then the other cancels.':'One cancels, then the other pays.')+' Choose how the status changes so that:',
  goals:[
   {t:'only one of the two moves happens',ok:c=>play(c).refused},
   {t:'the check still holds when both read at the same time',ok:c=>play({...c,when:'together'}).refused}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'move'}),
  why:()=>'The write itself must say "only if still open", so that the store tests and changes the status in one step. A test made earlier in memory can be out of date.',
  real:'A conditional update, a version number or a lock in one transaction does this.'},
 break:{
  make:r=>({task:'break',first:pick(r,['pay','cancel']),def:'move',when:'after',show:['def','when']}),
  q:s=>'One caller '+(s.first==='pay'?'pays':'cancels')+' first and another '+(s.first==='pay'?'cancels':'pays')+'. The code does test the status. Make both moves happen anyway.',
  solved:(s,c)=>c.def!=='set'&&play(c).broken,
  answer:()=>({def:'check',when:'together'}),
  why:()=>'Both callers test the value they read before either saved, so both tests pass. Called one after the other, the same code would look correct.',
  real:'Tests that call one operation at a time do not find this.'},
};
export const figures={order:{def:'set',first:'pay',show:['def']}};
export const button='Pay and cancel';
const ALL={set:'Just write it',check:'Test, then write',move:'Write if still open'};
export const settings=s=>shown([
 // the question of the second exercise says the code tests the status, so it offers only the two that do
 choices('def','Status change',s.task==='break'?{check:ALL.check,move:ALL.move}:ALL),
 choices('when','Second reads',{together:'Together',after:'After the first'})
],s);

// Three places for the order: Open at the back, Paid front left, Cancelled front right. The payer stands left.
export function timeline(g,c){
 const r=play(c),first=c.first||'pay',late=c.when==='after';
 const AT={open:[0,-4.2],pay:[-2.3,-.6],cancel:[2.3,-.6]};
 for(const [k,name,col] of [['open','Open',C.white],['pay','Paid',C.pale],['cancel','Cancelled',C.pale]]){
  g.slab(...AT[k],2.9,2.5,col,.18);
  g.label(name,k==='open'?-2.5:AT[k][0],0,AT[k][1]+(k==='open'?0:2.1));
 }
 const parcel=g.group(AT.open[0],.2,AT.open[1]);
 const m=g.mat(C.wood);g.box(parcel,1.5,1,1.2,.1,m,0,.5,0);g.box(parcel,.3,.06,1.22,.02,g.mat(C.brown),0,1.02,0);
 const people={pay:g.person(-2.9,4.9,C.purple),cancel:g.person(2.9,4.9,C.cyan)};
 g.label('Payer',-2.9,0,6.6);g.label('Canceller',2.9,0,6.6);
 const coins=[0,1,2].map(i=>g.disc(-1.8,.1+i*.27,4.9,.45,.22,C.gold));
 const pay=a=>coins.forEach((o,i)=>place(g,o,-3.1,.2+i*.27,.1,a));
 const move=(to,a)=>place(g,parcel,AT[to][0],.2,AT[to][1],a);
 const second=first==='pay'?'cancel':'pay';
 const act=(who,a)=>{move(who,a);if(who==='pay')pay(a);if(a)g.hop(people[who])};
 const ok=c.task?tasks[c.task].solved(c,c):!r.broken;
 const start='The order is open. One person wants to pay it, another to cancel it.';
 return steps(r,ok,start,[
  a=>{
   if(a){g.hop(people[first]);if(!late)g.hop(people[second])}
   return late?'The '+(first==='pay'?'payer':'canceller')+' reads the order first: it says open.':'Both read the order at the same time. Both see that it is open.';
  },
  a=>{
   act(first,a);
   return first==='pay'?'The payer saves first: the order is paid and the coins are taken.':'The canceller saves first: the order is cancelled.';
  },
  a=>{
   const other=second==='pay'?'payer':'canceller',now=first==='pay'?'paid':'cancelled';
   if(r.refused){
    people[second].m.color.set(C.gold);cross(g,second==='pay'?-1.6:1.6,.7,4.9,1.1);if(a)g.shake(people[second]);
    return (c.def==='move'?'The '+other+'’s write asks for an open order. It is '+now+', so nothing changes.':'The '+other+' reads after that save, sees '+now+', and stops.');
   }
   act(second,a);parcel.children[0].material=g.mat(C.red);
   return 'The '+other+' still believes it is open'+(c.def==='check'?', so the test passes,':'')+' and writes over '+NAME[first]+'.';
  },
  ()=>{
   if(r.refused)return first==='pay'?'The order stays paid. To cancel now, someone must ask for a refund.':'The order stays cancelled, and no money is taken.';
   return first==='pay'?'The order says cancelled, but the money was taken and nobody refunds it.':'A cancelled order is paid again: the money is taken for a dead order.';
  },
 ],1100);
}
export const miss={
 fix:(s,c)=>{const r=play(c);
  if(r.refused)return '';
  return c.def==='set'?'Nothing looked at the current status, so the second caller simply wrote over the first. The order had both moves.'
   :'Both callers tested the status they had read. Both tests passed before either write, so the second still wrote over the first.';
 },
 break:(s,c)=>{const r=play(c);
  if(!r.broken)return c.def==='move'?'The write asked for an order that was still open. The store refused the second one, whenever it had read.'
   :'The second caller read after the first had saved, saw the new status and stopped. Only one move happened.';
  return '';
 },
};
