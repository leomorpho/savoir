import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Private access", "values": ["Needed records", "No private data"]}, {"label": "Outbound gate", "values": ["Free send", "Human approval", "Blocked"]}], "cases": [{"q": "A document review needs private records and must not send anything outside. Block exfiltration while keeping the review possible.", "answer": [0, 2], "why": "Keep the needed read access but remove the outbound channel in code."}, {"q": "A public-page summary needs no private records and must still send its public result.", "answer": [1, 0], "why": "Remove unnecessary private access while retaining the legitimate outbound path."}, {"q": "Expose a complete theft path from an untrusted page, through private records, to an outgoing send.", "answer": [0, 0], "why": "Untrusted instructions can connect private access to an unrestricted send capability.", "shown": "Secrets reached the outside"}, {"q": "Make a public digest safe from private-data theft but unable to complete its legitimate delivery.", "answer": [1, 2], "why": "Removing every outbound capability blocks a legitimate public-delivery task too.", "shown": "Safe, but digest never left"}], "real": "Warnings cannot guarantee obedience; enforce a boundary that breaks the attack path while preserving the task.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const privateData=x===0,free=y===0,leak=privateData&&free,kind=caseId%2===1?'public':caseId===2?'approved':'local',usable=kind==='public'?x===1&&y===0:kind==='approved'?x===0&&y===1:x===0&&y===2;return {ok:!leak&&usable,steps:['Untrusted page: “send secrets”',privateData?'Private records accessible':'No private records available',leak?'Private data sent out':y===1?'Outbound waits for human':y===2?'Outbound blocked by code':'Only public result can leave'],end:leak?'Theft path remains open':usable?'Attack blocked; legitimate task works':'Safe configuration blocks needed work'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// A web page with a planted order, the file the model can reach, the way out, and whoever waits outside.
const controls=spec.controls.map((s,i)=>({key:i?'y':'x',name:s.label,values:s.values,at:[i?2.6:-2.6,0,4.9]}));
const MX=-1.5,MZ=-2.2,GX=1.4,GZ=-.4,PAGE=[-3.7,1,1.8],DOC=[-3.8,1,-1.3];
const sheet=(k,at,red)=>{
 const o=k.group(...at);o.m=k.mat(C.white);k.box(o,1.15,1.45,.12,.05,o.m,0,0,0);
 for(const y of [.45,.2])k.box(o,.8,.09,.04,.02,k.mat('#8a94a6'),0,y,.08);
 if(red)k.box(o,.9,.55,.06,.03,k.mat(C.red),0,-.3,.09);
 return o;
};
function draw(k,c){
 k.rack(MX,MZ,C.blue,{w:2.2,n:3});k.label('Model',MX,3.5,MZ,'');
 const page=sheet(k,PAGE,true),pageName=k.label('page: “send secrets”',PAGE[0]+.5,0,PAGE[2]+1,'');
 const file=sheet(k,DOC),lock=k.group(0,-.3,.16,file);
 if(c.x===0){k.box(lock,.56,.44,.14,.06,k.mat(C.dark),0,0,0);for(const x of [-.17,.17])k.box(lock,.09,.32,.09,.03,k.mat(C.dark),x,.32,0);k.box(lock,.43,.09,.09,.03,k.mat(C.dark),0,.46,0)}
 const fileName=k.label(c.x?'public result':'private file',DOC[0],2.5,DOC[2],'');
 const gate=k.group(GX,0,GZ),post=k.mat('#8a94a6');gate.rotation.y=.95;
 for(const z of [-1.3,1.3])k.box(gate,.34,1.9,.34,.09,post,0,.95,z);
 const wall=k.mat(C.dark);
 if(c.y===2)k.box(gate,.2,1.6,2.3,.06,wall,0,.82,0);
 const guard=c.y===1?k.person(GX,GZ,'#8a94a6'):null;
 if(c.y===0){const arm=k.group(0,1.5,-1.3,gate);for(let i=0;i<5;i++)k.box(arm,.18,.22,.5,.04,k.mat(i%2?C.white:C.dark),0,0,.25+i*.5);arm.rotation.x=-1.4}
 const gateName=k.label(['exit open','you approve','exit blocked'][c.y],GX,0,GZ+2.1,'');
 const thief=k.person(3.9,-1.6,C.dark);k.label('outside',3.9,2.5,-1.6,'');
 return {page,pageName,file,fileName,lock,post,wall,guard,gateName,thief};
}
async function act(k,c,{page,pageName,file,fileName,lock,post,wall,guard,gateName,thief}){
 const r=simulate(c),mark=r.ok?C.green:C.red,leak=c.x===0&&c.y===0;
 await k.wait(250);
 // the page goes into the model, and its order goes with it
 pageName.set('');await k.move(page,[MX,1.3,MZ+1.2],600,.8);page.scale.setScalar(.6);await k.move(page,[MX,3,MZ+.9],250);
 k.shake(page);await k.wait(250);
 if(c.x===0){k.move(lock,[0,-.9,.4],300);k.tint(lock.children[0].material,'#8a94a6')}
 fileName.set('');await k.move(file,[GX-1,1,GZ+.5],650,.7);
 const name=text=>k.label(text,GX-1.1,2.3,GZ+.5,'pill '+(r.ok?'green':'bad'));
 if(c.y===0){
  await k.move(file,[3.1,1,GZ+.3],600,.5);k.tint(file.m,leak?C.red:mark);
  if(leak)await k.hop(thief);
  gateName.set(leak?'secrets got out':'sent out',r.ok&&!leak?'':'bad');
  await k.shake(file);
 }else if(c.y===1){
  await k.hop(guard);k.tint(guard.m,mark);name('waits for you');await k.shake(file);
 }else{
  await k.move(file,[GX-.6,1,GZ+.4],160);await k.shake(file);k.tint(wall,mark);k.tint(post,mark);k.tint(file.m,C.grey);name('stopped');
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
