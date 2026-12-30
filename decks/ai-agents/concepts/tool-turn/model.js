import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Failed request", "values": ["Drop result", "Error, correct ID", "Error, wrong ID"]}, {"label": "Other request", "values": ["Still running", "Success result", "Timeout result"]}], "cases": [{"q": "Requests A and B were issued. A failed and B completed. Return a complete, correctly linked turn.", "answer": [1, 1], "why": "Return the explicit failure for A and the success for B, each under its own ID."}, {"q": "Requests A and B were issued. A failed and B timed out. Return truthful results for both.", "answer": [1, 2], "why": "A timeout is a result too; neither request should remain open."}, {"q": "Supply two payloads but leave request A unmatched because its failure is attached to the wrong ID.", "answer": [2, 1], "why": "Two payloads are not enough when the request IDs do not match.", "shown": "Turn stuck: A has no result"}, {"q": "Return A’s error correctly, yet leave timed-out B unanswered and the turn open.", "answer": [1, 0], "why": "A failed or timed-out request still needs its own explicit result.", "shown": "Turn stuck: B has no result"}], "real": "Return one truthful, correctly identified result for every tool request before the next model call.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const timeout=caseId%2===1,linked=x===1,truth=y===(timeout?2:1);return {ok:linked&&truth,steps:[x===0?'A: missing result':x===2?'A: error linked to wrong ID':'A: explicit error, correct ID',y===0?'B: still open':y===1?'B: reported success':'B: reported timeout',!linked||y===0?'Next call: open request':truth?'Next call: complete evidence':'Next call: false tool result'],end:linked&&truth?'Both requests honestly closed':'Turn is incomplete or misleading'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&(c.y===a[1]||c.caseId===2&&c.y===2);r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// Two requests went to two tools (square and round). The next turn has a socket of each shape for their results.
const TOOL=[[1.2,-2.6],[3.6,-.6]],SOCKET=[-1.9,.5],SZ=1.3,WAIT=[[1.2,-1.3],[3.6,.7]];
// shape 0 square, 1 round, 2 diamond (an ID nobody asked for)
function plug(k,at,shape,c){
 const o=k.group(...at);o.m=k.mat(c);
 if(shape===1){const d=k.disc(0,0,0,.45,.5,C.white);d.children[0].material=o.m;o.add(d)}
 else k.box(o,shape?.62:.8,.5,shape?.62:.8,.06,o.m,0,.25,0).rotation.y=shape?Math.PI/4:0;
 return o;
}
function draw(k,c){
 const timeout=c.caseId%2===1;
 k.rack(-3.7,-2,C.blue,{w:1.9,n:2});k.label('Model',-3.7,2.8,-2,'');
 const tools=TOOL.map(([x,z],i)=>{const o=k.group(x,0,z);o.m=k.mat(i&&!timeout?C.green:i?C.gold:C.red);
  k.box(o,1.5,1,1,.16,k.mat(C.white),0,.55,0);k.box(o,1.54,.24,1.04,.08,o.m,0,.85,0);
  if(i){const d=k.disc(0,.45,.52,.24,.08,C.dark);d.rotation.x=Math.PI/2;o.add(d)}else k.box(o,.46,.46,.08,.03,k.mat(C.dark),0,.45,.52);return o});
 k.label('failed',TOOL[0][0],2,TOOL[0][1],'');k.label(timeout?'too slow':c.y?'worked':'not sent back',TOOL[1][0]+.45,2,TOOL[1][1],'');
 k.slab(-.7,SZ,4.6,1.7,C.pale,.2);k.label('next turn',-.7,0,SZ+1.55,'');
 const rim=SOCKET.map((x,i)=>{const m=k.mat(C.dark),o=k.group(x,.2,SZ);
  if(i)for(let n=0;n<14;n++){const a=n*Math.PI/7;k.box(o,.27,.14,.14,.04,m,Math.cos(a)*.62,.07,Math.sin(a)*.62).rotation.y=-a+Math.PI/2}
  else for(const d of [-1,1]){k.box(o,1.3,.14,.16,.04,m,0,.07,d*.57);k.box(o,.16,.14,1.3,.04,m,d*.57,.07,0)}
  return m});
 return {tools,rim};
}
async function act(k,c,{tools,rim}){
 const r=simulate(c),timeout=c.caseId%2===1,home=x=>[x,.22,SZ];
 const leave=i=>[TOOL[i][0],.3,TOOL[i][1]+1.1];
 await k.wait(200);
 // result of request A
 const a=plug(k,leave(0),c.x===2?2:0,C.red);
 if(c.x===0){await k.move(a,[-.2,.02,-.8],500,1);a.m.color.set(C.grey);await k.move(a,[-.2,-1,-.8],300)}
 else if(c.x===1)await k.move(a,home(SOCKET[0]),650,1.4);
 else{await k.move(a,[SOCKET[0],1.2,SZ],600,1);await k.shake(a);await k.move(a,[SOCKET[0]-1.9,0,SZ+.2],350,.8)}
 // result of request B
 let b=null;const told=c.y===(timeout?2:1);
 if(c.y){b=plug(k,leave(1),1,c.y===1?C.green:C.gold);await k.move(b,home(SOCKET[1]),650,1.4)}
 else{b=plug(k,leave(1),1,C.white);await k.move(b,[WAIT[1][0],.3,WAIT[1][1]],250);await k.shake(b)}
 const open=[c.x!==1,!c.y];
 open.forEach((o,i)=>{if(o)k.tint(rim[i],C.red)});
 await k.wait(150);
 if(open[0]||open[1]){
  k.label('turn stuck',-.7,2,SZ,'pill bad');await Promise.all(open.map((o,i)=>o&&k.shake(tools[i])));
 }else{
  if(!told){k.tint(b.m,C.red);await k.shake(b)}
  const ball=k.ball(-.7,1,SZ,told?C.green:C.red,.35);await k.move(ball,[-3.7,2.1,-1],700,1.2);
  k.label(told?'turn complete':'false report',-1,2,SZ,'pill '+(told&&r.ok?'green':'bad'));
 }
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const lostA=x=>x===0?'A\'s failure was never sent':'A\'s error carried the wrong ID';
export const miss={
 repair:(s,c)=>{
  const late=s.caseId%2===1,b=c.y===0?'open':c.y===(late?2:1)?'ok':'false';
  if(c.x===1)return b==='open'?'A got its error, but nothing was sent for B. Request B stayed open, so the turn is stuck.'
   :late?'A was right, but B was reported as a success although it timed out. The model now thinks that work was done.'
   :'A was right, but B was reported as timed out although it worked. The model may now run the same job again.';
  return b==='ok'?'B was answered truthfully, but '+lostA(c.x)+'. Request A stayed open, so the turn is stuck.'
   :b==='open'?lostA(c.x)+' and nothing was sent for B. Both requests stayed open.'
   :lostA(c.x)+', so A stayed open. B was also reported as '+(late?'a success although it timed out.':'timed out although it worked.');
 },
 adapt:(s,c)=>s.caseId===2
  ?(c.y===0?(c.x===2?'A\'s error had the wrong ID, but nothing was sent for B. This case needs two results, with only A left unmatched.'
     :'Nothing was sent for B, so two results never went back. A also has to be left unmatched by a wrong ID.')
    :c.x===1?'A\'s error had the correct ID, so request A was matched. This case asks for a failure that lands on the wrong ID.'
    :'Only one result went back because A\'s failure was dropped. This case needs two, one of them under a wrong ID.')
  :c.x===1?(c.y===1?'B was answered with a success although it timed out. The turn went on with a false result instead of staying open.'
    :'Both requests got an honest result, so the turn could go on. This case asks to leave B unanswered.')
  :c.y===0?'B was left open, but '+lostA(c.x)+', so A is open too. This case needs A closed correctly.'
  :lostA(c.x)+', so A stayed open, while B was answered. This case needs the reverse: A closed and B left open.',
};
