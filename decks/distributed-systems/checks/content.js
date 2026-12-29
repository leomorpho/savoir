// Every round of every scene question: exactly one right choice, distinct texts, a reason per choice, no fixed answer that wins.
import {rng} from '../../../cards/rng.js';
import {rules} from '../classic/logic.js';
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
process.exitCode=bad?1:0;
