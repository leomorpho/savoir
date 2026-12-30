// The health check model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,page} from '../../../../cards/parts.js';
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
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const failure=c=>c.fault??c.broken;
const faultText=c=>failure(c)===DB?'The shared database is down.':'Server '+(failure(c)+1)+' is stuck but still answers Ping.';
export const tasks={
 fix:{
  make:r=>({task:'fix',check:pick(r,['on','db']),fault:pick(r,[0,1,2,DB]),show:['check']}),
  q:s=>faultText(s)+' Choose a Probe that meets both goals.',
  goals:[
   {t:'a stuck server gets no visitors',ok:c=>[0,1,2].every(i=>!visit({...c,broken:i}).up.includes(i))},
   {t:'when the database is down, help pages still load',ok:c=>visit({...c,broken:DB}).pages.every(p=>p.db||p.ok)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({check:'work'}),
  why:()=>'<kbd>Ping</kbd> lets a stuck server pass. <kbd>Include DB</kbd> removes all servers in a database outage. <kbd>Local work</kbd> removes a server only when its own work fails.',
  real:'A load balancer sends traffic only to servers that pass its check in this setup. Watch shared services with alerts of their own.'},
 wrong:{
  make(r){return {task:'wrong',fault:r()<.5?DB:pick(r,[0,1,2]),check:'work',show:['check']}},
  q:s=>faultText(s)+' '+(s.fault===DB?'Choose a Probe that stops even help pages from loading.':'Choose a Probe that keeps sending visitors to the stuck server.'),
  solved:(s,c)=>{const r=visit({...c,broken:s.fault});return s.fault===DB?!r.loaded:r.up.includes(s.fault)},
  answer:s=>({check:s.fault===DB?'db':'on'}),
  why:s=>s.fault===DB?'<kbd>Include DB</kbd> fails all three servers together. Even help pages have nowhere to go.':'<kbd>Ping</kbd> only asks for a reply. The stuck server can still reply, so visitors keep going there and their pages fail.',
  real:'Some balancers send traffic anyway when every server fails the check. Do not count on it: it also sends visitors to the broken ones.'},
};
export const figures={
 deep:{check:'db',broken:DB,show:['check']},
 shallow:{check:'on',broken:1,show:['check']},
};
export const button='Check, then visit';
export const settings=s=>shown([
 choices('check','Probe',{on:'Ping',work:'Local work',db:'Include DB'}),
 ['broken','Failure',[[-1,'None'],[0,'Server 1'],[1,'Server 2'],[2,'Server 3'],[DB,'Database']]]
],s);
export function timeline(g,c){
 const broken=failure(c),r=visit({...c,broken}),x=i=>(i-1)*3.6,db=database(g,0,-3.1,broken===DB?C.red:C.sky);
 g.label('Database',3.3,0,-3.1);
 const machines=r.passes.map((pass,i)=>{
  g.link([0,-3.1],[x(i),.3]);
  g.label(String(i+1),x(i),0,1.65,'id');
  return g.rack(x(i),.3,i===broken?C.red:C.blue);
 });
 const events=[()=>{
  machines.forEach((m,i)=>{m.lamp(r.passes[i]?'ok':'bad');if(!r.passes[i])m.face.color.set(C.off)});
  return r.up.length+' servers pass. Every second request needs the database.';
 }];
 r.pages.forEach((p,i)=>events.push(a=>{
  const doc=page(g,p.at<0?0:x(p.at),1,.3,p.ok?C.green:C.red);
  place(g,doc,(i-2.5)*1.68,.72,4,a);
  if(a&&p.db&&p.at>=0)g.hop(db);
  return (p.db?'Database page':'Help page')+(p.at<0?' has no server.':' on server '+(p.at+1)+(p.ok?' loads.':' fails.'));
 }));
 const stuck=r.up.includes(broken);
 events.push(()=>{
  const count=r.loaded+' of 6 pages loaded. ';
  if(!r.up.length)return count+'The database outage took out every server.';
  if(stuck)return count+'The stuck server passed Ping and still got visitors.';
  if(c.task==='fix'&&c.check==='on')return count+'Ping would still let a stuck server pass.';
  if(c.task==='fix'&&c.check==='db')return count+'Include DB would remove every server if the database went down.';
  return count+(broken===DB?'All help pages still work.':'Only the stuck server was removed.');
 });
 const first=faultText(c)+(broken===DB?' Help pages need no database.':' Will visitors still go there?');
 const ok=c.task==='fix'?tasks.fix.solved(c,c):!c.task&&!!r.up.length&&!stuck;
 return steps(r,ok,first,events,600);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 wrong:(s,c)=>s.fault===DB?(c.check==='on'?'Ping only asks each server for a reply':'Local work does not ask the database')+', so all three servers still pass. Help pages keep loading on them.'
  :c.check==='work'?'Local work notices that the stuck server cannot do its job and removes it, so no visitor is sent there.'
  :'The stuck server fails this fuller check too, so it is removed and no visitor is sent to it.',
};
