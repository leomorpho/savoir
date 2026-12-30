import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Routing", "values": ["Helper returns", "Handover"]}, {"label": "Shared brief", "values": ["Task only", "Task + constraints"]}], "cases": [{"q": "A caller must choose a fare after a helper searches. The helper needs the user’s no-overnight constraint.", "answer": [0, 1], "why": "Send the constraint to the helper and return findings to the caller for its decision."}, {"q": "The user explicitly wants a specialist to own the conversation. Pass the constraints with the job.", "answer": [1, 1], "why": "A handover transfers ownership; the new owner still needs the user’s constraints."}, {"q": "Accidentally give control to a fully briefed specialist when the caller should verify findings and book.", "answer": [1, 1], "why": "Passing a complete brief does not make a handover equivalent to a returning helper.", "shown": "Specialist answered, caller never checked"}, {"q": "Keep the caller as owner but lose the no-overnight wish in the helper brief, when the specialist was meant to take over.", "answer": [0, 0], "why": "Ownership and context are separate: returning findings does not repair an omitted constraint.", "shown": "Night fare came back, unwanted"}], "real": "The routing mechanism determines who acts next; a helper cannot infer context it never received.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const takeover=caseId%2===1,owner=x===1;return {ok:owner===takeover&&y===1,steps:[y?'Helper sees user constraints':'Helper lacks earlier context',owner?'Specialist now owns conversation':'Findings return to caller',y?(owner?'Specialist answers within brief':'Caller verifies, then decides'):'Findings may violate constraints'],end:owner!==takeover?'Wrong agent owns next decision':!y?'Important context was lost':'Ownership and context preserved'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// The baton is who acts next. The card is all the helper knows; the cyan chip is the customer's "no overnight".
const AX=-3.2,BX=3.2,Z=-1.7,CZ=.2,UZ=2.4,WISH=C.cyan,NIGHT=C.night,BATON=C.purple;
function draw(k,{y,caseId}){
 k.rack(AX,Z,C.mute,{n:1,w:1.6});k.label('Model',AX+.6,2.2,Z,'');
 k.rack(BX,Z,C.night,{n:1,w:1.6});k.label('specialist',BX-.3,2.2,Z,'');
 const user=k.person(0,UZ,C.mute);
 const chip=(px,py,pz,p)=>{const o=k.group(px,py,pz,p),m=k.mat(WISH);k.box(o,.45,.2,.45,.06,m,0,.1,0);return o};
 chip(-1,0,UZ);k.label('no overnight',-2.7,0,UZ,'');
 k.label(caseId%2?'wants expert':'wants checks',0,2.2,UZ,'');
 // two fares on a shelf: the cheap one flies through the night
 k.slab(0,-4.2,3,1.1,C.pale);
 const fare=(night,px)=>{const o=k.group(px,.22,-4.2);o.m=k.mat(night?NIGHT:C.white);k.box(o,1.1,.75,.16,.06,o.m,0,.38,0);const dot=k.disc(0,0,0,.2,.08,night?C.mist:C.gold);o.add(dot);dot.rotation.x=Math.PI/2;dot.position.set(night?.22:-.22,.42,.1);if(night){const bite=k.disc(0,0,0,.17,.1,NIGHT);o.add(bite);bite.rotation.x=Math.PI/2;bite.position.set(.33,.48,.1)}return o};
 const day=fare(false,-.7),night=fare(true,.7);
 const card=k.group(AX+.5,.22,CZ);k.box(card,1.2,.12,.85,.05,k.mat(C.white),0,.06,0);for(let i=0;i<2;i++)k.box(card,.7,.04,.09,.02,k.mat(C.mute),-.1,.14,-.18+i*.25);
 if(y)chip(.33,.14,.1,card);
 const baton=k.group(AX-1.2,.1,Z+.6),bm=k.mat(BATON);k.box(baton,.24,1.3,.24,.11,bm,0,.65,0);baton.m=bm;
 const charge=k.label('in charge',AX-1.3,0,CZ+.4,'');
 return {user,day,night,card,baton,charge};
}
async function act(k,c,{user,day,night,card,baton,charge}){
 const r=simulate(c),takeover=c.caseId%2===1,over=c.x===1,rightOwner=over===takeover;
 await k.move(card,[BX-.75,.22,CZ],550,1);
 if(over){await k.move(baton,[BX+1.2,.1,Z+.6],450,1.4);charge.at(BX+1.3,0,CZ+.4)}
 // told nothing about nights, the helper takes the cheaper night fare
 const found=c.y?day:night;
 await k.hop(found);
 await k.move(found,[1.4,.22,CZ],400,.6);
 if(!over){
  await k.move(found,[-2.75,.22,CZ-.2],600,1.2);
  if(!c.y){await k.tint(found.m,C.red);await k.shake(found)}else await k.hop(baton);
 }
 if(over||c.y){
  await k.move(found,[1.3,.22,UZ],600,1);
  if(!c.y){await k.tint(found.m,C.red);await k.shake(user)}
  else if(rightOwner){await k.tint(found.m,C.green);await k.hop(user)}
 }
 if(!rightOwner){await k.tint(baton.m,C.red);await k.shake(baton)}
 await k.wait(200);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId%2===0
  ?(c.x===0?'The findings came back to the caller, but the helper never heard "no overnight". It may return fares the user refuses.'
   :c.y?'The helper knew the limits, but it took over the conversation. The caller never got the findings to choose the fare.'
   :'The helper took over, so the caller could not choose. It also never heard "no overnight".')
  :c.x===1?'The specialist took over as the user wanted, but got only the task. It does not know the user\'s limits.'
  :c.y?'The limits were passed on, but the specialist only reported back. The user wanted it to take over the conversation.'
  :'The specialist only reported back instead of taking over, and it never received the user\'s limits.',
 adapt:(s,c)=>s.caseId===2
  ?(c.x===1?'Control was given away, but the specialist got only the task. This case is about a fully briefed one.'
   :c.y?'The findings came back to the caller, who could check and book. The accident this case asks for did not happen.'
   :'Control stayed with the caller, and the brief lacked the limits. This case hands control to a fully briefed specialist.')
  :c.x===0?'The caller stayed owner, but the no-overnight wish was passed on. This case asks for that wish to be lost.'
  :c.y?'The specialist took over with the wish included, which is simply correct. This case asks to show two faults.'
  :'The wish was lost, but the specialist took over. This case keeps the caller in charge.',
};
