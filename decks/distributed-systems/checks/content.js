// Every round of every scene question: exactly one right choice, distinct texts, a reason per choice, no fixed answer that wins.
import {rng} from '../../../cards/rng.js';
import {rules,pairs,outcome} from '../classic/logic.js';
import {questions} from '../classic/questions.js';
let bad=0;const fail=(...a)=>{if(bad++<20)console.log('BAD',...a)};
for(const [id,Q] of Object.entries(questions)){
 const N=3000,wins={},seen=new Set(),count=new Set();let longest=0;
 for(let n=0;n<N;n++){const s=rules[id].make(rng(n*7919+13)),q=Q.ask(s),o=q.opts.filter(Boolean),w=o.filter(x=>rules[id].judge(s,x.a).win),all=JSON.stringify([q,Q.idea,Q.real]);
  seen.add(JSON.stringify(s));count.add(o.length);
  if(w.length!==1)fail(id,w.length+' right',JSON.stringify(s));
  if(o.length<3||o.length>5||new Set(o.map(x=>x.t)).size!==o.length)fail(id,'choices',o.map(x=>x.t).join(' | '));
  if(/undefined|null|NaN|\*\*/.test(all)||o.some(x=>!x.e||x.e.length<25))fail(id,'text',all);
  if(w[0]&&o.every(x=>x===w[0]||x.t.length<w[0].t.length))longest++;
  const k=w[0]&&w[0].t;wins[k]=(wins[k]||0)+1}
 const [k,v]=Object.entries(wins).sort((a,b)=>b[1]-a[1])[0];
 console.log(id.padEnd(13),'rounds',String(seen.size).padStart(3),'| choices',[...count].join('/'),'| best fixed answer',(100*v/N).toFixed(0)+'%',k,'| right is longest',(100*longest/N).toFixed(0)+'%');
 if(process.argv[2]===id||process.argv[2]==='show'){const s=rules[id].make(rng(5)),q=Q.ask(s);console.log('\n'+q.q+'\n'+q.opts.filter(Boolean).map(x=>(rules[id].judge(s,x.a).win?'  * ':'    ')+x.t+' -> '+x.e).join('\n')+'\n')}
}
for(const k in pairs){const b=outcome(k),broke=!b[0]&&!b[1];if(broke!==(k==='skew'))fail('pair',k,b)}
// The retry model: every setting of the board against every task.
import {tasks,send,figures} from '../concepts/retry/model.js';
const ats=[];for(let a=1;a<4;a++)for(let b=1;b<4;b++)for(let c=1;c<4;c++)ats.push([a,b,c]);
if(String(send({att:[3,3,3],db:'down',charge:-1}).n)!=='1,3,9,27')fail('27');
for(const [id,t] of Object.entries(tasks)){
 const seen=new Set(),ans=new Set();
 for(let n=0;n<600;n++){
  const s=t.make(rng(n*7919+13)),k=JSON.stringify(s);if(seen.has(k))continue;seen.add(k);
  if(t.solved(s,s))fail(id,'starts solved',k);
  const a=t.answer(s);ans.add(JSON.stringify(a));
  if(!t.solved(s,{...s,...a})||(s.lock>=0&&a.att[s.lock]!==1))fail(id,'answer',k);
  if(/undefined|NaN/.test(t.q(s)+t.why(s)+t.real))fail(id,'text',k);
  if(id!=='find'){const w=ats.filter(x=>s.lock<0||x[s.lock]===1).flatMap(att=>['up','blip','down'].map(db=>t.solved(s,{...s,att,db})));
   if(!w.includes(true)||w.filter(Boolean).length>w.length*.6)fail(id,'too easy or impossible',k)}
  if(process.argv[2]==='show'&&seen.size<3)console.log('\n'+t.q(s)+'\n  '+k+'\n  '+t.why(s));
 }
 console.log('retry/'+id,'rounds',seen.size,'different answers',ans.size);
}
// What the lesson says must be what the model does.
const F=(f,c)=>send({...figures[f],...c});
if(F('one').ok||!F('one',{att:[1,1,2]}).ok)fail('lesson one');
if(F('storm').n[3]!==27||F('storm',{att:[1,1,3]}).n[3]!==3)fail('lesson storm');
if(F('twice').charges!==2||F('twice',{att:[1,1,3]}).charges!==1||!F('twice',{att:[1,1,3]}).ok)fail('lesson twice');
process.exitCode=bad?1:0;
