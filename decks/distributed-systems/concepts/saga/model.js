import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const undo=c.a===1,reliable=c.b===1||(c.mode===0&&!c.v&&c.b===0);
 const note=!undo?(c.a===2?'History erased, flight still booked':'Flight stays booked'):!reliable?(c.b===0?'Undo lost, flight stays booked':'Customer was refunded twice')
  :c.mode===1?'Repaired: no failure reproduced':!c.v&&c.b===1?'Works, but retry was not needed':'Compensation completes visibly';
 return {undo,reliable,note}}
const spec={controls:[["Repair", ["do nothing", "compensate", "erase history"]], ["Undo delivery", ["one attempt", "durable retry", "repeat blindly"]]],sim:simulate,rounds:[{q:s=>`The flight was confirmed before the hotel failed. Compensation ${s.v?'can lose its reply and must survive retry':'is guaranteed to finish in one attempt in this scenario'}. Repair the booking using only the delivery mechanism needed.`,ok:(c,r)=>r.undo&&(c.v?r.reliable:c.b===0),why:"Compensation is a new visible action. Guaranteed delivery needs one attempt in this scenario; uncertain delivery needs durable retry. Neither erases the earlier booking."},{q:s=>`A customer saw the flight confirmation. The hotel fails and ${s.v?'a crash':'a lost request'} interrupts compensation. Reproduce a visible booking left unrepaired by a one-shot compensation.`,ok:(c,r)=>r.undo&&c.b===0,why:"The forward action was already visible. A failed compensation leaves an unrepaired interval; this is not the atomic invisibility of database rollback."}],real:"Compensations can fail and need the same recovery discipline as forward actions."};
export const {tasks,figures,button,result}=network(spec);
// The customer already holds the flight ticket when the hotel says no. An undo has to travel back to the airline, perhaps over a hole.
const CX=-3.7,FX=-1,HX=2.6,SZ=-2,DX=1.2,DZ=1.5,HOLE=[.1,-.25],GREY='#8a94a6';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
const done=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
const lossy=c=>!((c.mode||0)===0&&!c.v);
const ticket=(k,x,y,z,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,1.2,.18,.85,.05,o.m,0,0,0);k.box(o,.08,.05,.85,.01,k.mat(C.white),-.3,.1,0);return o};
function draw(k,c){
 const you=k.person(CX,-.3,GREY);
 const held=ticket(k,CX,2.35,-.3,C.green);
 k.slab(FX,SZ,2,1.6,'#aebfe8');k.slab(HX,SZ,2,1.6,'#aebfe8');
 const flight=ticket(k,FX,.32,SZ,C.green);
 k.link([DX,DZ],[FX,SZ+.8],'#b9c2d0',.55);
 if(lossy(c))k.disc(HOLE[0],0,HOLE[1],.55,.16,C.dark);
 k.slab(DX+.5,DZ,2.6,1.3);
 const note=k.group(DX,.32,DZ);note.m=k.mat(C.white);k.box(note,1,.16,.9,.04,note.m,0,0,0);for(const z of [-.2,.1])k.box(note,.7,.04,.09,.01,k.mat(GREY),0,.09,z);
 k.label('customer',CX,0,.8,'');k.label('flight',FX,.9,SZ-.95,'');k.label('hotel',HX,.9,SZ-.95,'');k.label('steps to undo',DX+.5,0,DZ+1,'');
 return {you,held,flight,note};
}
async function act(k,c,{you,held,flight,note}){
 const hotel=ticket(k,DX,1,DZ,C.white);
 await k.move(hotel,[HX,.32,SZ],500,1);await k.tint(hotel.m,C.red);await k.shake(hotel);await k.move(hotel,[HX+1.4,.1,SZ+1.3],300,.4);
 const red=()=>Promise.all([k.tint(flight.m,C.red),k.tint(held.m,C.red),k.tint(you.m,C.red)]).then(()=>Promise.all([k.shake(flight),k.shake(held)]));
 const undo=async lost=>{
  const o=k.ball(DX,.7,DZ,C.white,.3);
  if(lost){await k.move(o,[HOLE[0],.3,HOLE[1]],380,.6);await k.tint(o.m,C.red,120);return false}
  await k.move(o,[FX,.7,SZ],550,1.5);k.remove(o);return true;
 };
 let paid=0;
 const refund=async col=>{const coin=k.disc(FX,.5,SZ,.36,.16,col);await k.move(coin,[CX+.95,.05+paid++*.22,.35],450,1.2);return coin};
 if(c.a===2){await k.tween(400,q=>note.scale.setScalar(1-q*.999));await red()}
 else if(c.a===0)await red();
 else if(c.b===0&&lossy(c)){await undo(true);k.tint(note.m,GREY);await red()}
 else{
  if(c.b===1&&lossy(c)){await undo(true);k.hop(note);await k.wait(150)}
  await undo(false);
  await Promise.all([k.tint(flight.m,GREY),k.tint(held.m,GREY),k.tween(350,q=>flight.rotation.x=held.rotation.x=q*Math.PI)]);
  const first=await refund(C.green);
  if(c.b===2){await undo(false);const second=await refund(C.red);k.tint(first.m,C.red);await Promise.all([k.tint(you.m,C.red),k.shake(second),k.shake(first)])}
  else{const extra=c.b===1&&!lossy(c);await k.tint(you.m,extra?C.gold:C.green);k.tint(note.m,extra?C.gold:C.green)}
 }
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
