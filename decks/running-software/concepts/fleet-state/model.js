// An operator asks a remote machine to move from version 1 to version 2, and reads what comes back.
// fix task: evidence is what arrived, verdict is what the learner concludes. Otherwise: truth is what the machine really does,
// report says whether its next report arrives. kind 'v1': the last report says v1 (old news). kind 'good': it said v2, healthy.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {brick,page,flag,padlock,cross} from '../../../../cards/parts.js';
export const EVIDENCE={
 stale:{q:'The only report is from 09:00, before your request at 10:00. It says version 1.',is:'unknown',shows:'09:00 says v1'},
 signed:{q:'At 10:05 the machine answers a signed challenge: it holds its secret key. No version is reported.',is:'unknown',shows:'10:05 key proof'},
 back:{q:'At 10:05 a fresh report says: trial of version 2 failed, back on version 1.',is:'failed',shows:'10:05 back on v1'},
 good:{q:'At 10:05 a fresh report says: version 2 is running and its health checks pass.',is:'updated',shows:'10:05 v2 healthy'},
};
export function dashboard(c){
 const k={...c,...c.preset},good=k.kind==='good';
 const old=good?'v2 healthy':'v1';
 const fresh=good?(k.truth==='bad'?'broken':'v2 healthy'):(k.truth==='new'?'v2':'v1');
 const shows=k.report==='lost'?old:fresh;
 // misleading: the screen says one thing and the machine does another
 const wrong=shows!==fresh;
 return {shows,fresh,wrong};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const evidence=pick(r,Object.keys(EVIDENCE)),preset={evidence};
   return {task:'fix',evidence,preset,verdict:EVIDENCE[evidence].is==='updated'?'failed':'updated',show:['verdict']}},
  q:s=>EVIDENCE[s.evidence].q+' What do you know about the update?',
  solved:(s,c)=>c.verdict===EVIDENCE[s.evidence].is,
  answer:s=>({verdict:EVIDENCE[s.evidence].is}),
  why:s=>({stale:'The report is older than the request, so it says nothing about the result.',
   signed:'A signed answer shows the key was used. It does not show which software runs or whether it works.',
   back:'A report from after the request, saying the trial failed, is fresh evidence that version 2 is not running.',
   good:'The report is newer than the request and includes passing health checks, so it confirms the update for that moment.'})[s.evidence],
  real:'Keep what you asked for apart from what the machine last reported, and check the age of each report.'},
 break:{
  make(r){const kind=pick(r,['v1','good']),preset={kind};
   return {task:'break',kind,preset,truth:kind==='good'?'ok':'old',report:'arrives',show:['truth','report']}},
  q:s=>s.kind==='v1'?'The dashboard shows version 1. Make it show version 1 while the machine really runs version 2.'
   :'The dashboard last showed version 2, healthy. Make it keep showing that while the machine is broken.',
  solved:(s,c)=>{const k={...c,...s.preset};return k.report==='lost'&&k.truth===(s.kind==='good'?'bad':'new')},
  answer:s=>({truth:s.kind==='good'?'bad':'new',report:'lost'}),
  why:s=>s.kind==='v1'?'The update worked, but the new report never arrived, so the screen still shows the old version.':'The machine broke after its last report. With no new report, the screen keeps the good news.',
  real:'Expect a check-in from every machine and raise an alarm when it is late.'},
};
export const figures={unseen:{kind:'v1',truth:'new',report:'lost',show:['truth']}};
export const button='Send the update';
export const settings=s=>shown([
 ['verdict','Your verdict',[['updated','Updated'],['failed','Failed'],['unknown','Not known']]],
 ['truth','Machine',(s.kind==='good'||s.preset?.kind==='good')?[['ok','Healthy'],['bad','Breaks']]:[['old','Rolled back'],['new','Updated']]],
 ['report','Next report',[['arrives','Arrives'],['lost','Lost']]],
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const DZ=-4,BZ=3.6;
 const machine=g.rack(0,DZ,C.steel,{n:2,w:2.6});
 g.label('Machine',-3,0,DZ);
 g.slab(0,BZ,5.4,2.6,C.pale,.3);
 let sent;const parcel=(a)=>{const p=sent=brick(g,a?0:0,.8,a?BZ:DZ+1.6,.9,.6,.7,C.wood);place(g,p,0,.8,DZ+1.6,a);return p};
 const report=(a,col,from=DZ+1.4)=>{const p=page(g,0,1,a?from:BZ,col,{w:1.5,h:1.5,ink:C.dark});place(g,p,0,1,BZ,a);return p};
 if(c.task==='fix'){
  const e=EVIDENCE[c.evidence],want=c.verdict;
  const stale=c.evidence==='stale';
  let shot;
  if(stale)page(g,0,1,BZ,C.grey,{w:1.5,h:1.5,ink:C.dark});
  const text=g.label('Dashboard: '+(stale?e.shows:'no report yet'),0,0,6.3);
  const ok=tasks.fix.solved(c,c),colour={updated:C.green,failed:C.red,unknown:C.white}[want];
  return steps({ok},ok,'You send the update at 10:00. Judge what really happened from what comes back.',[
   a=>{parcel(a);return 'The request for version 2 leaves at 10:00.'},
   a=>{g.remove(sent);
    if(stale){return 'Nothing new comes back. The screen still holds the report from 09:00.'}
    shot=report(a,c.evidence==='signed'?C.sky:c.evidence==='back'?C.red:C.green);
    if(c.evidence==='signed')padlock(g,1.6,.35,BZ,C.gold);
    text.set('Dashboard: '+e.shows);
    return c.evidence==='signed'?'An answer signed with the machine’s key arrives. It names no version.':'A report from after the request arrives.';
   },
   a=>{const f=flag(g,2.3,BZ-.5,colour,.3);if(a)g.hop(f);
    return ok?(want==='unknown'?'Right: nothing here shows what the machine runs now.':want==='failed'?'Right: fresh evidence shows version 2 is not running.':'Right: fresh evidence shows version 2 works.')
     :e.is==='unknown'?'The evidence cannot show that. Nothing here tells what runs now.':'The fresh report does say what happened: '+(e.is==='failed'?'version 2 was rolled back.':'version 2 is healthy.')},
  ],1300);
 }
 const good=c.kind==='good',r=dashboard(c);
 const old=page(g,0,1,BZ,good?C.green:C.grey,{w:1.5,h:1.5,ink:C.dark});
 const text=g.label('Dashboard: '+(good?'v2 healthy':'v1'),0,0,6.3);
 const task=tasks[c.task],ok=task?task.solved(c,c):!r.wrong;
 const runs=g.label(good?'Runs v2':'Runs v1',3,0,DZ);
 return steps(r,ok,good?'The last report said version 2 is healthy. Watch what the screen says afterwards.':'You ask for version 2. Watch the screen and what the machine really does.',[
  a=>{
   if(good){return 'Time passes. The next check-in is due.'}
   parcel(a);return 'The request for version 2 reaches the machine.';
  },
  a=>{
   if(good){if(c.truth==='bad'){machine.lamp('bad');machine.face.color.set(C.red);if(a)g.shake(machine);cross(g,0,2.2,DZ,1.6);runs.set('Broken');return 'The machine breaks.'}
    machine.face.color.set(C.green);return 'The machine keeps working well.'}
   g.remove(sent);
   if(c.truth==='new'){machine.face.color.set(C.green);runs.set('Runs v2');return 'The machine starts version 2, and it works.'}
   machine.face.color.set(C.gold);runs.set('Runs v1');return 'The trial of version 2 fails. The machine goes back to version 1.';
  },
  a=>{
   if(c.report==='lost'){const p=page(g,0,.8,-.3,C.white,{w:1.1,h:1.2,ink:C.dark});cross(g,0,1.7,-.3,1.1);if(a)g.shake(p);
    return 'The next report is lost. The screen still shows '+(good?'version 2, healthy':'version 1')+'.'+(r.wrong?' It is wrong.':' It happens to be right.')}
   g.remove(old);report(a,r.fresh==='broken'?C.red:C.green);text.set('Dashboard: '+r.fresh);
   return 'A fresh report arrives. The screen now matches the machine.';
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>{const e=EVIDENCE[s.evidence];if(c.verdict===e.is)return '';
  return ({stale:'A report from before the request cannot say how it went. The update may have worked or failed.',
   signed:'A signed answer only shows that the key was used. Broken or wrong software could still use it.',
   back:'A report from after the request says the trial failed, so this is known: version 2 is not running.',
   good:'A report from after the request shows version 2 running with passing checks, so this is known.'})[s.evidence]},
 break:(s,c)=>{const k={...c,...s.preset};if(tasks.break.solved(s,k))return '';
  return k.report==='arrives'?'The new report arrived, so the screen shows what the machine really does.':s.kind==='good'?'The report was lost, but the machine is still healthy, so the old news is still true.':'The report was lost, but the machine went back to version 1, so the old screen is still right.'},
};
