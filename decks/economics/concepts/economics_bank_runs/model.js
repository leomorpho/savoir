// A bank with $100 of deposits, some kept in cash and the rest lent out. Depositors arrive one at a time. Pure rules, then the bank counter and tied-up loans.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {padlock,cross,badge} from '../../../../cards/parts.js';
import {pick,money} from '../../kit.js';
const DEPOSIT=20,PEOPLE=5,FIRE=.5,NEED=1;
// cash: held ready. loans: what the loans are truly worth. insured: depositors are repaid by an insurer, so only those who need money come.
// lender: a central bank lends up to the true value of the loans. The bank keeps them, but they are pledged to the lender.
export function sim({cash=20,loans=80,insured=false,lender=false}){
 let till=cash,free=loans,pledged=0,paid=0,short=0;
 const lost=100-cash-loans,arrivals=insured?NEED:PEOPLE,rows=[{till,free,pledged,short}];
 for(let i=0;i<arrivals;i++){
  let want=DEPOSIT;
  const fromTill=Math.min(till,want);till-=fromTill;want-=fromTill;
  if(lender){const got=Math.min(want,free);free-=got;pledged+=got;want-=got}
  else{const got=Math.min(want,free*FIRE);free-=got/FIRE;want-=got}
  paid+=DEPOSIT-want;short+=want;
  rows.push({till,free,pledged,short});
 }
 return {rows,arrivals,paid,short,lost};
}
// keep: pay everyone and leave the loans whole. open: the same money, with no insurer on offer.
export const tasks={
 calm:{
  make:r=>{const cash=pick(r,[20,40]);return {task:'calm',cash,loans:100-cash,want:pick(r,['keep','open']),insured:false,lender:false,show:['insured','lender']}},
  q:s=>'The loans are sound and the bank keeps $'+s.cash+' in cash. Fear starts a run. Use exactly one of insurance and emergency lending. '+(s.want==='keep'?'Pay everyone who needs money, without selling or borrowing against any loan.':'No insurer is available. Still pay every depositor who lines up.'),
  solved:(s,c)=>c.want==='keep'?c.insured&&!c.lender:!c.insured&&!sim(c).short,
  answer:s=>s.want==='keep'?{insured:true,lender:false}:{insured:false,lender:true},
  why:s=>s.want==='keep'?'Insurance removes the reason to rush, so the loans are never touched.':'Lending against sound loans supplies the cash a run demands, without a cheap sale.',
  real:'Emergency lending works when the loans are good and only cash is missing.'},
 broken:{
  make:r=>({task:'broken',cash:20,loans:pick(r,[80,50,40]),insured:false,lender:false,show:['lender','insured']}),
  q:s=>'The bank’s $80 of loans are truly worth $'+s.loans+'. Protect every depositor with exactly one tool. Use insurance only if lending against the loans cannot pay them all.',
  solved:(s,c)=>c.loans===80?c.lender&&!c.insured:c.insured&&!c.lender,
  answer:s=>s.loans===80?{lender:true,insured:false}:{insured:true,lender:false},
  why:s=>s.loans===80?'The loans are sound, so a loan against them is enough. Only cash was missing.':'Lending against bad loans cannot create the missing value. Insurance protects depositors, and the loss falls on someone else.',
  real:'A bank short of cash differs from one that is truly broken, and the difference is hard to see in a panic.'},
};
export const figures={
 run:{cash:20,loans:80,insured:false,lender:false,show:['insured']},
 lend:{cash:20,loans:80,insured:false,lender:false,show:['lender']},
 // A firm with no depositors, funded by loans that must be renewed every day, after a small loss that nobody can locate.
 night:{cash:20,loans:75,insured:false,lender:false,night:true,show:['lender']},
};
export const button='Open the doors';
export const settings=s=>shown([
 ['insured','Deposits',[[false,'Not insured'],[true,'Insured']]],
 ['lender','Emergency loan',[[false,'None'],[true,'On good value']]],
],s);
// A counter with a queue in front of it. Behind it, the cash is coins to hand and the loans are houses that cannot be handed over.
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task];
 const {cash=20,loans=80}=c,face=100-cash,count=face/20,each=loans/count;
 const HX=i=>-.55+i*1.42,HZ=-2.7,TX=-3.7,TZ=-2.3;
 // The vault floor and the counter between the bank and the street.
 g.slab(TX,TZ,2.5,2.4,C.mist,.12);
 g.box(g.group(0,0,-.35),3.2,.75,.55,.08,g.mat(C.wood),0,.375,0);
 g.box(g.group(0,0,-.35),3.5,.12,.8,.04,g.mat(C.brown),0,.81,0);
 // One house for each $20 lent. Its solid part is what that loan is truly worth, the pale posts are what was lent.
 const houses=Array.from({length:count},(_,i)=>{
  const at=g.group(HX(i),0,HZ),full=1.7;
  g.box(at,1.16,.14,1.16,.05,g.mat(C.floor),0,.07,0);
  for(const x of [-.5,.5])for(const z of [-.5,.5])g.box(at,.07,full,.07,.02,g.mat(C.steel),x,full/2+.14,z);
  const wall=g.group(0,.14,0,at),held=g.group(0,.14,0,at),roof=g.group(0,.14,0,at);
  const wm=g.mat(C.gold),pm=g.mat(C.purple);
  g.box(wall,.92,1,.92,.04,wm,0,.5,0);g.box(held,.94,1,.94,.04,pm,0,.5,0);
  g.box(roof,.72,.72,.98,.03,g.mat(C.brown),0,0,0).rotation.z=Math.PI/4;
  const lock=padlock(g,0,.1,.66,C.lilac);at.add(lock);
  return {at,wall,held,roof,lock};
 });
 const coin=(x,y,z,v)=>g.disc(x,y,z,.2+.17*v/20,.16,C.green);
 const coins=Array.from({length:cash/20},(_,i)=>coin(TX-.45+i*.9,.12,TZ,20));
 const lbl={cash:g.label('',TX,0,-.7),loans:g.label('',HX((count-1)/2),3.9,HZ),short:g.label('',-3.9,0,4.2),paid:g.label('',3.9,0,4.2)};
 // Draw what the bank holds after row n. Each house gives up value in turn, pledged ones turn purple from the left.
 function holdings(n,animate){
  const x=r.rows[n],was=r.rows[Math.max(0,n-1)];
  houses.forEach((h,i)=>{
   const pledged=Math.max(0,Math.min(each,x.pledged-i*each));
   const left=Math.max(0,Math.min(each,x.free+x.pledged-i*each)),free=left-pledged;
   const before=Math.max(0,Math.min(each,was.free+was.pledged-i*each));
   const H=v=>v/20*1.7;
   const set=q=>{const now=before+(left-before)*q,p=Math.min(pledged,now),f=now-p;
    h.held.scale.y=H(p)||.001;h.held.visible=p>0;h.wall.position.y=.14+H(p);h.wall.scale.y=H(f)||.001;h.wall.visible=f>0;
    h.roof.position.y=.14+H(now);h.roof.visible=now>0};
   h.lock.visible=pledged>0;
   if(animate&&before!==left)g.tween(450,set);else set(1);
  });
  coins.forEach((o,i)=>o.visible=i<Math.ceil(x.till/20));
  lbl.cash.set('Cash '+money(x.till));
  lbl.loans.set((c.night?'Assets ':'Loans ')+money(x.free+x.pledged)+(x.pledged?'<i>'+money(x.pledged)+' pledged</i>':''));
  lbl.short.set('Unpaid '+money(x.short),x.short?'bad':'');
  lbl.paid.set('Paid '+money(n*20-x.short));
 }
 const colours=[C.cyan,C.pink,C.sky,C.lilac,C.blush];
 const wires=[];
 const people=Array.from({length:PEOPLE},(_,i)=>{
  const x=-2.6+i*1.3;
  if(!c.night)return g.person(-2.2+i*1.1,2.7,colours[i]);
  // Overnight lenders withdraw electronically: funding links break, nobody queues at the counter.
  wires.push(g.link([0,.1],[x,2.7],C.steel,.05));
  const terminal=g.group(x,0,2.7);
  g.box(terminal,.8,.12,.65,.04,g.mat(C.off),0,.06,0);
  g.box(terminal,.65,.65,.14,.04,g.mat(C.white),0,.5,-.12);
  g.box(terminal,.5,.42,.04,.02,g.mat(colours[i]),0,.52,-.03);
  return terminal;
 });
 holdings(0,false);
 let ok0=0,no=0;
 // Depositors with no reason to rush stay where they are, behind the insurer's shield.
 if(c.insured)badge(g,'shield',-2.2+2.5*1.1,2.3,2.7,'green');
 const captions=r.rows.slice(1).map((x,i)=>{
  const was=r.rows[i],who=c.night?'Lender '+(i+1):'Depositor '+(i+1);
  if(x.short>was.short)return who+' cannot be paid in full.';
  const how=x.pledged>was.pledged?' Assets are pledged, not sold.':x.free<was.free?' Assets are sold at half price.':'';
  return who+(c.night?' does not renew $20.':' withdraws $20.')+how;
 });
 const events=captions.map((text,i)=>a=>{
  const x=r.rows[i+1],was=r.rows[i],got=20-(x.short-was.short),p=people[i];
  const gone=x.short>was.short,k=gone?no++:ok0++;
  const to=c.night?[-2.6+i*1.3,0,2.7]:gone?[-4.6+k*.55,0,1.2+k*.45]:[4.6-k*.55,0,1.2+k*.45];
  holdings(i+1,a);
  if(got>0){
   const fromTill=was.till>x.till,h=HX(Math.min(count-1,Math.floor((x.free+x.pledged)/each)));
   const o=coin(fromTill?TX:h,fromTill?.3:1.6,fromTill?TZ:HZ,got);
   const end=[to[0],c.night?1.2:2.15,to[2]];
   if(a)g.move(o,end,700,1.4);else o.position.set(...end);
  }
  if(c.night)wires[i].visible=false;else place(g,p,...to,a);
  if(gone)cross(g,to[0],(c.night?1.25:2.3)+(got>0?.45:0),to[2],.55).rotation.x=Math.PI/2.6;
  return text;
 });
 const ok=task?task.solved(c,c):!r.short;
 const verdict=c.insured?money(r.paid)+' was paid out. The other '+money(100-r.paid)+' stays in the bank, protected but not paid out.'
  :r.short?money(r.short)+' could not be paid.'+(c.night&&c.lender?' Only the real loss is left.':' The first to leave got theirs.')
  :'Everyone was paid'+(c.lender?'. Purple loans are still held, but pledged.':'.');
 events.push(()=>verdict);
 const first=c.night?'No queue. $100 is borrowed overnight: '+money(cash)+' is cash, and '+money(face)+' of assets are now worth '+money(loans)+'.'
  :'$100 of deposits: '+money(cash)+' in cash and '+money(face)+' lent'+(loans<face?', now worth '+money(loans):'')+'. Guess who gets paid.';
 return steps(r,ok,first,events,900);
}
