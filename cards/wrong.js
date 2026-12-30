// node cards/wrong.js <deck folder> <concept>: every wrong setup a learner can hand in, as JSON [{task, s, c, goal}]. play.py asks the model for a reason for each.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {rng} from './rng.js';
const load=f=>import(pathToFileURL(path.resolve(process.argv[2],'concepts',process.argv[3],f)).href);
const {tasks,miss={}}=await load('model.js'),{settings}=await load('check.js'),out=[];
for(const [task,t] of Object.entries(tasks)){
 const seen=new Set();
 for(let n=0;n<400&&seen.size<40;n++){
  const s=t.make(rng(n*7919+13)),k=JSON.stringify(s);
  if(seen.has(k))continue;
  seen.add(k);
  for(const c of settings(s)){const all={...s,...c};if(!t.solved(s,all))out.push({task,s,c,miss:miss[task]?.(s,all)||'',goal:(t.goals||[]).some(g=>!g.ok(all))})}
 }
}
fs.writeSync(1,JSON.stringify(out));
