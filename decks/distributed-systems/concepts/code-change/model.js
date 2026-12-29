// New code replays an old history. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
// A run records each step, then waits. 'wait' is where it waits, not a step to compare.
export const OLD=['Reserve','Pay','wait'];
export const NEW={mid:['Reserve','Fraud check','Pay','wait'],swap:['Pay','Reserve','wait'],end:['Reserve','Pay','wait','Survey']};
const before=code=>code.slice(0,code.indexOf('wait'));
// change = mid | swap | end, protect = none | guard (keep both paths) | old (old version keeps running), run = before | after the deploy
export function replay({change,protect,run}){
 const history=before(run==='before'?OLD:NEW[change]);
 // the guard sends a run down the old path only if it already went past the changed place without a marker
 const old=run==='before'&&(protect==='old'||(protect==='guard'&&change!=='end'));
 const code=old?OLD:NEW[change];
 const at=history.findIndex((step,i)=>code[i]!==step);
 return {history,code,old,at,ok:at<0,next:at<0?code.slice(history.length+1):[]};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const waiting=c=>replay({...c,run:'before'});
const SAYS={mid:'A fraud check is added before paying.',swap:'Reserving and paying are swapped.'};
export const tasks={
 fix:{
  make:r=>({change:pick(r,['mid','swap']),limit:pick(r,['machines','paths']),protect:'none',run:'before'}),
  q:s=>SAYS[s.change]+' A run is already waiting. '+(s.limit==='machines'?'There are no machines to spare for a second version.':'The code must not carry two paths.')+' Set it up so that:',
  goals:[
   {t:'the waiting run replays without a mismatch',ok:c=>waiting(c).ok},
   {t:'the limit above is kept',ok:c=>c.protect!==(c.limit==='machines'?'old':'guard')}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({protect:s.limit==='machines'?'guard':'old'}),
  why:s=>s.limit==='machines'
   ?'The guard finds no marker in the old history, so that run takes the old path, while new runs take the new one. It costs two paths in the code instead of extra machines.'
   :'The old version stays up until the runs that started on it finish, and new runs use the new version. The code stays simple, but you run both at once.',
  real:'Both are used for runs that last days or weeks. Either way, remember to remove the old path or version once no run needs it.'},
 break:{
  make(r){const want=pick(r,['first','second','safe']);
   return {want,run:'before',change:want==='safe'?'mid':want==='first'?'mid':'end',protect:want==='safe'?'guard':'none'}},
  q:s=>({first:'Make the waiting run fail at its very first step.',second:'Make the waiting run fail at its second step.',
   safe:'No protection at all: find a change that still lets the waiting run finish.'})[s.want],
  solved:(s,c)=>{const r=waiting(c);return s.want==='safe'?c.protect==='none'&&r.ok:r.at===(s.want==='first'?0:1)},
  answer:s=>({protect:'none',change:{first:'swap',second:'mid',safe:'end'}[s.want]}),
  why:s=>({first:'With the steps swapped, the code asks to pay where the history says reserve. Replay compares step by step, so the order counts, not only which steps exist.',
   second:'The first step still matches. Then the code asks for a fraud check where the history says pay, and the run cannot go on.',
   safe:'The waiting run has not reached the added step, so its history has nothing to disagree with. It replays, and then runs the new step.'})[s.want],
  real:'The failure often appears days after the deploy, when a waiting run wakes and is replayed. Replaying saved histories in a test catches it before the deploy.'},
};
export const figures={
 deploy:{change:'mid',protect:'none',run:'before'},
 keep:{change:'mid',protect:'guard',run:'after'},
};
export const button='Replay the run';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the history, the code or the guard');
 if(r.ok===undefined)return span('','Comparing step <b>'+r.step+'</b>');
 return span('',r.old?'Old path':'New code')+span(r.ok?'good':'bad',r.ok?'✓ Replay matches':'✗ Mismatch at step '+(r.at+1));
}
const HX=-3.1,CX=.6,GX=4,Z=i=>-1.75+i*1.65,CHANGE={mid:'check added',swap:'steps swapped',end:'step added last'};
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={change:s.change,protect:s.protect,run:s.run};
 let id=0,things=[];
 for(const x of [HX,CX])g.slab(x,.75,3.25,6.6,'#dfe3eb',.1);
 const oldRack=g.rack(GX,1.5,'#8a94a6',{w:1.3,n:1}),gate=g.group(GX,0,1.7),post=g.disc(GX,0,1.7,.6,.18,'#c9ced8');
 g.box(gate,.14,1,.14,.04,g.mat('#8a94a6'),0,.5,0);
 for(const d of [-1,1])g.box(gate,.9,.16,.16,.05,g.mat(C.blue),d*.33,1.1,0).rotation.z=d*.6;
 const lh=g.label('',HX,.4,-4),lc=g.label('',CX,.4,-4),lg=g.label('',GX,0,3.1);
 const stepTags=[...Array(4)].map(()=>g.label('',HX,0,0,'none')),codeTags=[...Array(4)].map(()=>g.label('',CX,0,0,'none')),lw=g.label('',HX,0,0,'none');
 const copy=()=>({...cfg});
 let rows=[],codeRows=new Map();
 function card(x,z,color){const c=g.group(x,.1,z);g.box(c,2.95,.28,1.3,.1,c.m=g.mat(color),0,.14,0);things.push(c);return c}
 function clock(x,z){const c=g.group(x,.1,z);c.m=g.mat('#ffffff');g.box(c,.8,.16,.8,.4,c.m,0,.08,0);g.box(c,.07,.05,.32,.02,g.mat(C.dark),0,.18,-.12);g.box(c,.24,.05,.07,.02,g.mat(C.dark),.09,.18,0);things.push(c);return c}
 function place(tag,x,z,text){tag.at(x,.45,z);tag.set(text,'on2')}
 function history(i,text){const c=card(HX,Z(i),'#ffffff');place(stepTags[i],HX,Z(i),text);rows[i]=c;return c}
 function paint(){
  things.forEach(g.remove);things=[];rows=[];codeRows=new Map();
  [...stepTags,...codeTags,lw].forEach(t=>t.set('','none'));
  const r=replay(cfg),added=cfg.run==='after'&&cfg.protect==='guard'&&cfg.change!=='end';
  r.history.forEach((step,i)=>history(i,step+(added&&i===(cfg.change==='mid'?1:0)?' ◆':'')));
  const w=clock(HX-.55,Z(r.history.length));rows.wait=w;lw.at(HX+.55,.2,Z(r.history.length));lw.set('waits','on2');
  NEW[cfg.change].forEach((step,i)=>{
   if(step==='wait'){codeRows.set(step,clock(CX,Z(i)));return}
   const fresh=OLD[i]!==step;codeRows.set(step,card(CX,Z(i),fresh?'#aebfe8':'#ffffff'));place(codeTags[i],CX,Z(i),step);codeRows.get(step).tag=codeTags[i];
  });
  lh.set('History<i>run began '+(cfg.run==='before'?'before':'after')+'</i>','pill btn');
  lc.set('New code<i>'+CHANGE[cfg.change]+'</i>','pill btn');
  lg.set('Protection<i>'+{none:'none',guard:'guard: both paths',old:'old version runs'}[cfg.protect]+'</i>','pill btn'+(cfg.protect==='none'?'':' blue'));
  oldRack.visible=cfg.protect==='old';gate.visible=cfg.protect==='guard';post.visible=cfg.protect==='none';
 }
 function clear(){id++;paint();ui.out(null)}
 function set(c){Object.assign(cfg,c);clear()}
 async function run(){
  clear();
  const me=id,c=copy(),r=replay(c),live=()=>me===id,rest=async ms=>{await g.wait(ms);return live()};
  if(!await rest(200))return;
  if(r.old){   // the cards rearrange into the path this run takes
   if(c.protect==='old'){g.hop(oldRack)}else g.hop(gate);
   for(const [step,card] of codeRows){
    const i=OLD.indexOf(step);
    if(i<0){g.tint(card.m,'#c9ced8',300);g.move(card,[CX+2,.1,card.position.z],450,.8);card.tag.set('<s>'+step+'</s>','on2');card.tag.at(CX+2,.45,card.position.z);continue}
    g.move(card,[CX,.1,Z(i)],450,.5);if(card.tag)card.tag.at(CX,.45,Z(i));
   }
   if(!await rest(700))return;
  }
  for(let i=0;i<r.history.length;i++){
   ui.out({step:i+1});
   const ball=g.ball(HX+1,.7,Z(i),C.white,.22);things.push(ball);
   await g.move(ball,[CX-1,.7,Z(i)],550,.5);if(!live())return;g.remove(ball);
   const good=r.code[i]===r.history[i],color=good?C.green:C.red;
   const other=codeRows.get(r.code[i]);
   g.tint(rows[i].m,color);g.tint(other.m,color);
   if(!good){g.shake(rows[i]);g.shake(other);if(!await rest(600))return;break}
   if(!await rest(300))return;
  }
  if(r.ok){
   g.tint(rows.wait.m,C.green);g.hop(rows.wait);if(!await rest(350))return;
   // past the wait the run goes on for real: new steps are recorded
   for(const step of r.next){
    const i=r.history.length+1,other=codeRows.get(step),made=card(CX,Z(i),'#ffffff');
    g.tint(other.m,C.green);await g.move(made,[HX,.1,Z(i)],550,1);if(!live())return;
    g.tint(made.m,C.green);place(stepTags[i-1],HX,Z(i),step+(c.protect==='guard'?' ◆':''));
    if(!await rest(200))return;
   }
  }
  ui.out(r);onSent(c,r);
 }
 const tap=(x,y,z,w,h,name,key,values,hop)=>g.button(x,y,z,w,h,name,()=>{cfg[key]=values[(values.indexOf(cfg[key])+1)%values.length];clear();onChange(copy());if(hop)g.hop(hop)});
 tap(HX,0,-.2,3,7,'History','run',['before','after']);
 tap(CX,0,-.2,3.1,7,'New code','change',['mid','swap','end']);
 tap(GX,.6,2.1,2.7,3.4,'Protection','protect',['none','guard','old']);
 set({});
 return {set,run};
}
