// Two threads' instructions written in the order they run, top to bottom, above the shared dict they change.
// scope: the lock covers 'each' call alone, or 'whole' check and store. key: both want the 'same' key or 'different' keys.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown} from '../../../../cards/steps.js';
export function run({scope,key}){
 const same=key==='same',whole=scope==='whole';
 return {same,whole,double:same&&!whole,waited:whole};
}
export const tasks={
 fix:{
  make(r){const key=r()<.5?'same':'different',thing=r()<.5?'report':'profile';
   return {task:'fix',key,thing,scope:key==='same'?'each':'whole',show:['scope']}},
  q:s=>s.key==='same'?'Two workers need the same '+s.thing+'. Only one may build and store it. What must the lock cover?'
   :'Two workers need different '+s.thing+'s. Each table call is already safe. Choose a lock that makes nobody wait for nothing.',
  solved:(s,c)=>{const r=run(c);return !r.double&&!(r.waited&&!r.same)},
  answer:s=>({scope:s.key==='same'?'whole':'each'}),
  why:s=>s.key==='same'?'The check and the store are one decision, so one lock must cover both.'
   :'The workers touch different keys, so neither decision depends on the other. One shared lock would only add waiting.',
  real:'Protect the whole decision that must stay true, and no more.'},
 break:{
  make:r=>({task:'break',thing:r()<.5?'report':'profile',scope:'whole',key:'different',show:['scope','key']}),
  q:s=>'Every single table call is safe. Still, make one worker overwrite the '+s.thing+' the other stored.',
  solved:(s,c)=>run(c).double,
  answer:()=>({scope:'each',key:'same'}),
  why:()=>'Both workers can check before either stores. Safe single calls do not join into one safe step.',
  real:'Without a global lock, threads can meet between any two calls more often.'},
};
export const figures={demo:{scope:'each',key:'same',show:['scope']}};
export const button='Start both threads';
export const settings=s=>shown([
 choices('scope','Lock covers',{each:'Each call',whole:'Check and store'}),
 choices('key','Keys',{same:'Same key',different:'Two keys'}),
],s);
export function timeline(g,c){
 const r=run(c),kb=r.same?'k':'j',X={A:-2.3,B:2.3},Z=i=>-3.8+i*1.65;
 g.label('Thread A',X.A,0,-5.8);g.label('Thread B',X.B,0,-5.8);
 g.link([0,-5.6],[0,2.7],C.grey,.08);
 const dict=g.slab(0,5.5,7.6,2.1,C.pale,.3);
 g.label('shared dict',0,0,3.7);
 const cell=(x,key)=>g.label(key+': empty',x,.4,5.8,'pill off');
 const ka=cell(r.same?0:-1.8,'k'),kbb=r.same?ka:cell(1.8,'j');
 // one instruction, on the next free row of its thread
 const row=(who,i,text,cls,a)=>{
  const col=who==='A'?C.purple:C.cyan,o=g.slab(X[who],Z(i),3.7,1.15,col,.25);
  if(a)g.hop(o);
  g.label(text,X[who],.35,Z(i),'pill '+(cls||''));
  return o;
 };
 // the lock is a gold frame around everything it keeps together
 const held=(who,from,to)=>{const top=Z(from)-.75,end=Z(to)+.75;g.slab(X[who],(top+end)/2,4.1,end-top,C.gold,.12)};
 const check=(key)=>key+' in d? no';
 const events=r.whole?[
  a=>{held('A',0,1);row('A',0,check('k'),'',a);row('B',0,'lock is taken','off',a);return 'A takes the lock and checks. B reaches the lock and has to stop there.'},
  a=>{row('A',1,'d[k] = A','',a);ka.set('k: A','pill green');return 'A stores before anyone else can look, then opens the lock.'},
  a=>{held('B',2,r.same?2:3);row('B',2,r.same?'k in d? yes':check('j'),r.same?'green':'',a);return r.same?'Only now B checks. It finds the key, so it stores nothing.':'Now B checks its own key, which A never touched.'},
  a=>{if(!r.same){row('B',3,'d[j] = B','',a);kbb.set('j: B','pill green');return 'Both keys are stored, but B waited for a key it never shared.'}
   return 'One check saw the other\'s store. The value was written once.'},
 ]:[
  a=>{held('A',0,0);row('A',0,check('k'),'',a);return 'A checks. The lock covers only this one call and then opens.'},
  a=>{held('B',1,1);row('B',1,check(kb),'',a);return r.same?'B checks before A has stored, so B also sees no key.':'B checks its own key.'},
  a=>{held('A',2,2);row('A',2,'d[k] = A','',a);ka.set('k: A','pill green');return 'A stores. B\'s answer is now '+(r.same?'out of date.':'still true: it was about j.')},
  a=>{held('B',3,3);row('B',3,'d['+kb+'] = B',r.double?'bad':'',a);
   if(r.double){ka.set('k: B (A lost)','pill bad');dict.m.color.set(C.red);if(a)g.shake(dict);return 'B stores on the strength of its old check and replaces A\'s value.'}
   kbb.set('j: B','pill green');return 'Both keys are stored. Neither check went stale, and nobody waited.'},
 ];
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.double,
  'Rows run top to bottom in time. A gold frame shows what one lock keeps together.',events,1300);
}
export const miss={
 fix:(s,c)=>run(c).double?'The lock opened between the check and the store, so both workers found the key missing and one value replaced the other.'
  :'The keys are different, so no check could go stale. One lock over both only made worker B wait.',
 break:(s,c)=>{const r=run(c);return r.whole?'The lock covered check and store together, so the second worker could not look until the first had stored.'
  :'The workers used two different keys, so neither value could replace the other one.'},
};
