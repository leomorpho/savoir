import {figures,outcome,simulate,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const delivered=c=>outcome(c).steps[2]==='Mailbox: 1 delivered';
export const claims=[
 ['permission without a request delivers no mail',!delivered(figures.flow)],
 ['an executed real request delivers mail',delivered({...figures.flow,x:1})],
 ['the program can stop a real request to send a private file',delivered(figures.gate)&&!delivered({...figures.gate,y:0})],
 ['a claim with no call and a refused call are two distinct ways to leave the mailbox empty',
  simulate({caseId:2,x:0,y:1}).ok&&!simulate({caseId:2,x:1,y:0}).ok
  &&simulate({caseId:3,x:1,y:0}).ok&&!simulate({caseId:3,x:0,y:1}).ok],
];
