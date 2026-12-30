import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Validation", "values": ["Format only", "Ownership + amount", "Preserve lookup error"]}, {"label": "Publish rule", "values": ["Always publish", "Only after checks"]}], "cases": [{"q": "A completed refund has valid fields but belongs to another customer. Reject it before publication.", "answer": [1, 1], "why": "Semantic checks must verify ownership and amount; valid structure alone is insufficient."}, {"q": "The order lookup failed. Keep the failure visible, and let nothing from this run be published to the customer.", "answer": [2, 1], "why": "Keep lookup errors distinct from empty successful results and prevent publication on failure."}, {"q": "Make a wrong refund pass a publication gate because the check covers structure rather than truth.", "answer": [0, 1], "why": "A format gate accepts the wrong owner or amount because it never checks those facts.", "shown": "Wrong refund passed the gate"}, {"q": "Reproduce a failed lookup reaching the user as a successful result in the most careless run: nothing is compared with the records, and publishing waits for nothing.", "answer": [0, 0], "why": "Unconditional publication and lost errors can turn a failed lookup into a false successful report.", "shown": "Failed lookup reached the customer"}], "real": "Measure semantic failures and preserve errors instead of counting only crashes or formatting problems.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const failed=caseId%2===1,detect=failed?x===2:x===1,published=y===0||!detect;return {ok:detect&&!published,steps:[failed?'Lookup failed; run still completed':'Run completed; JSON types valid',x===0?'Shape passes':x===1?(failed?'No source record to validate':'Ownership or amount check fails'):(failed?'Lookup error preserved':'Error handling does not validate refund'),published?(failed&&x===2?'Failed result published':'Wrong result published'):'Publication blocked; failure visible'],end:detect&&!published?'Wrong result caught':'Completed run still produced wrong result'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// The run ends green. Its result then meets a check, a gate and the customer; the real order (or the failed lookup) stands behind.
const MX=-3.7,MZ=-2,OUT=[-2.9,1,1.3],REAL=[-1.3,1.05,-3.4],GX=1.1,GZ=.9;
// (a box this thin cannot be round)
const dot=(k,parent,r,m,y,z)=>{const d=k.disc(0,y,z,r,.08,C.dark);d.children[0].material=m;d.rotation.x=Math.PI/2;parent.add(d)};
function card(k,at,square,bars){
 const o=k.group(...at);o.body=k.mat(C.white);o.mark=k.mat(C.dark);o.sum=k.mat(C.dark);o.scale.setScalar(1.25);k.box(o,1.05,1.35,.14,.06,o.body,0,0,0);
 if(bars&&square)k.box(o,.42,.42,.08,.03,o.mark,0,.33,.09);else if(bars)dot(k,o,.26,o.mark,.33,.05);
 for(let i=0;i<bars;i++)k.box(o,.72,.15,.08,.03,o.sum,0,-.45+i*.24,.09);
 return o;
}
function draw(k,c){
 const failed=c.caseId%2===1;
 k.rack(MX,MZ,C.blue,{w:1.9,n:3});const lamp=k.ball(MX,2.85,MZ,C.mute,.3);k.label('Model',MX,3.75,MZ,'');
 let real=null;
 if(failed){real=k.group(REAL[0],0,REAL[2]);real.m=k.mat(C.red);for(let i=0;i<3;i++){const d=k.disc(0,i*.45,0,.85,.36,C.red);d.children[0].material=real.m;real.add(d)}}
 else real=card(k,REAL,true,1);
 k.label(failed?'lookup failed':'real order',REAL[0],2.5,REAL[2],'');
 const made=card(k,OUT,false,failed?0:2);
 // an error that was kept travels with the result; a swallowed one leaves a blank "no orders" card
 let cross=null;if(failed&&c.x===2){cross=k.group(0,0,.1,made);const m=k.mat(C.red);for(const d of [-1,1])k.box(cross,.8,.16,.08,.03,m,0,0,0).rotation.z=d*.75}
 const name=k.label(failed&&c.x!==2?'“no orders”':'result',OUT[0]-.3,0,OUT[2]+1.3,'');
 const gate=k.group(GX,0,GZ),post=k.mat(C.mute),arm=k.group(0,1.2,-1.1,gate);gate.rotation.y=.95;
 for(const z of [-1.1,1.1])k.box(gate,.32,1.5,.32,.08,post,0,.75,z);
 for(let i=0;i<5;i++)k.box(arm,.18,.22,.44,.04,k.mat(i%2?C.white:C.dark),0,0,.22+i*.44);
 if(!c.y)arm.rotation.x=-1.4;
 k.person(3.9,-.1,C.mute);k.label('customer',3.9,2.5,-.1,'');
 return {lamp,real,made,name,arm,post};
}
async function act(k,c,{lamp,real,made,name,arm,post}){
 const r=simulate(c),failed=c.caseId%2===1,detect=failed?c.x===2:c.x===1,published=c.y===0||!detect;
 const carry=(to,ms,arc=0)=>Promise.all([k.move(made,to,ms,arc),k.tween(ms,q=>name.at(made.position.x,0,made.position.z+1.3))]);
 await k.wait(200);k.tint(lamp.m,C.green);await k.hop(lamp);await k.wait(250);
 name.set('');
 await carry([GX-1.3,1.05,GZ+.4],550,.4);
 if(c.x===1&&!failed){          // held next to the original: owner and amount differ
  await carry([REAL[0]-1.5,1.05,REAL[2]+.3],450,.8);
  for(const o of [made,real]){k.tint(o.mark,C.red);k.tint(o.sum,C.red)}await k.shake(made);
  await carry([GX-1.3,1.05,GZ+.4],350,.5);
 }else{
  const frame=k.group(made.position.x,made.position.y,made.position.z+.2),m=k.mat(detect?C.red:C.green);
  for(const d of [-1,1]){k.box(frame,1.55,.12,.1,.03,m,0,d*.95,0);k.box(frame,.12,2,.1,.03,m,d*.73,0,0)}
  await k.hop(frame);await k.wait(150);k.remove(frame);
 }
 if(detect)k.tint(made.body,C.blush);
 if(published){
  if(c.y===1)await k.tween(300,q=>arm.rotation.x=-1.4*q);
  await carry([3.1,1.05,1.2],650,.3);k.tint(made.body,C.red);k.tint(made.mark,C.dark);k.tint(made.sum,C.dark);
  k.label('wrong, sent',3.5,0,2.6,'bad');await k.shake(made);
 }else{
  await k.shake(arm);k.tint(post,r.ok?C.green:C.red);k.label('held back',GX-1.4,2.9,GZ+.4,'pill '+(r.ok?'green':'bad'));
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId%2===0
  ?(c.x===1?'The check saw that the refund was for another customer, but publishing did not wait for it. The wrong refund went out.'
   :c.x===0?(c.y?'Publishing waited for the check, but the check only looked at the format. The well formed refund for the wrong customer passed.'
     :'Only the format was checked, and publishing did not wait anyway. The refund for the wrong customer went out.')
   :'Keeping lookup errors does not help here: the lookup worked. Nobody compared the refund with its owner, so it went out.')
  :(c.x===2?'The lookup error was kept, but publishing did not wait for any check. The customer still got the failed result.'
   :c.x===0?'The format check passed an empty order list because its shape was fine. The customer was told there are no orders.'
   :'With the lookup failed, there was no record to compare owner and amount with. "No orders" still went to the customer.'),
 adapt:(s,c)=>s.caseId===2
  ?(c.x===0?'The wrong refund went out, but there was no gate to pass. This case asks for a gate that waits for a check and is still fooled.'
   :c.x===1?(c.y?'This check compared owner and amount, so it saw the wrong refund and the gate held it back.'
     :'The refund went out only because publishing ignored the check, which had seen it was wrong. No gate was fooled.')
   :'Keeping lookup errors does nothing for a refund with a wrong owner. It is not a check of the format that gets fooled.')
  :c.x===2?(c.y?'The lookup error was kept and the gate held the result back. Nothing false reached the customer.'
    :'The result went out, but it still carried the lookup error. The customer did not get a failure dressed as success.')
  :c.x===1?'The failed lookup still went out, but this run tries to compare it with the records. This case asks for a run that compares nothing.'
  :'The failed lookup did go out, but past a gate that waited for the format check. This case asks for publishing that waits for nothing.',
};
