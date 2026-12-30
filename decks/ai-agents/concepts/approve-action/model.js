import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Approval screen", "values": ["Model summary", "Actual tool inputs"]}, {"label": "Before running", "values": ["Reuse approval", "Ask again"]}], "cases": [{"q": "The approved email is edited to a different destination. Show the actual call and require fresh approval.", "answer": [1, 1], "why": "Approval is bound to exact inputs; changing the destination requires asking again."}, {"q": "The person approved the exact unchanged call. Execute that call without another unnecessary prompt.", "answer": [1, 0], "why": "Run the same call that was displayed and approved; unchanged inputs preserve the approval."}, {"q": "Expose an approval gap: real inputs were displayed, but a later changed destination runs without being reviewed again.", "answer": [1, 0], "why": "Changing executable inputs invalidates the earlier approval.", "shown": "Stranger got it, unreviewed"}, {"q": "Expose a different approval gap: the call stays unchanged, yet its actual recipient was never shown to the person.", "answer": [0, 0], "why": "An unchanged call can still be unreviewed when approval displayed only a summary.", "shown": "Ran with the recipient never shown"}], "real": "Build approvals from executable inputs and bind the approval to that exact action.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const changed=caseId%2===0,bound=x===1,fresh=y===1,direct=y!==1,ok=bound&&(changed?fresh:direct);return {ok,steps:[bound?'Screen: real destination and payload':'Screen: “send to manager”',changed?'Destination or amount edited':'Tool inputs unchanged',!bound?'Real call was never reviewed':changed?(fresh?'Edited call awaits fresh approval':'Changed call lacks fresh approval'):direct?'Exact approved call executes':'Unnecessary new approval requested'],end:ok?'Execution bound to exact approval':'Approval does not match required execution'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&(c.caseId===3||c.y===a[1]);r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// The parcel is the call that will run, its coloured tag the real address. The seal keeps the address the person saw.
const BOSS=C.purple,STRANGER=C.brown,PX=-1,GX=1.1,Z=-1.4,BZ=-3.2,SZ=1;
function draw(k,{x}){
 k.rack(-3.8,Z,C.mute,{n:1,w:1.6});k.label('Model',-3.8,2.2,Z,'');
 k.slab(PX,Z,1.7,1.4,C.pale);
 const gate=k.group(GX,0,Z),gm=k.mat(C.mute);for(const d of [-1,1])k.box(gate,.25,1.6,.25,.08,gm,0,.8,d*.85);
 const bar=k.group(GX,1.55,Z);bar.m=gm;k.box(bar,.3,.25,2,.1,gm,0,0,0);k.label('program',GX,2.6,Z,'');
 k.person(3.9,BZ,BOSS);k.label('manager',3.9,2.4,BZ,'');
 k.person(3.9,SZ,STRANGER);k.label('stranger',3.9,2.4,SZ,'');
 const parcel=k.group(PX,.22,Z);parcel.m=k.mat(C.wood);k.box(parcel,1.2,.75,1,.1,parcel.m,0,.38,0);
 const tag=k.group(-.27,.82,0,parcel);tag.m=k.mat(BOSS);k.box(tag,.48,.14,.7,.05,tag.m,0,0,0);
 // what the person is asked about
 const approver=k.person(-3.4,2.5,C.mute),screen=k.group(-1.3,0,2.5);
 k.box(screen,2.2,1.5,.18,.09,k.mat(C.dark),0,.85,0);
 const card=k.mat(C.white);k.box(screen,1.9,1.2,.06,.03,card,0,.85,.12);
 let shown;
 if(x){shown=k.mat(BOSS);k.box(screen,.95,.6,.1,.06,k.mat(C.wood),-.25,.7,.18);k.box(screen,.4,.22,.08,.03,shown,-.4,1.12,.18)}
 else for(let i=0;i<3;i++)k.box(screen,i===2?.8:1.35,.13,.06,.03,k.mat(C.mute),i===2?-.28:0,1.18-i*.33,.17);
 k.label(x?'real call':'model’s note',1.4,.1,2.7,'');
 return {parcel,tag,bar,approver,shown};
}
async function act(k,c,{parcel,tag,bar,approver,shown}){
 const r=simulate(c),bound=c.x===1,changed=c.caseId%2===0;
 // a stamp lands on whatever the person was shown: the call itself, or only the note
 const stamp=async()=>{
  const at=bound?[PX+.3,1.12,Z]:[-.65,1.25,2.75],s=k.group(at[0],at[1]+1.3,at[2]);
  const face=k.disc(0,0,0,.3,.1,C.white),dot=k.disc(0,.08,0,.17,.08,BOSS);s.add(face);s.add(dot);
  if(!bound)s.rotation.x=Math.PI/2;
  await k.hop(approver);await k.move(s,at,260);return s;
 };
 let seal=await stamp();
 await k.wait(200);
 if(changed){
  const edit=k.ball(-3.8,1.6,Z,STRANGER,.24);await k.move(edit,[PX-.27,1.15,Z],420,.9);k.remove(edit);
  tag.m.color.set(STRANGER);await k.hop(tag);await k.wait(150);
 }
  if(c.y===1){
  await Promise.all([k.shake(bar),k.tint(bar.m,C.gold)]);
  if(bound){
   await k.move(seal,[PX+1.3,.05,Z+1.3],320,.6);k.tint(seal.children[0].children[0].material,C.mute);
   if(changed){shown.color.set(STRANGER);await k.hop(approver);await k.tint(bar.m,C.green)}
   else{await k.hop(approver);await k.tint(parcel.m,C.gold);await k.shake(parcel)}
   await k.wait(200);return r;
  }
  k.remove(seal);seal=await stamp();
 }
 await k.tint(bar.m,C.mute,120);
 const to=[changed?2.8:2.7,.22,changed?SZ:BZ+.4],stuck=bound?seal:null,dx=stuck?seal.position.x-parcel.position.x:0;
 await Promise.all([k.move(parcel,to,750,.7),stuck&&k.move(stuck,[to[0]+dx,1.12,to[2]],750,.7)]);
 const fine=bound&&!changed;
 await k.tint(parcel.m,fine?C.green:C.red);await k.shake(parcel);
 await k.wait(150);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId%2===0
  ?(c.x?'The person saw the real call, but the destination then changed and it ran on the old approval. Nobody saw the new address.'
   :c.y===1?'It asked again, but the screen still showed only the model\'s summary. The person could not see the changed address.'
   :'The person saw only the model\'s summary, and the edited call ran without asking again. Nobody saw where it went.')
  :c.x?'These exact inputs were already approved and nothing changed. Asking again only makes the person approve the same call twice.'
  :c.y===1?'It asked again about an unchanged call, and still showed only the model\'s summary. The real inputs stayed hidden.'
  :'The call did not change, but the person only saw the model\'s summary. They never saw the real address they approved.',
 adapt:(s,c)=>s.caseId===2
  ?(!c.x?'The person saw only the model\'s summary. This gap starts with someone who did see the real inputs, before the edit.'
   :'The program asked again about the changed destination, so it could not run unreviewed. No gap showed.')
  :'The screen showed the real call, so the person did see the recipient. No gap showed.',
};
