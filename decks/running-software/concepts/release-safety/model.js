// A new version goes to 3 canary devices first. A gate decides whether everybody else gets it.
// gate: what opens it: 'errors' (no error reported) | 'healthy' (at least 2 of 3 report OK) | 'all' (all 3 report OK).
// bug: 'crash' (two die and can say nothing) | 'error' (two report an error) | 'good' (all fine, one is switched off).
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {brick,page} from '../../../../cards/parts.js';
const REPORTS={crash:['ok','','' ],error:['ok','bad','bad'],good:['ok','ok','']};
export function sim({gate,bug}){
 const reports=REPORTS[bug],ok=reports.filter(v=>v==='ok').length,errors=reports.filter(v=>v==='bad').length;
 const opens=gate==='errors'?!errors:gate==='healthy'?ok>=2:ok===3;
 return {reports,ok,errors,opens,harmed:opens&&bug!=='good',held:!opens&&bug==='good'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>({...c,...s.preset});
export const tasks={
 fix:{
  make(r){const bug=pick(r,['crash','good']),preset={bug};
   return {...preset,preset,task:'fix',gate:bug==='crash'?'errors':'all',show:['gate']}},
  q:s=>'Set one gate for every release. Some releases crash a device so it cannot report. Some are fine, while a device is just switched off. This release is '+(s.bug==='crash'?'a crashing one.':'a fine one.'),
  solved:(s,c)=>sim({gate:c.gate,bug:'crash'}).opens===false&&sim({gate:c.gate,bug:'good'}).opens,
  answer:()=>({gate:'healthy'}),
  why:()=>'Count healthy reports and expect most of them. A crashed device sends no error, and a sleeping one should not block every release.',
  real:'Decide what must be seen before a rollout grows, and treat silence as a warning.'},
 break:{
  make(r){const gate=pick(r,['errors','all']),preset={gate};
   return {...preset,preset,task:'break',bug:gate==='errors'?'error':'crash',show:['bug']}},
  q:s=>s.gate==='errors'?'The gate opens when no error is reported. Choose a bad release that still reaches everybody.'
   :'The gate opens only when all three report OK. Choose a release that it holds back for no good reason.',
  solved:(s,c)=>{const r=sim(at(s,c));return s.preset.gate==='errors'?r.harmed:r.held},
  answer:s=>({bug:s.gate==='errors'?'crash':'good'}),
  why:s=>s.gate==='errors'?'A device that crashed cannot report an error. Zero errors can mean that nobody is left to complain.'
   :'One device was only switched off. A gate that needs every report stops a good release.',
  real:'A silent device must stay in the count, and a rule must still cope with devices that are normally away.'},
};
export const figures={canary:{gate:'errors',bug:'crash',show:['gate']}};
export const button='Release it';
export const settings=s=>shown([
 choices('gate','Gate opens when',{errors:'No errors',healthy:'Most report OK',all:'All report OK'}),
 choices('bug','The release',{good:'Is fine',error:'Shows errors',crash:'Crashes'}),
],s);

// Everybody else at the back, the gate across the middle, the canaries in front.
export function timeline(g,c){
 c={...c,...c.preset};
 const r=sim(c),X=[-2.2,0,2.2];
 g.label('Everyone else',0,0,-8.6);
 g.label('Canary',0,0,6.6);
 const phone=p=>{const o=page(g,0,0,0,C.mist,{w:.55,h:.75,ink:C.dark});p.add(o);o.position.set(.5,.75,.34);return o};
 const device=(x,z)=>{const p=g.person(x,z,C.steel);p.phone=phone(p);return p};
 const rest=[-4.9,-2.7].flatMap(z=>X.map(x=>device(x,z)));
 const canary=X.map(x=>device(x,3.6));
 // the gate: a bar across the road
 brick(g,-3.6,.55,-.2,.35,1.1,.35,C.dark);
 const arm=g.group(-3.6,1,-.2);arm.m=g.mat(C.gold);g.box(arm,7,.28,.24,.07,arm.m,3.5,0,0);
 const get=(p,state)=>{
  p.phone.m.color.set(C.cyan);
  if(state===''){p.m.color.set(C.down);p.rotation.z=.55}
  else if(state==='bad')p.m.color.set(C.red);
 };
 const states=r.reports.map((v,i)=>c.bug==='good'&&v===''?'off':v);
 const ok=c.task?tasks[c.task].solved(c,c):!r.harmed&&!r.held;
 return steps(r,ok,'The new version goes to three canary devices first.',[
  a=>{
   canary.forEach((p,i)=>{
    if(states[i]==='off'){p.m.color.set(C.mist);return}
    get(p,states[i]);if(a)g.hop(p);
   });
   return 'The deploy command succeeds on every canary that is switched on.';
  },
  a=>{
   canary.forEach((p,i)=>{
    const v=r.reports[i];if(!v)return;
    const note=g.disc(X[i],.1,3.6,.42,.18,v==='ok'?C.green:C.red);
    place(g,note,X[i],.1,1.1,a);
   });
   if(c.bug==='crash')return 'One reports OK. Two have crashed and can report nothing.';
   return c.bug==='error'?'One reports OK and two report an error.':'Two report OK. One is switched off and says nothing.';
  },
  a=>{
   if(r.opens){
    if(a)g.tween(500,q=>arm.scale.x=1-q*.9);else arm.scale.x=.1;
    rest.forEach((p,i)=>{get(p,c.bug==='good'?'ok':c.bug==='error'?'bad':i%3?'':'ok');if(c.bug==='good')p.m.color.set(C.green)});
    if(c.bug==='good')return 'The gate opens and everybody gets a version that works.';
    return c.bug==='crash'?'No error was reported, so the gate opened. Now most devices are dead.':'The gate opened and the errors reach everybody.';
   }
   arm.m.color.set(r.held?C.gold:C.green);
   if(r.held)return 'The gate stays shut on a good release, because one device was away.';
   return 'The gate stays shut. Only the canaries were hit.';
  },
 ],1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.gate==='errors'?'A crashed device sends no error report, so this gate opens and the crash reaches everybody.'
  :'A gate that waits for all three also holds every fine release while one device is switched off.',
 break:(s,c)=>{
  if(s.gate==='errors')return c.bug==='error'?'The canaries reported errors, so the gate stayed shut and the others were safe.':'That release is fine, so reaching everybody does no harm.';
  return c.bug==='crash'?'Two canaries crashed, so holding this release back was the right thing.':'Two canaries reported errors, so holding this release back was the right thing.';
 },
};
