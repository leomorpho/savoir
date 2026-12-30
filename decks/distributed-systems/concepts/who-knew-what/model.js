import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const causal=c.a!==0,track=c.b===1;return {causal,track,note:track?(causal?'The later edit replaced the older':'Both edits kept as a conflict'):c.b===2?'Both edits were thrown away':causal?'Larger number won without checking':'Larger number erased one edit'}}
const spec={controls:[["Before edit", ["both saw old", "phone saw laptop", "laptop saw phone"]], ["Conflict rule", ["larger number", "track seen versions", "discard both"]]],sim:simulate,rounds:[{q:s=>`A laptop and phone edited version ${s.v?'7':'4'} independently. Keep their conflict instead of letting the larger number erase an unseen edit.`,ok:(c,r)=>r.track&&!r.causal,why:"Neither edit saw the other. Version metadata that records what was seen identifies concurrency; a single larger number cannot."},{q:s=>`The ${s.v?'laptop must replace the phone':'phone must replace the laptop'} safely. Establish the needed knowledge before editing, and choose a rule that checks it.`,ok:(c,r)=>r.track&&c.a===(c.v?2:1),why:"A later edit may replace an earlier one when it actually saw it. The direction of knowledge, rather than numeric order, establishes that relation."}],real:"Causal metadata distinguishes a successor from concurrent changes."};
export const {tasks,figures,button,result,controls,judge}=network(spec);
// Each device keeps one pile per writer: the laptop's edits (violet) and the phone's (teal). A pile says what that copy has seen.
const X=[-2.8,2.8],Z=-.9,INK=[C.purple,C.cyan],NEUTRAL=C.mute;
function draw(k,c){
 const body=k.mat(C.white),screen=i=>k.mat(INK[i]);
 const lap=k.group(X[0],0,-3.4);k.box(lap,2.1,.16,1.3,.07,body,0,.08,0);k.box(lap,2.1,1.3,.14,.07,body,0,.8,-.6);k.box(lap,1.8,1.05,.05,.02,screen(0),0,.82,-.51);
 const phone=k.group(X[1],0,-3.4);k.box(phone,1,1.8,.18,.1,body,0,.95,0);k.box(phone,.8,1.45,.05,.02,screen(1),0,1,.1);
 k.label('laptop',X[0],2.35,-3.6,'');k.label('phone',X[1],2.7,-3.6,'');
 const block=(p,col,x,y)=>{const o=k.group(x,y,0,p);o.m=k.mat(col);k.box(o,.75,.36,.75,.07,o.m,0,0,0);return o};
 const notes=X.map(x=>{const n=k.group(x,0,Z);n.m=k.mat(C.white);k.box(n,2.3,.16,1.25,.07,n.m,0,.08,0);
  n.blocks=[block(n,INK[0],-.55,.36),block(n,INK[1],.55,.36)];return n});
 // the road a change takes before the other device edits, with the parcel waiting at its sender
 if(c.a){k.link([X[0]+1.2,Z],[X[1]-1.2,Z],NEUTRAL,.18);k.ball(c.a===1?-1.3:1.3,.35,Z,INK[c.a-1],.26)}
 return {notes,block};
}
async function act(k,c,{notes,block}){
 const r=simulate(c),add=async(d,w)=>{const o=block(notes[d],INK[w],w?.55:-.55,2.6);notes[d].blocks.push(o);await k.move(o,[o.position.x,.74,0],450)};
 if(!c.a)await Promise.all([add(0,0),add(1,1)]);
 else{
  const from=c.a-1,to=1-from;await add(from,from);
  const b=k.ball(X[from],1.2,Z,INK[from],.26);await k.move(b,[X[to]+(from?.55:-.55),1.2,Z],600,.8);k.remove(b);
  await add(to,from);await add(to,to);
 }
 await k.wait(350);
 const n=c.v?7:4,num=c.a===1?[n+1,n+2]:[n+2,n+1],tag=(d,t,cls)=>k.label(t,X[d],.1,Z+1.25,'pill '+cls);
 const paint=(d,col)=>k.tint(notes[d].m,col,300);
 const drop=async(d,col)=>{await Promise.all([paint(d,col),...notes[d].blocks.map(o=>k.tint(o.m,col,300))]);await k.move(notes[d],[X[d],0,1.6],600,.7)};
 const late=(d,t,cls)=>k.label(t,X[d],.1,2.85,'pill '+cls);
 if(c.b===2){await Promise.all([drop(0,C.red),drop(1,C.red)]);late(0,'lost','bad');late(1,'lost','bad')}
 else if(c.b===0){
  // the number is all this rule looks at, not the piles
  const win=num[0]>num[1]?0:1,lose=1-win,tags=[0,1].map(d=>tag(d,'number '+num[d],''));await k.wait(600);
  tags[lose].set('','none');await drop(lose,r.causal?NEUTRAL:C.red);late(lose,r.causal?'older, dropped':'edit lost',r.causal?'off':'bad');
  await paint(win,C.gold);tags[win].set(num[win]+' wins unchecked','pill gold');
 }else if(r.causal){
  const new_=2-c.a,old=1-new_;await drop(old,NEUTRAL);late(old,'replaced','off');await paint(new_,C.green);tag(new_,'saw both: keep','green');
 }else{await Promise.all([paint(0,C.green),paint(1,C.green),k.hop(notes[0]),k.hop(notes[1])]);tag(0,'kept','green');tag(1,'kept','green')}
 await k.wait(400);
 return judge(c);
}
export const room=0.15;   // the run ends lower than the scene before it
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>c.b===2?'Both edits were thrown away. The task was to keep the two of them, so that nobody loses the work they just did.'
  :c.a===0?'Neither device had seen the other edit, yet the larger number won. The phone\'s work was erased and nobody was told.'
  :c.b===1?'The rule did check what was seen, but here one device read the other edit before writing. The later edit replaced it, so there was no conflict.'
  :'One device saw the other edit before writing, so the edits were not independent. The larger number also picked a winner without checking that.',
 adapt:(s,c)=>{const need=c.v?2:1,later=c.v?'laptop':'phone',older=c.v?'phone':'laptop';
  return c.b===2?'Both edits were thrown away, including the one from the '+later+'. Nothing replaced the old text, the work was just lost.'
  :c.b===1?(c.a===0?'Neither device had seen the other edit, so both were kept as a conflict. The '+later+' cannot safely replace what it never saw.'
    :'This gave the knowledge to the wrong device. The '+older+' saw the other edit and replaced it, not the '+later+'.')
  :c.a===need?'The '+later+' did see the other edit and its number won. But this rule never checks what was seen, so it was only right by luck.'
  :c.a===0?(c.v?'The laptop won only because its number was larger. It never saw the phone\'s edit, so that work was erased, not safely replaced.'
     :'The phone never saw the laptop edit, and the laptop had the larger number. The phone\'s edit was the one erased.')
  :'The '+older+' saw the other edit and got the larger number, so it won. The '+later+' never learned what it had to replace.';},
};
