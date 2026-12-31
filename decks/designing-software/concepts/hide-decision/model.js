// Three pieces of code use a record. code: 'wrap' (each has a thin wrapper that passes the layout through) or 'one' (one module knows it).
// change: 'layout' (the record layout changes for everyone) or 'rule' (only the invoice needs a new date rule).
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,page,flag} from '../../../../cards/parts.js';
export function edit(c){
 const {code,change}={...c,...c.preset};
 const n=change==='layout'?(code==='one'?1:3):(code==='one'?3:1);
 return {n,ok:n===1};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const change=pick(r,['layout','rule']),preset={change};return {task:'fix',change,preset,code:change==='layout'?'wrap':'one',show:['code']}},
  q:s=>s.change==='layout'?'The record layout will change. Three pieces of code read records. Organise the code so only one piece must be checked again.'
   :'Only the invoice needs a new date rule. Screen and export must stay as they are. Organise the code so only one piece must be checked again.',
  solved:(s,c)=>edit({...c,...s.preset}).ok,
  answer:s=>({code:s.change==='layout'?'one':'wrap'}),
  why:s=>s.change==='layout'?'One module knows the layout, so only it changes. Thin wrappers pass the layout through, so all three still know it.':'The rule belongs to the invoice alone. In a shared module it needs a flag, and everyone who uses that module must be checked again.',
  real:'Hide a decision that everyone shares and that may change. Keep rules apart when they change for different reasons.'},
 break:{
  make(r){const change=pick(r,['layout','rule']),preset={change};return {task:'break',change,preset,code:change==='layout'?'one':'wrap',show:['code']}},
  q:s=>s.change==='layout'?'The record layout will change. Choose the code that makes all three pieces need checking.'
   :'Only the invoice needs a new date rule. Choose the code that makes all three pieces need checking.',
  solved:(s,c)=>edit({...c,...s.preset}).n===3,
  answer:s=>({code:s.change==='layout'?'wrap':'one'}),
  why:s=>s.change==='layout'?'A wrapper that passes the layout through hides nothing, so each caller must change with it.':'One shared module holding a rule for one caller grows a flag, and a change to it can touch all three.',
  real:'More small files do not mean better modules. What matters is what each file knows.'},
};
export const figures={layout:{change:'layout',code:'wrap',show:['code']}};
export const button='Make the change';
const own=s=>({...s,...s.preset}).change==='rule';
export const settings=s=>shown([choices('code','Code',{wrap:own(s)?'Own code each':'Thin wrappers',one:'One module'})],s);
const X=[-3,0,3],NAMES=['Screen','Invoice','Export'],COL=[C.purple,C.cyan,C.pink];
export function timeline(g,c){
 c={...c,...c.preset};
 const r=edit(c),one=c.code==='one',layout=c.change==='layout',PZ=3.4,BZ=-1.4;
 // the three callers, and who holds the knowledge: a page with the layout
 const desks=X.map((x,i)=>{const d=g.slab(x,PZ,2.3,2.1,C.pale,.3);const p=g.person(x-.5,PZ,COL[i]);p.position.y=.3;g.label(NAMES[i],x,0,5.6);return d});
 const sheet=(x,y,z,col=C.white)=>page(g,x,y,z,col,{w:.95,h:1.15,ink:C.dark});
 let sheets=[],box;
 if(one){
  box=brick(g,0,.55,BZ,2.6,1.1,1.8,C.wood);sheets=[sheet(0,1.7,BZ)];
  X.forEach(x=>g.link([x,PZ-1],[x*.35,BZ+.9],C.steel,.2));
  g.label('Module knows layout',0,0,-5.8);
 }else{
  sheets=X.map(x=>sheet(x+.45,.95,PZ));
  X.forEach(x=>brick(g,x,.45,BZ,1.5,.7,1.2,C.wood));
  g.label(layout?'Wrappers pass it on':'Each has its own code',0,0,-3.7);
  X.forEach(x=>g.link([x,PZ-1],[x,BZ+.7],C.steel,.2));
 }
 const what=layout?'The record layout is about to change. Watch how many pieces must be checked.':'The invoice needs a new date rule. Watch how many pieces must be checked.';
 const task=tasks[c.task],ok=task?task.solved(c,c):r.ok;
 return steps(r,ok,what,[
  a=>{
   const f=flag(g,layout?2.6:one?1.8:1.05,layout?-4.6:one?BZ:1.4,C.blue,layout?0:.1);if(a)g.hop(f);
   return layout?'The new layout arrives.':one?'The rule goes into the shared module, behind a flag for the invoice.':'The rule goes into the invoice’s own code.';
  },
  a=>{
   const touched=one?(layout?[]:[0,1,2]):(layout?[0,1,2]:[1]);
   if(one){box.m.color.set(C.gold);if(a)g.shake(box);sheets[0].m.color.set(C.gold)}
   touched.forEach(i=>{desks[i].m.color.set(C.gold);if(a)g.shake(desks[i])});
   if(!one&&layout)sheets.forEach(s=>s.m.color.set(C.gold));
   return layout?(one?'Only the module knows the layout, so only the module changes.':'Each wrapper handed the layout through, so all three callers change.')
    :(one?'The module changed, so every caller of it must be tested again.':'Only the invoice code changes. The others never saw the rule.');
  },
  a=>{
   if(r.ok){if(one){box.m.color.set(C.green)}else{desks[1].m.color.set(C.green)}return 'One piece to check.'+(layout?' The layout stayed hidden.':' The rule stayed with its owner.')}
   return '3 pieces to check. '+(layout?'The wrappers added files and hid nothing.':'One rule for one caller reached everyone.');
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{const r=edit({...c,...s.preset});if(r.ok)return '';return s.change==='layout'?'The thin wrappers pass the layout on, so all three callers still depend on it and must change.':'The shared module now holds one caller’s rule, so a change there can break the other two.'},
 break:(s,c)=>{const r=edit({...c,...s.preset});if(r.n===3)return '';return s.change==='layout'?'The one module hides the layout, so only that module changes.':'With separate code, the new rule stays in the invoice piece and the others are untouched.'},
};
