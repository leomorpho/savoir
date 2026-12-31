// Six requests reach a server. Those from one version of an app never finish. What do the records say afterwards?
// keep: 'count' two totals, started and done. 'finish' a record when a request finishes. 'try' a record for every attempt.
// bad: which app's requests hang, 'new' or 'old'.
import {C} from '../../../../cards/stage.js';
export function records(c){
 return {seen:c.keep!=='finish',which:c.keep==='try',kept:c.keep==='try'?6:c.keep==='finish'?4:0};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const told=s=>'Some requests from the '+(s.bad||'new')+' app never finish. You only find out later.';
export const tasks={
 fix:{
  make(r){return {task:'fix',bad:pick(r,['new','old']),keep:pick(r,['count','finish']),show:['keep']}},
  q:s=>told(s)+' Choose what to keep, so that the records show which app is stuck.',
  solved:(s,c)=>records(c).which,
  answer:()=>({keep:'try'}),
  why:()=>'<kbd>Keep</kbd> at <kbd>Each try</kbd> writes a record when a request starts, with its app. Those with no end are the stuck ones.',
  real:'Record the start of an attempt and its context, not only success, and keep the fields a later question may need.'},
 break:{
  make(r){const aim=pick(r,['blind','count']);return {task:'break',aim,bad:pick(r,['new','old']),keep:'try',show:['keep']}},
  q:s=>told(s)+(s.aim==='blind'?' Make the records look as if every request succeeded.':' Let the records show that something is missing, but not from which app.'),
  solved:(s,c)=>s.aim==='blind'?!records(c).seen:records(c).seen&&!records(c).which,
  answer:s=>({keep:s.aim==='blind'?'finish':'count'}),
  why:s=>s.aim==='blind'?'With <kbd>Keep</kbd> at <kbd>On finish</kbd>, a request that never finishes leaves no record at all.'
   :'With <kbd>Keep</kbd> at <kbd>Count</kbd>, the totals differ, but they forgot which request came from which app.',
  real:'A total answers the question it was built for. It cannot give back a detail it never kept.'},
};
export const figures={keep:{keep:'count',bad:'new',show:['keep']}};
export const button='Send the requests';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('keep','Keep',{count:'Count',finish:'On finish',try:'Each try'})],s);

// Back: the server. Middle: the requests, coloured by app. Front: what was kept, and the person who reads it.
export function timeline(g,c){
 const r=records(c),bad=c.bad||'new',COL={old:C.cyan,new:C.purple},other=bad==='new'?'old':'new';
 const apps=[other,bad,other,other,bad,other],X=i=>-3.6+i*1.44,KEPT=2.2;
 g.slab(0,-4.6,7.8,1.2,C.sky,.6);
 g.person(0,-6,C.blue);
 for(const [name,x] of [['old',-2.6],['new',2.6]]){g.ball(x-1,.3,7.2,COL[name],.32);g.label((name==='old'?'Old':'New')+' app',x+.45,.3,7.2)}
 g.slab(0,KEPT,8.4,1.6,C.pale,.25);
 if(c.keep!=='count')g.label('Records',-3.4,0,KEPT+1.7);
 const asker=g.person(0,5,C.steel);
 const asks=apps.map((a,i)=>g.person(X(i),-2.1,COL[a]));
 const coins=(x,n)=>{for(let k=0;k<n;k++)g.disc(x,.25+k*.24,KEPT,.55,.2,C.grey)};
 const card=(i,a)=>{const s=page(g,X(i),1,-2.1,COL[apps[i]],{w:.9,h:1.2,ink:C.dark});place(g,s,X(i),.85,KEPT,a);return s};
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.which,'Six requests arrive from two apps. Watch what gets written down.',[
  a=>{
   apps.forEach((app,i)=>{if(app===bad){place(g,asks[i],X(i),0,-3.2,a);return}g.remove(asks[i]);if(c.keep!=='count')card(i,a)});
   if(c.keep==='try')apps.forEach((app,i)=>{if(app===bad)card(i,a)});
   if(c.keep==='count'){coins(.2,6);coins(2,4);g.label('6 in',.2,2.4,KEPT);g.label('4 done',2.3,2,KEPT)}
   return c.keep==='count'?'Four finish. Only two totals are kept.':c.keep==='finish'?'Four finish, and each leaves a record.':'Every request leaves a record as it starts.';
  },
  a=>{
   apps.forEach((app,i)=>{if(app===bad&&a)g.shake(asks[i])});
   if(c.keep==='try')apps.forEach((app,i)=>{if(app===bad)cross(g,X(i),1.9,KEPT,.8)});
   return 'Two requests from the '+bad+' app hang and never finish.';
  },
  a=>{
   asker.m.color.set(r.which?C.green:C.red);if(a)g.shake(asker);
   if(r.which)return 'Two records have no end, both from the '+bad+' app. Found it.';
   return c.keep==='count'?'Two are missing, but from which app? The totals cannot say.':'Every record is a success. The stuck requests left no trace.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>({count:'The two totals show that requests went missing, but no record says which app sent them.',
  finish:'Records written only on success leave out the very requests that hang, so everything looks healthy.'})[c.keep]||'',
 break:(s,c)=>s.aim==='blind'
  ?'These records still show that two requests did not finish. Think of records that only success can write.'
  :c.keep==='try'?'Every attempt was recorded with its app, so the records say exactly which app is stuck.':'These records do not show that anything is missing at all.',
};
