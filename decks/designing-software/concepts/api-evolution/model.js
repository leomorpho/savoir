// Migration changes each caller's route; a notice alone changes neither route.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';
export function retire({move}){
 const moved=[move==='web'||move==='both',move==='batch'||move==='both'];
 return {moved,failed:moved.map(v=>!v),safe:moved.every(Boolean)};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',batch:pick(r,['Payroll','Invoices']),move:pick(r,['web','batch']),show:['move']}),
  q:s=>'The replacement is open and the old API is being removed. The Web app and '+s.batch+' still use it. Keep both working.',
  solved:(s,c)=>retire(c).safe,
  answer:()=>({move:'both'}),
  why:()=>'Both callers must move before the old contract disappears; opening the replacement and posting a notice moves neither.',
  real:'Include scheduled jobs and infrequent clients when checking whether an old contract is still needed.'},
 break:{
  make:r=>({task:'break',batch:pick(r,['Payroll','Invoices']),keep:pick(r,[0,1]),move:'both',show:['move']}),
  q:s=>'Remove the old API so that '+(s.keep===0?'the Web app keeps working but '+s.batch+' fails.':s.batch+' keeps working but the Web app fails.'),
  solved:(s,c)=>{const r=retire(c);return r.moved[s.keep]&&r.failed[1-s.keep]},
  answer:s=>({move:s.keep===0?'web':'batch'}),
  why:s=>'Only '+(s.keep===0?'the Web app moves. '+s.batch:s.batch+' moves. The Web app')+' still calls the old API, which no longer exists.',
  real:'A busy new endpoint says nothing about the old endpoint’s remaining callers.'},
};
export const figures={doors:{move:'web',batch:'Payroll',show:['move']}};
export const button='Remove old API';
export const settings=s=>shown([
 choices('move','Migrate first',{web:'Web app',batch:s.batch,both:'Both callers'})
],s);
function door(g,x){
 const o=g.group(x,0,-3.3),m=g.mat(C.steel);
 g.box(o,.22,2.4,.35,.04,m,-.95,1.2,0);g.box(o,.22,2.4,.35,.04,m,.95,1.2,0);
 g.box(o,2.1,.24,.35,.04,m,0,2.4,0);
 return o;
}
export function timeline(g,c){
 const r=retire(c),X=[-2.3,2.3],Z=[1.3,4.7];
 X.forEach(x=>door(g,x));
 g.label('Old API',-4.2,0,-1.8);g.label('New API',4.2,0,-1.8);
 g.label('Web app',-4,0,Z[0]+.4);g.label(c.batch,-4,0,Z[1]+.4);
 const people=Z.map(z=>g.person(X[0],z,C.blue));
 const parcels=Z.map(z=>brick(g,X[0]+.7,.45,z+.6,.65,.65,.65,C.wood));
 const ok=c.task?tasks[c.task].solved(c,c):r.safe;
 return steps(r,ok,'The new API is open; a notice has not changed either caller’s route.',[
  a=>{
   people.forEach((p,i)=>{if(r.moved[i]){place(g,p,X[1],0,Z[i],a);place(g,parcels[i],X[1]+.7,.45,Z[i]+.6,a)}});
   return c.move==='both'?'Both callers migrate and now send to the new API.':(c.move==='web'?'The Web app':c.batch)+' migrates; the other caller still needs the old API.';
  },
  a=>{
   const bar=brick(g,X[0],3.5,-3.3,1.75,2.1,.25,C.red);place(g,bar,X[0],1.05,-3.3,a);
   return 'The old API is removed; its doorway closes for every caller.';
  },
  a=>{
   parcels.forEach((p,i)=>{
    place(g,p,X[+r.moved[i]],.45,r.moved[i]?-4.8:-2.2,a);
    p.m.color.set(r.moved[i]?C.green:C.red);
    if(!r.moved[i])cross(g,X[0],.15,-1.5,.9);
   });
   return r.safe?'Both requests pass through the new doorway.':'A remaining old caller hits the closed doorway despite the replacement being open.';
  },
  ()=>{
   people.forEach((p,i)=>p.m.color.set(r.moved[i]?C.green:C.red));
   return r.safe?'Both callers moved before removal, so neither depends on the old API.':(c.move==='web'?c.batch:'The Web app')+' fails because it never moved from the old API.';
  },
 ],1100);
}
export const miss={
 fix:(s,c)=>'The '+(c.move==='web'?s.batch+' job':'Web app')+' still uses the old API. Removing it breaks that caller even though the replacement is open.',
 break:(s,c)=>c.move==='both'?'Both callers moved to the replacement, so removing the old API breaks neither of them.'
  :'The wrong caller moved: '+(s.keep===0?'the Web app fails and '+s.batch+' works.':s.batch+' fails and the Web app works.'),
};
