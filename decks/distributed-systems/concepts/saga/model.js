import {C} from '../../../../cards/stage.js';
import {network} from "../../network.js";
export function simulate(c){const undo=c.a===1,reliable=c.b===1||(c.mode===0&&!c.v&&c.b===0);
 const note=!undo?(c.a===2?'History erased, flight still booked':'Flight stays booked'):!reliable?(c.b===0?'Undo lost, flight stays booked':'Customer was refunded twice')
  :c.mode===1?'Repaired: no failure reproduced':!c.v&&c.b===1?'Works, but retry was not needed':'Compensation completes visibly';
 return {undo,reliable,note}}
const spec={controls:[["Repair", ["do nothing", "compensate", "erase history"]], ["Undo delivery", ["one attempt", "durable retry", "repeat blindly"]]],sim:simulate,rounds:[{q:s=>`The flight was confirmed before the hotel failed. Compensation ${s.v?'can lose its reply and must survive retry':'is guaranteed to finish in one attempt in this scenario'}. Repair the booking using only the delivery mechanism needed.`,ok:(c,r)=>r.undo&&(c.v?r.reliable:c.b===0),why:"Compensation is a new visible action. Guaranteed delivery needs one attempt in this scenario; uncertain delivery needs durable retry. Neither erases the earlier booking."},{q:s=>`A customer saw the flight confirmation. The hotel fails and ${s.v?'a crash':'a lost request'} interrupts compensation. Reproduce a visible booking left unrepaired by a one-shot compensation.`,ok:(c,r)=>r.undo&&c.b===0,why:"The forward action was already visible. A failed compensation leaves an unrepaired interval; this is not the atomic invisibility of database rollback."}],real:"Compensations can fail and need the same recovery discipline as forward actions."};
export const {tasks,figures,button}=network(spec);
import {steps,options,place} from '../../../../cards/steps.js';
export const settings=()=>[options('a','Repair',['Do nothing','Compensate','Erase history']),options('b','Send the undo',['Once','Until confirmed','Again and again'])];
export function timeline(g,c){
 const r=simulate(c),lossy=!((c.mode||0)===0&&!c.v),YOU=[-3.8,2.5],AIR=[-3.8,-2.6],HOTEL=[3.8,-2.6],LOG=[1.9,2],events=[];
 g.link(AIR,[LOG[0],LOG[1]-.9],C.steel,.24);g.person(...YOU,C.purple);g.label('Customer',YOU[0],0,3.9);
 g.slab(...AIR,3,1.8,C.mist);g.label('Flight',AIR[0],0,-4.5);g.slab(...HOTEL,3,1.8,C.mist);g.label('Hotel',HOTEL[0],0,-4.5);g.slab(...LOG,4.6,1.8,C.mist);g.label('Booking record',LOG[0],0,3.6);
 const ticket=(x,z,col)=>{const o=g.slab(x,z,1.5,.9,col,.3);o.position.y=.22;return o};
 const flight=ticket(...AIR,C.green),note=ticket(LOG[0]-1.2,LOG[1],C.green),state=g.label('Booked',AIR[0],0,-1.1);
 let coins=0;const refund=(a,col)=>{const o=g.disc(AIR[0],.5,AIR[1],.42,.2,col);place(g,o,YOU[0]+1.1+coins++*.9,0,YOU[1],a)};
 const fly=(col,lost,a)=>{const o=g.ball(LOG[0],.8,LOG[1]-.9,col,.32),mid=[-.95,.5,-.75];if(lost)place(g,o,...mid,a);else if(a)g.move(o,[AIR[0]+1,.8,AIR[1]+.6],600,.5).then(()=>g.remove(o),()=>{});else g.remove(o)};
 events.push(a=>{const o=ticket(...HOTEL,C.red);if(a)g.shake(o);return 'The hotel has no room, so the trip cannot happen. The flight is already booked.'});
 if(c.a===0)events.push(()=>'Nobody undoes the flight.');
 else if(c.a===2)events.push(()=>{g.remove(note);return 'The record is erased. The airline does not know about that.'});
 else{
  const undone=a=>{fly(C.blue,false,a);flight.m.color.set(C.mute);note.m.color.set(C.mute);state.set('Cancelled');refund(a,C.green)};
  if(lossy&&c.b<2)events.push(a=>{fly(C.red,true,a);return 'A request to cancel is sent, but it gets lost on the way.'});
  if(!(lossy&&c.b===0))events.push(a=>{undone(a);return (lossy&&c.b===1?'No confirmation came, so it is sent again. ':'A request to cancel arrives. ')+'The flight is cancelled and refunded.'});
  if(c.b===2)events.push(a=>{fly(C.red,false,a);refund(a,C.red);return 'It is sent again, although it had worked. The airline refunds a second time.'});
 }
 const good=r.undo&&r.reliable;
 events.push(()=>{if(!r.undo||(lossy&&c.b===0))flight.m.color.set(C.red);return good?'The customer saw a booking, then a cancellation. Both stay on record.':!r.undo?'The customer still has a flight and no hotel.':c.b===2?'The trip is undone, but the refund was paid twice.':'The undo was tried once and failed. The flight is still booked.'});
 return steps(r,good,'The flight is booked and paid. Now the hotel has to be booked too.',events,1300);
}
