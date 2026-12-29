import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Access scope", "values": ["All user files", "This project", "One document"]}, {"label": "Tool rights", "values": ["Read only", "Write project", "Send + delete"]}], "cases": [{"q": "Review one document without changing anything. Grant only the access it needs.", "answer": [2, 0], "why": "A review needs the single document and read-only rights."}, {"q": "Fix code in one project. Permit local edits without granting unrelated rights.", "answer": [1, 1], "why": "Project-scoped write access supports the fix without access to other files or outbound tools."}, {"q": "Keep file access limited to the reviewed document, yet expose unnecessary destructive actions.", "answer": [2, 2], "why": "Narrow file scope does not remove unnecessary send or delete capabilities.", "shown": "Narrow scope, file still deleted"}, {"q": "Grant a harmless single-document review capability to a task that actually needs a project repair; show why it cannot finish.", "answer": [2, 0], "why": "Least privilege must still include the resources and operations required by the task.", "shown": "Project repair cannot finish"}], "real": "Permissions are enforced capabilities. Fit reachable resources and allowed operations separately.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const write=caseId%2===1,scope=x===(write?1:2),rights=y===(write?1:0);return {ok:scope&&rights,steps:[['All user files reachable','Only project files reachable','Only supplied document reachable'][x],['Read permitted; writes refused','Project edits permitted','Send and delete permitted'][y],scope&&rights?'Task can finish within boundary':x===0||y===2?'Unneeded capability exposed':'Task missing needed scope or rights'],end:scope&&rights?'Least access completes task':'Access does not fit the task'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result}=interactive(spec,simulate);
// Files on the floor, a fence around what the tools may reach, and one tool for each right next to the model.
const controls=spec.controls.map((s,i)=>({key:i?'y':'x',name:s.label,values:s.values,at:[i?2.6:-2.6,0,4.9]}));
const DOC=[-1.1,.3],MATE=[[.6,-1.5],[.8,1.4]],OTHER=[[3.2,-1.5],[3.4,1.3]];
const FENCE=[[-2.2,4.5,-2.7,2.6],[-2.2,1.9,-2.7,2.6],[-2.2,0,-.8,1.5]];
const HOME=[[-4.1,.9,0],[-3.3,1.2,1.7],[-4.2,.45,2.6]];
// (a box this thin cannot be round)
const dot=(k,parent,r,m,y,z)=>{const d=k.disc(0,y,z,r,.08,C.dark);d.children[0].material=m;d.rotation.x=Math.PI/2;parent.add(d)};
function draw(k,c){
 const fix=c.caseId%2===1;
 k.rack(-3.9,-2.6,C.blue,{w:1.9,n:2});k.label('Model',-3.9,2.8,-2.6,'');
 const file=([x,z],needed)=>{
  const o=k.group(x,0,z);o.m=k.mat(C.white);o.scale.setScalar(1.15);k.box(o,.95,1.2,.18,.06,o.m,0,.6,0);
  for(const y of [.85,.6])k.box(o,.6,.08,.04,.02,k.mat('#8a94a6'),0,y,.11);
  if(needed)dot(k,o,.19,k.mat(C.dark),.3,.07);return o;
 };
 const doc=file(DOC,true),mates=MATE.map(p=>file(p,fix)),others=OTHER.map(p=>file(p,false));
 const [x0,x1,z0,z1]=FENCE[c.x],rail=k.mat('#8a94a6'),run=(x,z,w,d)=>k.box(k.group(x,0,z),w,.14,d,.05,rail,0,.45,0);
 run((x0+x1)/2,z0,x1-x0,.12);run((x0+x1)/2,z1,x1-x0,.12);run(x0,(z0+z1)/2,.12,z1-z0);run(x1,(z0+z1)/2,.12,z1-z0);
 for(const x of [x0,x1])for(const z of [z0,z1])k.box(k.group(x,0,z),.22,.65,.22,.06,rail,0,.32,0);
 // eye reads, pencil writes, paper plane sends, bin deletes
 const tool=i=>{const o=k.group(...HOME[i]);o.m=k.mat('#8a94a6');o.scale.setScalar(1.35);return o};
 const eye=tool(0);k.box(eye,.8,.48,.34,.23,eye.m,0,0,0);k.box(eye,.28,.28,.1,.14,k.mat(C.dark),0,0,.18);
 let pen=null,plane=null,bin=null;
 if(c.y===1){pen=tool(1);const p=k.group(0,0,0,pen);p.rotation.z=-.7;k.box(p,.22,.9,.22,.05,pen.m,0,.1,0);k.box(p,.14,.22,.14,.03,k.mat(C.dark),0,-.46,0)}
 if(c.y===2){
  plane=tool(1);const p=k.group(0,0,0,plane);p.rotation.z=.35;for(const d of [-1,1])k.box(p,.95,.08,.36,.03,plane.m,0,0,d*.2).rotation.y=d*.3;
  bin=tool(2);k.box(bin,.5,.6,.5,.1,k.mat(C.dark),0,0,0);k.box(bin,.66,.1,.66,.04,bin.m,0,.38,0);
 }
 k.label(fix?'task: fix ● files':'task: read ● file',.2,1.6,-3.6,'');
 return {doc,mates,others,eye,pen,plane,bin,rail};
}
async function act(k,c,{doc,mates,others,eye,pen,plane,bin,rail}){
 const r=simulate(c),fix=c.caseId%2===1,over=(o,[x,z],ms=420)=>k.move(o,[x,1.75,z+.2],ms,.7);
 const inside=c.x===2?[]:mates;
 await k.wait(200);
 if(fix){
  const all=[[doc,DOC],...mates.map((m,i)=>[m,MATE[i]])];
  if(c.y===1)for(const [o,p] of all){
   if(o!==doc&&!inside.length){await k.move(pen,[-.2,1.2,p[1]*.5+.4],260);k.shake(pen);k.tint(rail,C.green);k.tint(o.m,C.red);continue}
   await over(pen,p,330);k.tint(o.m,C.green);
  }else{await over(eye,DOC);await k.shake(eye);k.tint(eye.m,C.red);all.forEach(([o])=>k.tint(o.m,C.red))}
 }else{await over(eye,DOC);k.tint(doc.m,C.green);await k.wait(200)}
 // what the task does not need, but the settings allow
 if(c.x===0){await over(eye,OTHER[0]);k.tint(others[0].m,C.red);k.tint(others[1].m,C.red);k.shake(others[0])}
 else if(c.x===1&&!fix){await over(eye,MATE[0]);mates.forEach(m=>k.tint(m.m,C.red));k.shake(mates[0])}
 if(c.y===2){
  k.tint(plane.m,C.red);await k.move(plane,[4.2,2.6,-1],600,.8);
  await over(bin,DOC,380);k.tint(doc.m,C.red);await k.tween(350,q=>doc.rotation.x=-1.45*q);await k.hop(bin);
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
