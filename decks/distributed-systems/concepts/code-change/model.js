// New code replays an old history. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
// A run records each step, then waits. 'wait' is where it waits, not a step to compare.
export const OLD=['Reserve','Pay','wait'];
export const NEW={mid:['Reserve','Fraud check','Pay','wait'],swap:['Pay','Reserve','wait'],end:['Reserve','Pay','wait','Survey']};
const before=code=>code.slice(0,code.indexOf('wait'));
// change = mid | swap | end, protect = none | guard (keep both paths) | old (old version keeps running), run = before | after the deploy
export function replay(c){
 const {change,protect,run}={...c,...c.preset};
 const history=before(run==='before'?OLD:NEW[change]);
 // the guard sends a run down the old path only if it already went past the changed place without a marker
 const old=run==='before'&&(protect==='old'||(protect==='guard'&&change!=='end'));
 const code=old?OLD:NEW[change];
 const at=history.findIndex((step,i)=>code[i]!==step);
 return {history,code,old,at,ok:at<0,next:at<0?code.slice(history.length+1):[]};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const waiting=c=>replay({...c,run:'before'});
const SAYS={mid:'The new code checks for fraud before paying.',swap:'The new code pays before reserving.'};
const LIMIT={machines:'There are no spare machines for the old version.',paths:'The code can keep only one path.'};
export const tasks={
 fix:{
  make(r){const preset={change:pick(r,['mid','swap']),limit:pick(r,['machines','paths']),run:'before'};
   return {...preset,preset,task:'fix',protect:'none',show:['protect']}},
  q:s=>SAYS[s.change]+' A run is already waiting. '+LIMIT[s.limit]+' Choose Protection so that:',
  goals:[
   {t:'the waiting run matches the code and can go on',ok:c=>waiting(c).ok},
   {t:'the chosen protection fits the limit above',ok:c=>c.protect!==(c.preset.limit==='machines'?'old':'guard')}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({protect:s.limit==='machines'?'guard':'old'}),
  why:s=>s.limit==='machines'
   ?'Choose <kbd>Guard</kbd>. The old run has no marker, so it takes the old path. Both paths live in the same code on the same machines.'
   :'Choose <kbd>Keep old version</kbd>. Old runs stay on the code they started with. New runs use the new code, so each version keeps one path.',
  real:'Runs can last days or weeks. Keep the old path or version until all the runs that need it finish.'},
 break:{
  make(r){const want=pick(r,['first','second','safe']),preset={want,run:'before',protect:'none'};
   return {...preset,preset,task:'break',change:want==='second'?'end':'mid',show:['change']}},
  q:s=>'The run reserved stock and paid before the new code went live. There is no protection. '+({
   first:'Use Change to make replay fail at step 1.',second:'Use Change to make replay fail at step 2.',
   safe:'Use Change to let the run replay and do the new step.'})[s.want],
  solved:(s,c)=>{const r=waiting(c),{want,protect}=s.preset;return want==='safe'?protect==='none'&&r.ok:r.at===(want==='first'?0:1)},
  answer:s=>({change:{first:'swap',second:'mid',safe:'end'}[s.want]}),
  why:s=>({first:'<kbd>Swap steps</kbd> puts Pay first, where the history says Reserve. Replay stops at the first difference.',
   second:'<kbd>Add a check</kbd> leaves Reserve first. Then the code asks for a fraud check where the history says Pay.',
   safe:'<kbd>Add at end</kbd> puts the new step after the wait. Replay matches what was recorded, then the run does the new step.'})[s.want],
  real:'A waiting run might replay days after the change. Replay saved histories in a test to catch differences before the change goes live.'},
};
export const figures={
 deploy:{change:'mid',protect:'none',run:'before',show:['protect']},
 keep:{change:'mid',protect:'guard',run:'after',show:['run']},
};
export const button='Replay the run';
import {steps,choices,shown} from '../../../../cards/steps.js';
import {clock} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('change','Change',{mid:'Add a check',swap:'Swap steps',end:'Add at end'}),
 choices('protect','Protection',{none:'None',guard:'Guard',old:'Keep old version'}),
 choices('run','Run began',{before:'Before',after:'After'})
],s);
// The recorded history on the left, the code on the right. Replay compares them row by row.
export function timeline(g,c){
 c={...c,...c.preset};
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
 events.push(()=>{
  if(!r.ok){
   const hit='The steps differ at step '+(r.at+1)+'.';
   if(c.task==='break'&&!tasks.break.solved(c,c)&&c.want!=='safe')return hit+' The goal was step '+(c.want==='first'?1:2)+'.';
   return hit+' The run cannot go on.';
  }
  if(c.task==='fix'&&!tasks.fix.goals[1].ok(c))return 'The run can go on. '+LIMIT[c.limit];
  if(c.task==='break'&&c.want!=='safe')return 'Replay matched every recorded step. The goal was a difference at step '+(c.want==='first'?1:2)+'.';
  if(r.next.length)return 'Replay matches the history. '+r.next[0]+' runs after the wait.';
  return 'The run goes on where it stopped.'+(marked?' Its marker ◆ sent it down the new path.':'');
 });
 const began='The run began '+c.run+' the deploy.';
 const first=c.show.includes('change')?began+' The new code has no protection.':
  c.show.includes('run')?SAYS[c.change]+' A guard keeps both paths.':began+' '+SAYS[c.change];
 return steps(r,c.task?tasks[c.task].solved(c,c):r.ok,first,events,1150);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.protect==='old'&&s.limit==='machines'?'The run can go on, but keeping the old version running needs extra machines, and there are none to spare.'
  :c.protect==='guard'&&s.limit==='paths'?'The run can go on, but a guard keeps the old path and the new path in the code. Only one path is allowed here.':'',
 break:(s,c)=>s.want==='safe'?c.change==='swap'?'The new code pays first, but the history shows Reserve first. Replay stops at once, so the run never reaches a new step.'
   :'The new code asks for a fraud check where the history says Pay. Replay stops there, so the run cannot do the new step.'
  :c.change==='end'?'The new step comes after the point where the run waits. All recorded steps still match, so replay does not fail.'
  :s.want==='first'?'The new check comes after Reserve, so step 1 still matches. Replay only fails at step 2, where the history says Pay.'
  :'Swapping puts Pay first, so replay already fails at step 1, where the history says Reserve. Step 1 had to still match.',
};
