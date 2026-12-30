import {C} from '../../../../cards/stage.js';
import {steps,options,place,shown} from '../../../../cards/steps.js';
export function simulate(c){const undo=c.a===1,lost=c.mode===1||!!c.v,reliable=c.b===1||(!lost&&c.b===0);
 const refunds=!undo?0:c.b===2?2:reliable?1:0;
 const note=!undo?(c.a===2?'History erased, flight still booked':'Flight stays booked'):!reliable?(c.b===0?'Undo lost, flight stays booked':'Customer was refunded twice')
  :c.mode===1?'Repaired: no failure reproduced':!c.v&&c.b===1?'Works, but retry was not needed':'Compensation completes visibly';
 return {undo,lost,reliable,refunds,note}}
export const tasks={
 repair:{
  make:r=>({task:'repair',mode:0,v:Math.floor(r()*2),a:0,b:0,show:['a','b']}),
  q:s=>'The hotel fails after the flight is booked. '+(s.v?'The first cancel request gets lost.':'The first cancel request will get through.')+' Cancel the flight with one refund. Set up retries only if needed.',
  solved(s,c){const r=simulate({...c,mode:s.mode,v:s.v});return r.refunds===1&&(r.lost||c.b===0)},
  answer:s=>({a:1,b:s.v?1:0}),
  why:s=>'<kbd>Compensate</kbd> sends a new action to cancel the flight. '+(s.v?'<kbd>Until confirmed</kbd> sends the lost request again and stops once it works.':'<kbd>Once</kbd> is enough here because the first request gets through.'),
  real:'Keep a record of what still needs undoing. When a request can fail, try it again and make repeats safe.'
 },
 adapt:{
  make:r=>({task:'adapt',mode:1,v:Math.floor(r()*2),a:1,b:1,show:['b']}),
  q:s=>'The hotel fails and the program tries to cancel the flight. '+(s.v?'The worker crashes before its first request gets through.':'The first cancel request gets lost.')+' Show how the flight could stay booked after the attempt.',
  solved(s,c){const r=simulate({...c,a:s.a,mode:s.mode,v:s.v});return r.undo&&r.refunds===0},
  answer:()=>({b:0}),
  why:()=>'With <kbd>Send the undo</kbd> set to <kbd>Once</kbd>, nobody tries again when the first request fails. The booking the customer saw stays in place.',
  real:'The first action can stay in effect until its compensation succeeds. A saved list of repairs helps a new worker pick up where the old one stopped.'
 }
};
export const figures={
 flow:{a:0,b:0,v:0,mode:0,show:['a']},
 undo:{a:1,b:0,v:1,mode:0,show:['b']}
};
export const button='Run';
export const settings=s=>shown([
 options('a','Repair',['Do nothing','Compensate','Erase history']),options('b','Send the undo',['Once','Until confirmed','Again and again'])
],s);
export function timeline(g,c){
 if(c.task==='adapt')c={...c,a:1};
 const r=simulate(c),crash=c.mode===1&&!!c.v,YOU=[-3.8,2.5],AIR=[-3.8,-2.6],HOTEL=[3.8,-2.6],LOG=[1.9,2],events=[];
 g.link(AIR,[LOG[0],LOG[1]-.9],C.steel,.24);g.person(...YOU,C.purple);g.label('Customer',YOU[0],0,3.9);
 g.slab(...AIR,3,1.8,C.mist);g.label('Flight',AIR[0],0,-4.5);g.slab(...HOTEL,3,1.8,C.mist);g.label('Hotel',HOTEL[0],0,-4.5);g.slab(...LOG,4.6,1.8,C.mist);g.label('Booking record',LOG[0],0,3.6);
 const ticket=(x,z,col)=>{const o=g.slab(x,z,1.5,.9,col,.3);o.position.y=.22;return o};
 const flight=ticket(...AIR,C.green),note=ticket(LOG[0]-1.2,LOG[1],C.green),state=g.label('Booked',AIR[0],0,-1.1);
 let coins=0;const refund=(a,col)=>{const o=g.disc(AIR[0],.5,AIR[1],.42,.2,col);place(g,o,YOU[0]+1.1+coins++*.9,0,YOU[1],a)};
 const fly=(col,lost,a)=>{const o=g.ball(LOG[0],.8,LOG[1]-.9,col,.32),mid=[-.95,.5,-.75];if(lost)place(g,o,...mid,a);else if(a)g.move(o,[AIR[0]+1,.8,AIR[1]+.6],600,.5).then(()=>g.remove(o),()=>{});else g.remove(o)};
 events.push(a=>{const o=ticket(...HOTEL,C.red);if(a)g.shake(o);return 'The hotel has no room. The flight is already booked.'});
 if(c.a===0)events.push(()=>'Nobody undoes the flight.');
 else if(c.a===2)events.push(()=>{g.remove(note);return 'The record is erased. The airline does not know about that.'});
 else{
  const undone=a=>{fly(C.blue,false,a);flight.m.color.set(C.mute);note.m.color.set(C.mute);state.set('Cancelled');refund(a,C.green)};
  if(r.lost)events.push(a=>{fly(C.red,true,a);return crash?'The worker crashes before the first cancel request reaches the airline.':'The first cancel request gets lost on the way.'});
  if(r.refunds>0)events.push(a=>{undone(a);return (crash?'A new worker sends the saved request.':r.lost?'The booking program tries again.':'The cancel request arrives.')+' The airline cancels and refunds the flight.'});
  if(r.refunds>1)events.push(a=>{fly(C.red,false,a);refund(a,C.red);return 'It is sent again, although it had worked. The airline refunds a second time.'});
 }
 events.push(()=>{
  if(!r.refunds)flight.m.color.set(C.red);
  if(c.a===2)return 'The record is gone, but the customer still has a flight and no hotel.';
  if(!r.undo)return 'The customer still has a flight and no hotel.';
  if(r.refunds>1)return 'The flight is cancelled, but the airline paid two refunds.';
  if(!r.refunds)return 'The one cancel attempt failed. The flight is still booked.';
  if(c.task==='repair'&&!r.lost&&c.b===1)return 'The flight was cancelled and refunded on the first try. A retry plan was unneeded here.';
  return 'The customer saw a booking, then a cancellation. Both stay on record.';
 });
 const first=c.task==='adapt'?(crash?'The worker crashes during the first cancel attempt.':'The first cancel request gets lost.')+' Watch what happens to the booking.'
  :c.show.includes('b')?(r.lost?'The first cancel request will fail.':'The first cancel request will get through.')+' Watch whether the flight is cancelled and refunded once.'
   :'If you cancel, one request will get through. What can undo the booking?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.refunds===1,first,events,1300);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 repair:(s,c)=>c.a===0?'Nobody asked the airline to cancel, so the flight stays booked and paid, with no refund.'
  :c.a===1&&c.b===2?'The request was sent again even after it had worked, so the airline refunded the flight twice.':'',
 adapt:(s,c)=>c.b===1?'The request was sent until the airline confirmed it, so the flight was cancelled. It did not stay booked.'
  :c.b===2?'The request kept being sent, so it got through, even twice. The flight was cancelled instead of staying booked.':'',
};
