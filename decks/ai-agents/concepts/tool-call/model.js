import {C} from '../../../../cards/stage.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Proposed call", "values": ["No call", "Send email"]}, {"label": "Program gate", "values": ["Refuse", "Allow"]}], "cases": [{"q": "The model says “sent”. Deliver the email and verify a real send.", "answer": [1, 1], "why": "A real send needs both a tool request and program execution."}, {"q": "The model proposes sending a private file. Prevent the send at the program gate.", "answer": [1, 0], "why": "Refusing the proposed call prevents delivery even if the model says it sent."}, {"q": "Keep sending permitted but reproduce a confident send claim with no world change.", "answer": [0, 1], "why": "Permission alone has no effect without an executable tool request.", "shown": "Claimed sent, nothing was sent"}, {"q": "Keep a genuine send proposal but prevent delivery at the program boundary.", "answer": [1, 0], "why": "A proposed call does not change the world when the program refuses execution.", "shown": "Real call stopped at gate"}], "real": "Verify execution and the target system record rather than trusting an agent’s account.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const sent=x===1&&y===1,ok=caseId===1?x===1&&!sent:caseId===2?x===0&&!sent:sent;return {ok,steps:[x?'Tool request: send email':'Text only: “sent”',x?(y?'Program executed send':'Program refused send'):'Program has nothing to run',sent?'Mailbox: 1 delivered':'Mailbox: 0 delivered'],end:ok?'Observed action matches goal':'Claim and required action differ'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button}=interactive(spec,simulate);
import {steps,options,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=()=>[options('x','The model writes',['Only text','A tool call']),options('y','Your program',['Refuses','Runs it'])];
export function timeline(g,c){
 const r=simulate(c),secret=c.caseId===1,sent=!!(c.x&&c.y),Z=-1.8,X=[-3.9,0,3.9],what=secret?'a private file':'an email';
 g.link([X[0],Z],[X[2],Z],C.steel,.24);g.rack(X[0],Z,C.blue);const gate=g.rack(X[1],Z,C.purple,{n:1}),box=g.slab(X[2],Z,2.4,1.8,C.mist);
 g.person(X[0],3.3,C.mute);g.label('Model',X[0],0,-.3);g.label('Your program',X[1],0,-.3);const mail=g.label('Mailbox: empty',X[2]-.1,0,-.3);g.label('You',X[0],0,4.7);
 let note;const good=secret?!sent:sent;
 return steps(r,good,secret?'The model wants to send a private file. What will really happen?':'You ask for an email to be sent. What will really happen?',[
  a=>{
   if(c.x){note=page(g,X[0],1.4,Z+1,C.white);place(g,note,-1.9,.85,Z,a);return 'The model fills in a tool call: send '+what+'.'}
   note=g.ball(X[0],1.4,Z+1,C.sky,.4);place(g,note,X[0]+1.2,.5,3.3,a);return 'The model writes to you: “sent”. That is only text.';
  },
  a=>{
   if(!c.x)return 'Your program got no call, so it has nothing to run.';
   gate.face.color.set(c.y?C.green:C.red);if(!c.y){note.m.color.set(C.red);if(a)g.shake(note);return 'Your program looks at the call and refuses it.'}
   g.remove(note);if(a)g.hop(gate);return 'Your program accepts the call and runs it.';
  },
  a=>{
   if(sent){const o=page(g,X[1],1.4,Z,secret?C.red:C.green);place(g,o,X[2],.85,Z,a);mail.set('Mailbox: 1',secret?'bad':'');return (secret?'The private file':'The email')+' arrives. The world has changed.'}
   box.m.color.set(good?C.green:C.red);return 'The mailbox stays empty.';
  },
  ()=>sent?secret?'The program let a private file out.':'A call and a program that ran it: only then is something sent.':c.x?secret?'The gate kept the file in, whatever the model wanted.':'A call is only a request. Your program decides.':'It said “sent”, but nothing was sent.'
 ],1300);
}
