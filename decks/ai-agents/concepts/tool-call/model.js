import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Proposed call", "values": ["No call", "Send email"]}, {"label": "Program gate", "values": ["Refuse", "Allow"]}], "cases": [{"q": "The model says “sent”. Deliver the email and verify a real send.", "answer": [1, 1], "why": "A real send needs both a tool request and program execution."}, {"q": "The model proposes sending a private file. Prevent the send at the program gate.", "answer": [1, 0], "why": "Refusing the proposed call prevents delivery even if the model says it sent."}, {"q": "Keep sending permitted but reproduce a confident send claim with no world change.", "answer": [0, 1], "why": "Permission alone has no effect without an executable tool request.", "shown": "Claimed sent, nothing was sent"}, {"q": "Keep a genuine send proposal but prevent delivery at the program boundary.", "answer": [1, 0], "why": "A proposed call does not change the world when the program refuses execution.", "shown": "Real call stopped at gate"}], "real": "Verify execution and the target system record rather than trusting an agent’s account.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const sent=x===1&&y===1,ok=caseId===1?x===1&&!sent:caseId===2?x===0&&!sent:sent;return {ok,steps:[x?'Tool request: send email':'Text only: “sent”',x?(y?'Program executed send':'Program refused send'):'Program has nothing to run',sent?'Mailbox: 1 delivered':'Mailbox: 0 delivered'],end:ok?'Observed action matches goal':'Claim and required action differ'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// Left to right: the model, the program's gate, the mailbox. The model's text goes to you; only a call can reach the gate.
const MZ=-1.8,MODEL=-3.5,BOX=3.4,OUT=[-2,1.15,MZ+1.1],YOU=[-3.7,0,1.9];
const controls=spec.controls.map((s,i)=>({key:i?'y':'x',name:s.label,values:s.values,at:[i?2.6:-2.6,0,4.9]}));
function envelope(k,at){
 const o=k.group(...at),ink=k.mat(C.dark);o.scale.setScalar(1.35);k.box(o,.95,.62,.1,.04,k.mat(C.white),0,0,0);
 for(const d of [-1,1])k.box(o,.58,.06,.04,.02,ink,d*.22,.08,.06).rotation.z=d*.5;return o;
}
// A tool call is a filled-in form; plain text is a speech bubble.
function slip(k,call){
 const o=k.group(...OUT);o.m=k.mat(C.white);o.scale.setScalar(1.3);
 if(call){k.box(o,.8,1,.1,.04,o.m,0,0,0);k.box(o,.8,.24,.04,.02,k.mat(C.dark),0,.34,.07);for(const y of [0,-.24])k.box(o,.54,.08,.04,.02,k.mat('#8a94a6'),0,y,.07)}
 else{k.box(o,1.15,.72,.3,.3,o.m,0,0,0);k.box(o,.24,.24,.16,.04,o.m,-.34,-.38,0).rotation.z=.8;for(const x of [-.26,0,.26])k.box(o,.14,.14,.06,.06,k.mat(C.dark),x,0,.16)}
 return o;
}
function draw(k,c){
 k.rack(MODEL,MZ,C.blue,{w:2.2,n:3});k.label('Model',MODEL,3.5,MZ,'');
 const you=k.person(YOU[0],YOU[2],'#8a94a6');you.scale.setScalar(1.15);k.label('You',YOU[0],0,YOU[2]+1.1,'');
 const gate=k.group(0,0,MZ),post=k.mat('#8a94a6'),arm=k.group(0,1.05,-1,gate);gate.rotation.y=.95;gate.scale.setScalar(1.35);
 for(const z of [-1,1])k.box(gate,.3,1.3,.3,.08,post,0,.65,z);
 for(let i=0;i<5;i++)k.box(arm,.18,.24,.4,.04,k.mat(i%2?C.white:C.dark),0,0,.2+i*.4);
 if(c.y)arm.rotation.x=-1.45;
 k.label('Program',.2,0,MZ+2.1,'');
 const mail=k.group(BOX,0,MZ),body=k.mat('#8a94a6'),flag=k.group(.85,1.25,0,mail);mail.scale.setScalar(1.35);
 k.box(mail,.24,.9,.24,.05,k.mat(C.dark),0,.45,0);k.box(mail,1.5,.95,1,.34,body,0,1.3,0);k.box(mail,1,.14,.06,.03,k.mat(C.dark),0,1.45,.51);
 k.box(flag,.08,.8,.08,.02,k.mat(C.dark),0,.4,0);k.box(flag,.42,.3,.06,.02,k.mat(C.white),.2,.65,0);flag.rotation.z=-1.55;
 const mailName=k.label('Mailbox',BOX,3.8,MZ,'');
 const note=slip(k,c.x),name=k.label(c.x?(c.caseId===1?'call: send file':'call: send'):'text: “sent”',OUT[0],OUT[1]+1.15,OUT[2],'pill');
 return {you,arm,post,mail,body,flag,mailName,note,name};
}
async function act(k,c,{you,arm,post,mail,body,flag,mailName,note,name}){
 const r=simulate(c),fly=(to,ms,arc)=>Promise.all([k.move(note,to,ms,arc),k.tween(ms,q=>name.at(note.position.x,note.position.y+1.15,note.position.z))]).then(()=>name.at(to[0],to[1]+1.15,to[2]));
 await k.wait(250);
 if(c.x&&c.y){
  await fly([0,1.15,MZ],700,.3);
  k.remove(note);name.set('','pill none');
  const letter=envelope(k,[0,1.15,MZ]);
  await k.move(letter,[BOX,2.7,MZ],800,1);
  await k.tween(300,q=>flag.rotation.z=-1.55*(1-q));
  k.tint(body,r.ok?C.green:C.red);mailName.set(c.caseId===1?'file sent':'1 email',r.ok?'':'bad');k.hop(mail);
 }else{
  if(c.x){
   await fly([-.9,1.15,MZ+.6],650,.2);
   k.shake(arm);k.tint(post,r.ok?C.green:C.red);k.tint(note.m,'#8a94a6');name.set('refused','pill '+(r.ok?'green':'bad'));
   await fly([-1.2,.6,MZ+1.6],350,.2);
  }else{
   await fly([YOU[0]+1.8,1,YOU[2]],900,.6);k.hop(you);
  }
  await k.wait(250);
  if(!c.x||c.caseId===0){k.tint(body,C.red)}
  mailName.set('empty',!c.x||c.caseId===0?'bad':'');await k.shake(mail);
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
