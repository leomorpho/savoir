import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {clock,page,padlock} from '../../../../cards/parts.js';

// One membership change comes between the saved decision and the new page.
export function read({change,source}){
 const member=change==='joins',sent=source==='saved'?!member:member;
 return {member,sent,leak:sent&&!member,denied:member&&!sent};
}
const make=(r,task,source)=>({task,change:r()<.5?'joins':'leaves',source,show:['source']});
const start=s=>s.change==='joins'?'Jo joined before the page was added.':'Jo left before the page was added.';
export const tasks={
 fix:{
  make:r=>make(r,'fix','saved'),
  q:s=>start(s)+' Give Jo the access that applied when the new page appeared.',
  solved:(s,c)=>read(c).sent===read(c).member,
  answer:()=>({source:'latest'}),
  why:s=>s.change==='joins'?'A new check sees that Jo joined and releases the page. The old decision would refuse it.':'A new check sees that Jo left and keeps the page locked. The old decision would release it.',
  real:'A document can carry the earliest permission version its reader check must include.'},
 audit:{
  make:r=>make(r,'audit','latest'),
  q:s=>start(s)+(s.change==='joins'?' A support log shows a refusal. Which decision explains it?':' A support log shows a delivery. Which decision explains it?'),
  solved:(s,c)=>{const v=read(c);return v.denied||v.leak},
  answer:()=>({source:'saved'}),
  why:s=>s.change==='joins'?'The saved refusal came from before Jo joined. Reusing it blocks a new member.':'The saved approval came from before Jo left. Reusing it gives a former member the new page.',
  real:'Test changes in both directions. A stale refusal can hide a document from someone who just gained access.'},
};
export const figures={folder:{change:'leaves',source:'saved',show:['source']}};
export const button='Publish a page';
export const settings=s=>shown([choices('source','Decision',{saved:'Saved answer',latest:'Check again'})],s);
export function timeline(g,c){
 const v=read(c),saved=c.source==='saved';
 const watch=clock(g,0,-3.8,{r:1.1});
 g.label('Folder',-3.4,0,-1.45);
 g.slab(-3.4,-3.8,2.4,2.3,C.pale);
 const person=g.person(3.3,5,C.purple);
 g.label('Jo',3.3,0,6.4);
 const tag=g.label(v.member?'No access':'Member',3.3,0,-3.8);
 const slip=page(g,-2.9,.9,4.7,C.white,{w:1.4,h:1.55,ink:C.dark});
 const decision=g.label(v.member?'Saved: deny':'Saved: allow',-2.9,0,6.4);
 let doc;
 const ok=c.task?tasks[c.task].solved(c,c):!v.leak&&!v.denied;
 return steps(v,ok,'The app saved a decision about Jo. Watch it as the folder’s membership changes.',[
  a=>{
   if(a)watch.turn(720);
   tag.set(v.member?'Member':'No access');
   return v.member?'Jo joins the folder. The saved refusal is now out of date.':'Jo leaves the folder. The saved approval is now out of date.';
  },
  a=>{
   doc=page(g,-3.4,1.2,-3.8,C.cyan,{w:1.65,h:1.8,ink:C.dark});
   if(a)g.hop(doc);
   if(!saved){place(g,slip,2.95,.85,-1,a);decision.at(2.95,0,.4);decision.set(v.member?'Now: allow':'Now: deny')}
   else place(g,slip,-2.9,.9,3.55,a);
   return saved?'A new page arrives. The app reuses the decision it saved earlier.':'A new page arrives. The app asks for a decision that includes the membership change.';
  },
  a=>{
   if(v.sent){place(g,doc,1.8,.95,5,a);doc.m.color.set(v.leak?C.red:C.green)}
   else{padlock(g,-3.4,.3,-2.8,v.denied?C.red:C.green);if(a)g.shake(person)}
   return v.leak?'Jo gets a new page despite having left. The saved approval was too old.':
    v.denied?'Jo is a member now, but the saved refusal still blocks the page.':
    v.member?'The new check includes Jo, so the page goes to the new member.':'The check includes Jo’s removal, so the new page stays locked.';
  },
 ],1400);
}
export const miss={
 fix:s=>s.change==='joins'?'Jo joined after the app saved its refusal. Reusing that decision keeps a member out.':'The approval predates Jo’s removal. Reusing it releases a page Jo should never receive.',
 audit:s=>s.change==='joins'?'A fresh check recognises Jo as a member and releases the page. It cannot explain the refusal.':'A fresh check sees that Jo left and blocks the page. It cannot explain the delivery.',
};
