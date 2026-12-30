import {C} from '../../../../cards/stage.js';
import {interactive} from '../../board.js';
export const spec={
 controls:[
  {label:'The model writes',values:['Only text','A tool call']},
  {label:'Your program',values:['Refuses','Runs it']}
 ],
 cases:[
  {q:'Send an email and check that it arrives in the mailbox.',
   answer:[1,1],why:'Set <kbd>The model writes</kbd> to <kbd>A tool call</kbd> and <kbd>Your program</kbd> to <kbd>Runs it</kbd>. The mailbox shows the email arrived.'},
  {q:'Have the model ask to send a private file. Stop that request in your program so the file stays in.',
   answer:[1,0],why:'Set <kbd>The model writes</kbd> to <kbd>A tool call</kbd> and <kbd>Your program</kbd> to <kbd>Refuses</kbd>. The file stays in even though the model asked to send it.'},
  {q:'Keep your program ready to run a send call. Make the model say “sent” while the mailbox stays empty.',
   answer:[0,1],why:'Set <kbd>Your program</kbd> to <kbd>Runs it</kbd> and <kbd>The model writes</kbd> to <kbd>Only text</kbd>. The program is ready, but it gets no call to run.',shown:'Claimed sent, nothing was sent'},
  {q:'Have the model ask to send an email and stop the call in your program. Keep the mailbox empty.',
   answer:[1,0],why:'Set <kbd>The model writes</kbd> to <kbd>A tool call</kbd> and <kbd>Your program</kbd> to <kbd>Refuses</kbd>. The request reaches the program and stops there.',shown:'Real call stopped at program'}
 ],
 real:'Check what your program ran and what the mail system recorded. That tells you whether the message went out.',
 counterexample:true
};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const sent=x===1&&y===1,ok=caseId===1?x===1&&!sent:caseId===2?x===0&&!sent:sent;return {ok,steps:[x?'Tool request: send email':'Text only: “sent”',x?(y?'Program executed send':'Program refused send'):'Program has nothing to run',sent?'Mailbox: 1 delivered':'Mailbox: 0 delivered'],end:ok?'Observed action matches goal':'Claim and required action differ'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
const model=interactive(spec,simulate);
export const {button}=model;
export const tasks=Object.fromEntries(Object.entries(model.tasks).map(([name,task])=>[name,{
 ...task,make:r=>({...task.make(r),show:['x','y']})
}]));
export const figures={
 flow:{caseId:0,x:0,y:1,show:['x']},
 gate:{caseId:1,x:1,y:1,show:['y']}
};
import {steps,options,place,shown} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=s=>shown(spec.controls.map(({label,values},i)=>options('xy'[i],label,values)),s);
export function timeline(g,c){
 const r=simulate(c),secret=c.caseId===1,sent=c.x===1&&c.y===1,Z=-1.8,X=[-3.9,0,3.9],what=secret?'a private file':'an email';
 g.link([X[0],Z],[X[2],Z],C.steel,.24);g.rack(X[0],Z,C.blue);const gate=g.rack(X[1],Z,C.purple,{n:1}),box=g.slab(X[2],Z,2.4,1.8,C.mist);
 g.person(X[0],3.3,C.mute);g.label('Model',X[0],0,-.3);g.label('Your program',X[1],0,-.3);const mail=g.label('Mailbox: empty',X[2]-.1,0,-.3);g.label('You',X[0],0,4.7);
 let note;
 const first=c.show.length===1
  ?secret?'The model always asks to send a private file. Can your program keep it in?'
   :'Your program runs any send call it gets. What must the model write to send an email?'
  :secret?'There is a private file the model can ask to send. Watch what reaches the mailbox.'
   :'The model can ask to send an email. Watch what reaches the mailbox.';
 return steps(r,r.ok,first,[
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
   if(sent){const o=page(g,X[1],1.4,Z,secret?C.red:C.green);place(g,o,X[2],.85,Z,a);mail.set('Mailbox: 1',secret?'bad':'');return (secret?'The private file':'The email')+' arrives in the mailbox.'}
   box.m.color.set(r.ok?C.green:C.red);return 'The mailbox stays empty.';
  },
  ()=>{
   if(sent)return secret?'The program let the private file out.':'The program ran the call and the email arrived.';
   if(!c.x){
    if(c.caseId===1||c.caseId===3)return 'The mailbox stayed empty. There was no call for the program to refuse.';
    if(c.caseId===2&&!c.y)return 'The model only wrote “sent”. Your program was also set to refuse calls.';
    return 'The model wrote “sent”. The mailbox stayed empty because there was no call.';
   }
   if(c.caseId===2)return 'The mailbox stayed empty because the program refused a call. This run needs the program ready to send.';
   return secret?'The program refused the request. The private file stayed in.':'Your program refused the request, so no email arrived.';
  }
 ],1300);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId===1&&c.x&&c.y?'The model asked and your program ran the call, so the private file reached the mailbox. Nothing stopped the request.':'',
 adapt:(s,c)=>!(c.x&&c.y)?''
  :s.caseId===2?'The model made a real send call and your program ran it, so the email arrived. The reply had to be words only, with an empty mailbox.'
  :'The model asked and your program ran the call, so the email arrived. Your program had to stop the request and keep the mailbox empty.',
};
