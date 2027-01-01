// A request must pass every gate. grants: how many grants allow this action. limit: does the permission boundary
// include the action. deny: does a deny rule match it. A boundary grants nothing, and no grant beats a matching deny.
import {C} from '../../../../cards/stage.js';
import {steps,toggle,shown,place} from '../../../../cards/steps.js';
import {page,padlock,cross,brick} from '../../../../cards/parts.js';
export function judge({grants,limit,deny}){
 const open={grant:grants>0,limit,deny:!deny};
 const stop=!open.grant?'grant':!open.limit?'limit':!open.deny?'deny':null;
 return {open,stop,allowed:!stop};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// The fix round: what is in the way, and the smallest change that removes it.
const HAD={deny:{grants:1,deny:true},grant:{grants:0,deny:false},both:{grants:0,deny:true}};
export const tasks={
 fix:{
  make(r){const why=pick(r,['deny','grant','both']),h=HAD[why];return {task:'fix',why,grants:h.grants,deny:h.deny,limit:true,drop:false,show:['grants','drop']}},
  q:s=>({deny:'A delete is refused. A grant allows it, but a deny rule forbids deleting here.',
   grant:'A delete is refused. No grant allows it. The only deny rule is about another folder.',
   both:'A delete is refused. No grant allows it, and a deny rule forbids deleting here.'})[s.why]+' Make only the changes that are needed:',
  goals:[
   {t:'the delete goes through',ok:c=>judge(real(c)).allowed},
   {t:'no grant is added that is not needed',ok:c=>c.grants<=1},
   {t:'the deny rule is narrowed only if it blocks this delete',ok:c=>!c.drop||HAD[c.why].deny}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({grants:1,drop:HAD[s.why].deny}),
  why:s=>({deny:'The grant is already there. Only narrowing the deny rule, so that it no longer matches this delete, changes the outcome.',
   grant:'Only the grant is missing. The deny rule does not match this delete, so removing it changes nothing here and opens other things.',
   both:'Two things block the delete: no grant, and a matching deny rule. Each needs its own fix.'})[s.why],
  real:'A missing grant and a matching deny both refuse a request. Find which one it is before you change anything.'},
 cap:{
  make(r){const want=pick(r,['nogrant','nolimit','pass']);
   const start={nogrant:{grants:1,limit:true},nolimit:{grants:1,limit:true},pass:{grants:0,limit:false}}[want];
   return {task:'cap',want,...start,deny:false,show:['grants','limit']}},
  q:s=>'No deny rule matches. '+({nogrant:'Make a write fail although the limit permits writing.',nolimit:'Make a write fail although a grant allows writing.',pass:'Make a write go through.'})[s.want],
  solved:(s,c)=>s.want==='pass'?c.grants===1&&c.limit:s.want==='nogrant'?c.grants===0&&c.limit:c.grants===1&&!c.limit,
  answer:s=>({nogrant:{grants:0,limit:true},nolimit:{grants:1,limit:false},pass:{grants:1,limit:true}})[s.want],
  why:s=>({nogrant:'A limit only caps what grants can give. Without a grant there is nothing to cap, so the write is refused.',
   nolimit:'The grant allows writing, but the limit does not include it. A grant works only inside the limit.',
   pass:'It takes both: a grant that allows writing, and a limit that includes writing.'})[s.want],
  real:'A boundary, or an organisation limit, is a ceiling. Raising it gives nobody anything until there is also a grant.'},
};
// drop: the learner narrows the deny rule, so that it no longer matches this delete
function real(c){return c.task==='fix'?{...c,deny:HAD[c.why].deny&&!c.drop}:c}
export const figures={stack:{grants:1,limit:true,deny:true,show:['grants']}};
export const button='Send the request';
export const settings=s=>shown([
 ['grants','Grants',s.task==='cap'?[[0,'None'],[1,'One']]:[[0,'None'],[1,'One'],[3,'Three']]],
 toggle('drop','Deny rule','Keep','Narrow'),
 toggle('limit','Limit','Read only','Read, write')
],s);

export function timeline(g,c){
 const write=c.task==='cap',now=real(c),r=judge(now);
 const gates=write?[['grant','Grant',2.4],['limit','Limit',-1.6]]:[['grant','Grant',3],['limit','Limit',0],['deny','Deny',-3]];
 // the archive at the back
 const box=brick(g,0,.9,-5.6,3,1.8,1.2,C.wood);
 for(const y of [.45,-.35])g.box(box,2.5,.6,.1,.04,g.mat(C.white),0,y,.62),g.box(box,.7,.12,.1,.04,g.mat(C.dark),0,y,.72);
 g.label('Archive',-3.2,0,-5.6);
 const arms={},posts={};
 for(const [id,name,z] of gates){
  for(const x of [-1.6,1.6])brick(g,x,.55,z,.28,1.1,.28,C.steel);
  const hinge=g.group(-1.6,.95,z+.2);hinge.m=g.mat(C.white);g.box(hinge,3.2,.24,.14,.05,hinge.m,1.6,0,0);
  for(const x of [.8,1.6,2.4])g.box(hinge,.3,.26,.16,.03,g.mat(C.dark),x,0,0);
  arms[id]=hinge;
  g.label(name,-3.3,.5,z);
 }
 // what each gate reads
 const zg=gates[0][2];
 for(let i=0;i<now.grants;i++)page(g,2.55+i*.62,.55,zg,C.green,{w:.5,h:.8,ink:C.dark});
 if(!write&&now.deny)padlock(g,2.55,0,gates[2][2],C.red);
 const who=g.person(0,6,C.blue);
 const slip=page(g,.62,.9,6.2,C.white,{w:.55,h:.7,ink:C.dark});
 const go=(z,a)=>{place(g,who,0,0,z,a);place(g,slip,.62,.9,z+.2,a)};
 const lift=(id,a)=>{
  const h=arms[id];h.m.color.set(C.green);
  const to=1.45;if(a)g.tween(400,q=>h.rotation.z=to*q);else h.rotation.z=to;
 };
 const act=write?'write':'delete';
 const first=c.task==='fix'?'A delete request. Watch which gate stays shut after your changes.'
  :'A '+act+' request must pass every gate. Watch which one stays shut.';
 const ok=c.task?tasks[c.task].solved(c,c):r.allowed;
 const count=now.grants===0?'No grant':now.grants===1?'One grant':now.grants+' grants';
 return steps(r,ok,first,[
  a=>{
   for(const [id] of gates)if(r.open[id])lift(id,a);else{arms[id].m.color.set(C.red);if(a)g.shake(arms[id])}
   const bits=[count+' for '+act];
   bits.push(now.limit?'the limit includes it':'the limit does not include it');
   if(!write)bits.push(now.deny?'a deny rule matches':'no deny rule matches');
   return bits.join(', ')+'.';
  },
  a=>{
   const at=r.stop?gates.find(x=>x[0]===r.stop)[2]+1.1:-4.1;
   go(at,a);
   if(r.stop){who.m.color.set(C.red);return 'The request stops at the first shut gate.'}
   who.m.color.set(C.green);return 'Every gate is open, so the request reaches the archive.';
  },
  a=>{
   if(r.stop){
    if(a)g.shake(who);
    if(r.stop==='grant')return 'Refused: no grant. A limit that includes '+act+' gives nothing on its own.';
    if(r.stop==='limit')return 'Refused: the limit leaves out '+(write?'writing':'deleting')+', so the grant does not count.';
    return now.grants>1?'Refused. '+now.grants+' grants are no stronger than one against a matching deny.':'Refused. A grant does not override a matching deny rule.';
   }
   if(write){const p=page(g,.9,2.45,-5.5,C.green,{w:.8,h:.9,ink:C.dark});if(a)g.hop(p);return 'Allowed: a grant gives writing, and the limit includes it.'}
   const x=cross(g,0,2.2,-5.4,1.6);if(a)g.hop(x);
   return 'Allowed: the archive is deleted.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  const had=HAD[s.why],now=real(c),r=judge(now);
  if(r.stop==='grant')return 'No grant allows the delete, so it is refused whatever happens to the deny rule.';
  if(r.stop==='deny')return 'The deny rule still matches the delete. Where it matches, no number of grants gets past it.';
  if(c.drop&&!had.deny)return 'The delete goes through, but that deny rule never blocked it. Narrowing it only opened something else.';
  return 'The delete goes through, but the extra grants were not needed. Each one is authority someone could misuse.';
 },
 cap:(s,c)=>{
  const r=judge(c);
  if(s.want==='pass')return r.stop==='grant'?'No grant allows writing. A limit that includes writing gives nothing by itself.':'The limit leaves writing out, so the grant for it does not count.';
  if(r.allowed)return 'With a grant and a limit that includes writing, the write goes through.';
  return s.want==='nogrant'?'The write fails, but the limit does not permit writing here. The question asked for a limit that does.':'The write fails, but no grant allows writing. The question asked for a grant that does.';
 },
};
