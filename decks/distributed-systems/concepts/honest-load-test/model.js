import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const scheduled=!!a,due=!!b,keeps=!!d,ok=scheduled&&due&&keeps;
 return {ok,summary:ok?'The whole stall shows up':!scheduled?'No arrivals during the stall':keeps?'On time, but late sends would be missed':!due?'Waiting before late sends vanished':'Tester sent less than planned',steps:[{name:'During stall',text:scheduled?'arrivals continue':'arrivals stop',bad:!scheduled},{name:'Late send',text:due?'delay counted':'delay omitted',bad:!due},{name:'Generator',text:keeps?'target rate met':'under target',bad:!keeps}]};
}
export const spec={
 "controls": [
  {
   "name": "Arrivals",
   "values": [
    "wait for reply",
    "fixed schedule"
   ]
  },
  {
   "name": "Timing",
   "values": [
    "from send",
    "from due"
   ]
  },
  {
   "name": "Generator",
   "values": [
    "falls behind",
    "keeps up"
   ]
  }
 ],
 "context": [
  "Server freezes during the test",
  "Server stalls during the test"
 ],
 "fixQ": [
  "Expose the freeze: keep requests arriving, count any wait before a late send, and send the full planned load.",
  "Expose the stall: keep requests arriving, count any wait before a late send, and send the full planned load."
 ],
 "breakQ": [
  "Use due-time measurement and a capable generator, but hide a stall by waiting for each reply.",
  "Keep scheduled arrivals, but hide generator delay by timing only after each request is sent."
 ],
 "fixWhy": "Send on a fixed schedule, time from planned arrival, and verify the generator keeps up. Otherwise the test quietly backs off or omits user waiting.",
 "breakWhy": "Reply-driven clients stop sending during a freeze. Send-time measurement drops the waiting before a late send. Both make a bad interval look less bad.",
 "real": "Use scheduled arrivals, measure from due time, and verify the generator actually sustains the intended load."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===1&&c.v2===1:c.v0===1&&c.v1===0&&c.v2===0;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Eight requests fall due, one per beat. The server is frozen for beats 3 to 6. The posts show the waits the report records.
const X=t=>-3.3+t*.94,DUE=-.6,CHART=-2.3,NEUTRAL=C.mute;
// when each request is sent (nothing: never), following the settings
export function plan(c){
 return [0,1,2,3,4,5,6,7].map(due=>{
  if(!c.v0){const lost=due>2&&due<6||!c.v2&&due===7;return {due,sent:lost?null:due,done:due===2?6:due+.4}}
  if(due<2||due>5)return {due,sent:c.v2||due<2?due:null,done:due+.4};
  // A frozen server delays replies. Only an overloaded generator delays sends.
  if(c.v2)return {due,sent:due,done:6.4};
  const sent=due<4?due+4:null;return {due,sent,done:sent===null?null:sent+.4};
 });
}
function draw(k,c){
 k.slab((X(2)+X(5))/2,-1,3.8,4.4,C.steel,.08);
 k.label('server frozen',(X(2)+X(5))/2,3.3,CHART-1,'pill off');
 const gen=k.rack(-3.6,2,C.blue,{w:1.1,n:c.v2?2:1});
 k.label(c.v2?'strong tester':'weak tester',-1.6,.1,2.6,'');
 for(let t=0;t<8;t++){k.slab(X(t),DUE,.7,.7,C.white,.14);k.slab(X(t),CHART,.55,.55,C.dark,.1)}
 k.label('planned',3.9,.1,DUE+.9,'');k.label('recorded waits',-3.5,2.3,CHART,'');
 // a fixed schedule has all eight lined up over their beats; a waiting client holds one at a time
 const balls=(c.v0?[0,1,2,3,4,5,6,7]:[0]).map(t=>k.ball(X(t),1.05,DUE,C.white,.24));
 // the stopwatch starts at the planned beat or when the request leaves
 if(c.v1)for(let t=0;t<8;t++)k.box(k.group(X(t),0,DUE+.55),.1,.4,.1,.03,k.mat(C.blue),0,.2,0);
 else{const w=k.disc(-2.5,0,1.5,.3,.25,C.blue);w.name='watch'}
 return {gen,balls};
}
async function act(k,c,{gen,balls}){
 const all=plan(c),ball=t=>c.v0?balls[t]:t?k.ball(-3.6,1.6,2,C.white,.24):balls[0];
 const post=r=>{const at=c.v1?r.due:r.sent,wait=r.done-(c.v1?r.due:r.sent),o=k.group(X(at),.1,CHART);
  o.m=k.mat(wait>1?C.gold:C.green);k.box(o,.42,.5,.42,.06,o.m,0,.25,0);return k.tween(300,q=>o.scale.y=.05+q*wait*1.05)};
 const held=[];
 for(let now=0;now<=7;now++){
  const going=all.filter(r=>r.sent===now);
  await Promise.all(going.map(async(r,i)=>{const b=ball(r.due);await k.move(b,[X(now),.38+i*.45,DUE],260,c.v0?0:.8);
   if(now>=2&&now<6){b.m.color.set(C.gold);held.push([r,b])}else{b.m.color.set(C.green);await post(r)}}));
  if(now===5){await k.wait(150);await Promise.all(held.map(([r,b])=>{b.m.color.set(C.green);return post(r)}))}
  await k.wait(80);
 }
 const lost=all.filter(r=>r.sent===null);
 lost.forEach(r=>{if(c.v0)k.tint(balls[r.due].m,C.red);k.slab(X(r.due),DUE,.75,.75,C.red,.18)});
 if(lost.length){k.label(lost.length+' never sent',1.6,.1,1.9,'pill bad');if(c.v0)await Promise.all(lost.map(r=>k.shake(balls[r.due])))}
 await k.wait(600);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>!c.v0?'The tester waited for each reply, so it sent almost nothing while the server was stuck. '
    +(!c.v2?'It was also too weak to keep up.':c.v1?'Unsent requests are never timed.':'It also timed only from sending.')
  :c.v1?'Waits were timed honestly, but the weak tester fell behind and never sent some requests. The server got less load than planned.'
  :c.v2?'Requests arrived on schedule, but the clock starts at sending. Any delay before a late send would vanish from the result.'
  :'The weak tester sent some requests late and others never. Timing from the send hid how long the late ones had waited.',
 break:(s,c)=>s.variant===0?(c.v0?(!c.v2?'The tester did not wait for replies. It fell behind because it was weak, which is a different way to get a bad result.'
      :c.v1?'Requests kept arriving on schedule during the stall, so it showed up in full. Nothing was hidden.'
      :'Requests kept arriving during the stall and their waits were recorded. The question asks for a tester that waits for each reply.')
    :!c.v1?'Waiting for replies hid the stall, but the clock also started at sending. The question times from the planned moment.'
    :'The tester did wait for replies, but it was also too weak to keep up. The question keeps a capable tester, so waiting is the only fault.')
  :!c.v0?'The tester waited for each reply and stopped sending during the stall. The question keeps scheduled arrivals.'
  :c.v1?(c.v2?'The tester kept up and waits were counted from the planned moment. No delay happened before sending, and none was hidden.'
    :'The tester fell behind, but timing from the planned moment counted that delay, so it was not hidden.')
  :'Timing started at sending, but this tester kept up and sent everything on time. There was no tester delay to hide.',
};
