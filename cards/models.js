// node cards/models.js <deck folder> [concept]: every round of the hands-on models of a deck, without a browser.
// A concept's check.js adds what only it knows: settings(s), every setup the learner can reach in round s,
// and claims, what the lesson says as [text, true or false], computed from the rules in model.js.
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {rng} from './rng.js';
const dir=path.resolve(process.argv[2],'concepts'),only=process.argv[3];
let bad=0;
const fail=(...a)=>{if(bad++<20)console.log('BAD',...a)};
for(const id of fs.readdirSync(dir)){
 const at=f=>path.join(dir,id,f),load=f=>import(pathToFileURL(at(f)).href);
 if(!fs.existsSync(at('check.js'))||(only&&only!==id))continue;
 const M=await load('model.js'),{tasks,figures,button}=M,{settings,claims}=await load('check.js');
 const {exercises}=JSON.parse(fs.readFileSync(at('exercises.json'))),lesson=fs.readFileSync(at('lesson.md'),'utf8');
 const used=new Set([...lesson.matchAll(/\(lab:([a-z0-9-]+)\)/g)].map(m=>m[1]));
 for(const f in figures)if(figures[f].show&&figures[f].show.length!==1)fail(id,f,'a lesson model shows one setting');
 for(const f of used)if(!figures[f])fail(id,'the lesson uses a model that does not exist:',f);
 for(const f in figures)if(!used.has(f))fail(id,'the lesson never shows',f);
 for(const x of exercises)if(x.task&&!tasks[x.task])fail(id,x.id,'no task',x.task);
 for(const t in tasks)if(!exercises.some(x=>x.task===t))fail(id,'no exercise uses task',t);
 if(!button||button.length>24)fail(id,'the button needs a short text');
 if(!claims.length)fail(id,'no claims');
 // The name of a control in a sentence is marked with <kbd>, or it reads as a slip.
 const loose=(where,text,s)=>{if(!M.timeline)return;
  const plain=String(text).replace(/<kbd>.*?<\/kbd>/g,'');
  for(const [,title] of M.settings(s,{}))if(new RegExp('\\b([Ss]et|[Cc]hange|[Cc]hoose|[Rr]aise) '+title.replace(/<[^>]+>|[?]/g,'')+'\\b').test(plain))fail(id,where,'mark the control with <kbd>:',title)};
 for(const f in figures)loose('lesson',lesson.replace(/^!\[.*$/gm,''),figures[f]);
 for(const [text,ok] of claims)if(ok!==true)fail(id,'the model does not do what the lesson says:',text);
 for(const [name,t] of Object.entries(tasks)){
  const seen=new Set(),answers=new Set(),said=new Set();
  for(let n=0;n<400;n++){
   const s=t.make(rng(n*7919+13)),k=JSON.stringify(s);
   if(seen.has(k))continue;
   seen.add(k);
   if(s.show&&s.show.length>2)fail(id,name,'an exercise shows two settings at most',k);
   if(t.solved(s,s))fail(id,name,'starts solved',k);
   const a=t.answer(s),goals=t.goals||[];
   loose(name,t.why(s),s);
   answers.add(JSON.stringify(a));
   if(!t.solved(s,{...s,...a}))fail(id,name,'its answer does not solve it',k);
   if(!goals.every(g=>g.ok({...s,...a})))fail(id,name,'its answer misses a goal',k);
   if(/undefined|NaN|null|—/.test(t.q(s)+t.why(s)+t.real+goals.map(g=>g.t)))fail(id,name,'text',k);
   const all=settings(s),right=all.filter(c=>t.solved(s,{...s,...c})).length;
   // miss[task](s, c) explains one wrong setup. The older layout only has a short label for a run, so it needs one for every wrong setup.
   for(const c of all){const now={...s,...c};if(t.solved(s,now))continue;
    const m=M.miss?.[name]?.(s,now);
    if(!m){if(!M.timeline)fail(id,name,'no text in miss for a wrong setup',JSON.stringify(now));continue}
    said.add(m);if(m.length<40||m.length>190||/undefined|NaN|null|—/.test(m))fail(id,name,'miss needs one or two short sentences:',m)}
   if(!right||right>all.length*.5)fail(id,name,right+' of '+all.length+' setups are right: too easy or impossible',k);
  }
  if(!M.timeline&&said.size<2)fail(id,name,'different mistakes need different texts in miss');
  if(seen.size<2)fail(id,name,'always the same round');
  console.log((id+'/'+name).padEnd(28),'rounds',seen.size,'answers',answers.size);
 }
}
process.exitCode=bad?1:0;
