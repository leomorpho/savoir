// The health check model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
export const DB=3;
// check: on (does it answer?) | work (can it do its own work?) | db (and does the database answer?)
// broken: -1 nothing, 0 to 2 that server is stuck, 3 the shared database
export function visit({check,broken}){
 const passes=[0,1,2].map(i=>check==='on'||(broken!==i&&!(check==='db'&&broken===DB)));
 const up=[0,1,2].filter(i=>passes[i]);
 // six visitors in turn; every second one wants a page that needs the database
 const pages=[0,1,2,3,4,5].map(n=>{const db=n%2===1,at=up.length?up[(n>>1)%up.length]:-1;
  return {db,at,ok:at>=0&&at!==broken&&!(db&&broken===DB)}});
 return {passes,up,pages,loaded:pages.filter(p=>p.ok).length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)],NAMES=['A','B','C'];
export const tasks={
 fix:{
  make(r){const stuck=pick(r,[0,1,2]);return {stuck,check:pick(r,['on','db']),broken:pick(r,[-1,stuck,DB])}},
  q:()=>'Choose what the health check asks, so that:',
  goals:[
   {t:'a stuck server gets no visitors',ok:c=>[0,1,2].every(i=>!visit({...c,broken:i}).up.includes(i))},
   {t:'when the database is down, help pages still load',ok:c=>visit({...c,broken:DB}).pages.every(p=>p.db||p.ok)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({check:'work',broken:s.broken<0?DB:s.broken}),
  why:()=>'“Are you on?” lets a stuck server pass. Asking about the database too fails every server at once. “Can you work?” fails only a server whose own fault another server does not share.',
  real:'Balancers and cluster managers remove whatever fails the check. Keep shared services out of it and watch them with alerts instead.'},
 wrong:{
  make(r){const kind=pick(r,['all','stuck']),stuck=pick(r,[0,1,2]);return {kind,stuck,check:'work',broken:-1}},
  q:s=>s.kind==='all'?'Break one thing and change the check, so that not even a help page loads.':'Break one thing and change the check, so that visitors keep being sent to a broken server.',
  solved:(s,c)=>{const r=visit(c);return s.kind==='all'?c.broken===DB&&!r.loaded:c.broken>=0&&c.broken<DB&&r.up.includes(c.broken)},
  answer:s=>s.kind==='all'?{check:'db',broken:DB}:{check:'on',broken:s.stuck},
  why:s=>s.kind==='all'?'Every server shares the database, so all of them fail the check together. Nothing is left to send even a help page to, although the servers themselves work.':'The check only asks whether the server answers. A stuck server still says yes, so it keeps getting visitors and failing them.',
  real:'Some balancers send traffic anyway when every server fails the check. Do not count on it: it also sends visitors to the broken ones.'},
};
export const figures={
 deep:{check:'db',broken:DB,stuck:0},
 shallow:{check:'on',broken:1,stuck:1},
};
export const button='Check, then visit';
import {steps,choices,place} from '../../../../cards/steps.js';
import {database,page} from '../../../../cards/parts.js';
export const settings=()=>[
 choices('check','Probe',{on:'Ping',work:'Local work',db:'Include DB'}),
 ['broken','Failure',[[-1,'None'],[0,'Server 1'],[1,'Server 2'],[2,'Server 3'],[DB,'Database']]]
];
export function timeline(g,c){
 const r=visit(c),x=i=>(i-1)*3.6,db=database(g,0,-3.1,c.broken===DB?C.red:C.sky);
 g.label('Database',3.3,0,-3.1);
 const machines=r.passes.map((pass,i)=>{
  g.link([0,-3.1],[x(i),.3]);
  g.label(String(i+1),x(i),0,1.65,'id');
  return g.rack(x(i),.3,i===c.broken?C.red:C.blue);
 });
 const events=[()=>{
  machines.forEach((m,i)=>{m.lamp(r.passes[i]?'ok':'bad');if(!r.passes[i])m.face.color.set(C.off)});
  return r.up.length+' servers pass. Every second request needs the database.';
 }];
 r.pages.forEach((p,i)=>events.push(a=>{
  const doc=page(g,p.at<0?0:x(p.at),1,.3,p.ok?C.green:C.red);
  place(g,doc,(i-2.5)*1.68,.72,4,a);
  if(a&&p.db&&p.at>=0)g.hop(db);
  return (p.db?'Database page':'Local page')+(p.at<0?' has no server.':' on server '+(p.at+1)+(p.ok?' loads.':' fails.'));
 }));
 const stuck=r.up.includes(c.broken);
 events.push(()=>r.loaded+' of 6 pages loaded. '+(!r.up.length?'The shared failure removed even the local pages.':stuck?'The probe let a stuck server through.':c.broken===DB?'Local pages still work.':'All routed servers can do their own work.'));
 return steps(r,!!r.up.length&&!stuck,'Three servers share one database. Which pages will still load?',events,600);
}
