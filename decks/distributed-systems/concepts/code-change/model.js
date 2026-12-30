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
import {steps,choices} from '../../../../cards/steps.js';
import {clock} from '../../../../cards/parts.js';
export const settings=()=>[
 choices('change','Change',{mid:'Add a check',swap:'Swap steps',end:'Add at the end'}),
 choices('protect','Protection',{none:'None',guard:'Guard',old:'Keep old version'}),
 choices('run','Run began',{before:'Before',after:'After'})
];
// The recorded history on the left, the code on the right. Replay compares them row by row.
export function timeline(g,c){
 const r=replay(c),HX=-1.35,CX=1.35,Z=i=>-3+i*1.9,events=[],marked=c.run==='after'&&c.protect==='guard'&&c.change!=='end',mark=c.change==='mid'?1:0;
 const row=(x,i,text,col)=>{const o=text==='wait'?clock(g,x,Z(i),{r:.6}):g.slab(x,Z(i),1.7,1.2,col,.3);return Object.assign(o,{tag:g.label(text==='wait'?'Waits':text,x<0?x-2.4:x+2.4,0,Z(i))})};
 const past=[...r.history,'wait'].map((t,i)=>row(HX,i,t+(marked&&i===mark?' ◆':''),C.mist));
 let code=[];const show=list=>{code.forEach(o=>{g.remove(o);o.tag.set('','none')});code=list.map((t,i)=>row(CX,i,t,t!=='wait'&&OLD[i]!==t?C.sky:C.mist))};
 show(NEW[c.change]);
 g.label('History',HX,0,-4.6);const head=g.label('New code',CX,0,-4.6);
 if(r.old)events.push(()=>{show(OLD);head.set(c.protect==='guard'?'Old path':'Old version');return c.protect==='guard'?'The guard finds no marker in this history, so the run takes the old path.':'The old version is still running, and this run stays on it.'});
 for(let i=0;i<r.history.length&&(r.at<0||i<=r.at);i++)events.push(a=>{
  const good=i!==r.at,col=good?C.green:C.red;
  g.link([HX+.85,Z(i)],[CX-.85,Z(i)],col,.2);past[i].m.color.set(col);code[i].m.color.set(col);
  if(a&&!good){g.shake(past[i]);g.shake(code[i])}
  return good?'Step '+(i+1)+' matches: '+r.history[i]+'.':'The history says '+r.history[i]+', the code says '+(r.code[i]==='wait'?'wait':r.code[i])+'.';
 });
 if(r.ok)events.push(()=>{past.at(-1).m.color.set(C.green);code[r.history.length].m.color.set(C.green);return 'The replay reaches the point where the run was waiting.'});
 for(const [k,t] of r.next.entries())events.push(a=>{const i=r.history.length+1+k;code[i].m.color.set(C.green);const o=row(HX,i,t,C.green);if(a)g.hop(o);return t+' was not reached before, so it simply runs now.'});
 events.push(()=>r.ok?'The run goes on where it stopped.'+(marked?' Its marker ◆ sent it down the new path.':''):'Mismatch at step '+(r.at+1)+'. The run cannot continue.');
 return steps(r,r.ok,'A run began '+c.run+' the deploy. Will its history still fit the code?',events,1150);
}
