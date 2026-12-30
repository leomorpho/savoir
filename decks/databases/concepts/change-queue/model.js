import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick} from '../../../../cards/parts.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const blocked=c.a===0&&c.b<2;
 return {ok:!blocked,text:blocked?'New queries wait behind the change':'New queries can proceed',blocked};
}
const spec={"controls": [["Change waits", ["forever", "short timeout", "start after report"]], ["Report ends", ["late", "very late", "already ended"]]], "button": "Run", "real": "Bound lock acquisition time for schema changes. A waiting exclusive request can stop otherwise compatible queries."};
spec.tasks={fix:{q:s=>`A report will keep its table lock for ${s.v===0?"a long time":"a very long time"}. Attempt the change now, but release its place in the queue quickly if it cannot acquire the lock.`,ok:(r,c)=>{const s=c;return c.a===1&&c.b<2},why:s=>`The timeout removes the waiting exclusive request. Queries no longer queue behind it.`},break:{q:s=>`Freeze new queries although they could share the table with the report.`,ok:(r,c)=>{const s=c;return c.a===0&&c.b<2},why:s=>`New arrivals queue behind the pending exclusive lock, rather than starving the table change.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
tasks.fix.answer=s=>({a:1,b:s.v});
// ---scene
// One line leads to the table. Whoever stands ahead is waited for, even by readers that could share with the report.
const WHO=C.mute,TX=-3,Z=0,CH=C.purple,AT=i=>.9+i*.8,BAY=[-.3,-3];
function draw(k,c){
 brick(k,TX,.12,Z,2.6,.24,3,C.pale);
 const done=c.b===2,report=done?null:brick(k,TX-.3,.8,Z-.9,1.5,1.1,.9,WHO);
 const left=done?null:brick(k,TX-.3,.1,Z+1.9,c.b===1?2.6:1.2,.16,.25,C.dark);
 const side=c.a===2,change=brick(k,side?BAY[0]:-.6,.75,side?BAY[1]:Z,.55,1.3,2,CH);
 if(side)brick(k,BAY[0],.06,BAY[1],1.4,.12,2.4,WHO);
 const words=[k.label('table',TX,2.3,Z-1,''),done?null:k.label('report',TX-.3,0,Z+2.7,''),k.label('change',side?BAY[0]+1.6:-.6,side?.9:2.5,side?BAY[1]:Z,''),k.label('new readers',2.6,2.3,Z,'')];
  const readers=[0,1,2,3].map(i=>k.person(2.2+i*.7,2.2,C.white));
 return {change,words,readers};
}
async function act(k,c,{change,words,readers}){
 const r=simulate(c);
 const into=(p,i)=>k.move(p,[TX-.9+i*.6,.24,Z+.9],380,.8).then(()=>k.tint(p.children[0].material,C.green));
 if(c.b===2&&c.a<2){await k.move(change,[TX,.9,Z],450,.6);words[2].at(TX+2.3,2.2,Z);await k.hop(change);k.tint(change.m,C.green);await k.wait(150);await k.move(change,[TX+.9,.9,Z-.9],250)}
 else if(c.b===2){await k.move(change,[TX+.9,.9,Z-.9],600,1.4);words[2].at(TX+2.3,2.2,Z-.9);k.tint(change.m,C.green)}
 for(let i=0;i<4;i++){await k.move(readers[i],[AT(i)+(r.blocked||c.a===1?0:-.6),0,Z],180)}
 if(r.blocked){
  for(const p of readers){k.tint(p.children[0].material,C.red);k.shake(p);await k.wait(130)}
  k.shake(change);await k.wait(350);
 }else{
  if(c.a===1&&c.b<2){                        // the lock wait times out: the change leaves the line
   await k.wait(450);k.tint(change.m,C.grey);await k.move(change,[BAY[0],.75,BAY[1]],450,.7);words[2].at(BAY[0]+1.6,.9,BAY[1]);words[2].set('gave up','');
  }
  await Promise.all(readers.map(into));
 }
 await k.wait(350);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.b===2?(c.a===2?'The report had already ended, so nothing was tested. You also have to try the change while a long report is still running.':'The report had already ended, so the change got its lock at once. Nobody had to give up a place in the queue.')
  :c.a===0?'The change waits in the queue with no limit, and every new query lines up behind it until the report ends.'
  :'No query got stuck, but the change was put off until the report ends. The question asks to try it now and give up quickly.',
 break:(s,c)=>c.b===2?'The report had already ended, so nothing held the table and no long line could form. New queries went on.'
  :c.a===1?'The change gave up after a short wait and left the queue, so new queries could share the table with the report again.'
  :'The change did not join the queue while the report ran, so new queries had nothing to wait behind.',
};
