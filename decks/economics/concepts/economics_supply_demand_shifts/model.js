import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

const EVENTS={frost:[0,-1],craze:[1,0],harvest:[0,1],fades:[-1,0]};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// demand: price = -quantity + d. supply: price = quantity - s. Their meeting point moves when a curve shifts.
export function sim({demand,supply}){
 const price=Math.sign(demand-supply),quantity=Math.sign(demand+supply);
 return {demand,supply,price,quantity};
}
const shifts=c=>c.event?{demand:EVENTS[c.event][0],supply:EVENTS[c.event][1]}:c;
const word=v=>v>0?'rises':v<0?'falls':'holds';
const tell=c=>{const r=sim(shifts(c));return 'price '+word(r.price)+' and sales '+word(r.quantity)};
const names={frost:'A frost',craze:'A health craze',harvest:'A bumper crop',fades:'A fad fading'};
export const tasks={
 event:{
  make(r){const goal=pick(r,Object.keys(EVENTS));return {task:'event',goal,event:pick(r,Object.keys(EVENTS).filter(e=>e!==goal)),show:['event']}},
  q:s=>'In a fruit market the '+tell({event:s.goal})+'. Pick the event that does this.',
  solved:(s,c)=>c.event===s.goal,
  answer:s=>({event:s.goal}),
  why:s=>names[s.goal]+' shifts '+(EVENTS[s.goal][0]?'demand':'supply')+', so the '+tell({event:s.goal})+'. The other curve stays where it was.',
  real:'One price move fits more than one story. Quantity narrows it down.'},
 curves:{
  make(r){const goal=pick(r,[[1,0],[0,-1],[1,-1]]);return {task:'curves',goal,demand:0,supply:0,show:['demand','supply']}},
  q:s=>{const r=sim({demand:s.goal[0],supply:s.goal[1]});return 'Move the curves so the price '+word(r.price)+' and the number sold '+word(r.quantity)+'.'},
  solved:(s,c)=>c.demand===s.goal[0]&&c.supply===s.goal[1],
  answer:s=>({demand:s.goal[0],supply:s.goal[1]}),
  why:s=>s.goal[0]&&s.goal[1]?'More demand with less supply both push price up, while their pulls on sales cancel in this equal example.':s.goal[0]?'More demand moves the meeting point up along supply: dearer and more sold.':'Less supply moves the meeting point up along demand: dearer and less sold.',
  real:'Real markets often shift both curves at once.'},
};
export const miss={
 event:(s,c)=>names[c.event]+' makes the '+tell(c)+'. The market in the question shows that the '+tell({event:s.goal})+'.',
 curves:(s,c)=>'With these curves the '+tell(c)+'. The goal was: the '+tell({demand:s.goal[0],supply:s.goal[1]})+'.',
};
export const figures={fruit:{event:'frost',show:['event']}};
export const button='Apply the change';
const step={'-1':'Less','0':'Same','1':'More'};
export const settings=s=>shown([
 choices('event','Event',{frost:'Frost',craze:'Health craze',harvest:'Bumper crop',fades:'Fad fades'}),
 ['demand','Demand',[-1,0,1].map(v=>[v,step[v]])],
 ['supply','Supply',[-1,0,1].map(v=>[v,step[v]])],
],s);

export function timeline(g,c){
 const r=sim(shifts(c)),D=1.5;
 // On the floor: quantity to the right, price toward the back.
 const at=(q,p)=>[q*1.1,-p*1.05];
 g.link([-4.4,3.9],[4.6,3.9],C.dark,.12);g.link([-4.4,3.9],[-4.4,-3.9],C.dark,.12);
 g.label('Price',-4.4,0,-5.2);g.label('Quantity',4,0,5);
 const line=(shift,demand,col,h)=>{
  const o=g.group(0,h,0),k=demand?-1:1;
  const a=at(-2.6,k*-2.6),b=at(2.6,k*2.6),l=g.link(a,b,col,.2);o.add(l);
  o.to=(v,anim)=>place(g,o,v*D*1.1*.9,h,0,anim);
  return o;
 };
 line(0,true,C.mist,0);line(0,false,C.mist,0);
 const demand=line(0,true,C.blue,.08),supply=line(0,false,C.purple,.14);
 g.label('Demand',3.55,0,3.35);g.label('Supply',3.55,0,-4);
 g.disc(0,.1,0,.34,.15,C.mute);
 const ball=g.ball(0,.55,0,C.gold,.34);
 const events=[
  a=>{
   demand.to(r.demand,a);supply.to(r.supply,a);
   const moved=[r.demand&&'demand',r.supply&&'supply'].filter(Boolean);
   return moved.length?'The '+moved.join(' and ')+' curve'+(moved.length>1?'s slide.':' slides. The other stays.'):'Neither curve moves.';
  },
  a=>{
   const q=(r.demand+r.supply)*D*.45,p=(r.demand-r.supply)*D*.45,[x,z]=at(q,p);
   place(g,ball,x,.55,z,a);
   return 'The meeting point moves. The grey spot marks where it started.';
  },
  ()=>'Price '+word(r.price)+'. Sales '+({rises:'rise',falls:'fall',holds:'hold'})[word(r.quantity)]+'.',
 ];
 return steps(r,c.task?tasks[c.task].solved(c,c):true,'The curves meet at the grey spot. Watch which curve moves, then price and sales.',events,1000);
}
