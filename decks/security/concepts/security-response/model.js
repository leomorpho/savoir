import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';

export function respond({leak,action}){
 return {file:action!=='erase',open:action!==leak};
}
const round=(r,task)=>({task,leak:r()<.5?'mail':'reports',action:task==='fix'?'erase':'mail',show:['action']});
export const tasks={
 fix:{
  make:r=>round(r,'fix'),
  q:s=>'The '+s.leak+' pass leaked. Block the copy without stopping the other service.',
  solved:(s,c)=>!respond(c).open,
  answer:s=>({action:s.leak}),
  why:s=>'Only revoking the '+s.leak+' pass stops its copies at the gate.',
  real:'Check which service owns a credential, then verify that its old value is rejected.'},
 break:{
  make:r=>round(r,'break'),
  q:s=>'The '+s.leak+' pass leaked. Leave the original file gone but the copy still valid.',
  solved:(s,c)=>!respond(c).file&&respond(c).open,
  answer:()=>({action:'erase'}),
  why:()=>'<kbd>Remove file</kbd> changes the repository, while the service still accepts the pass.',
  real:'Files, build output and logs can all contain a credential that has already spread.'}
};
export const figures={example:{leak:'mail',action:'erase',show:['action']}};
export const button='Check the copy';
export const settings=s=>shown([choices('action','First action',{erase:'Remove file',mail:'Revoke mail pass',reports:'Revoke reports pass'})],s);
// The service keeps a list of the passes it accepts, drawn as their tooth patterns. A copy works while its pattern is listed.
const TEETH={mail:[.75,.3,.55],reports:[.3,.75,.75]};
export function timeline(g,c){
 const r=respond(c);
 const pass=(who,x,y,z,col)=>{
  const o=g.group(x,y,z),m=g.mat(col),ring=g.disc(-.85,-.08,0,.34,.16,col);
  ring.children[0].material=m;o.add(ring);g.box(o,1.6,.16,.2,.04,m,.15,0,0);
  TEETH[who].forEach((len,i)=>g.box(o,.22,.16,len,.04,m,.05+i*.38,0,len/2));
  o.m=m;return o;
 };
 const file=g.slab(-2.4,-3.9,3,2,C.white),kept=pass(c.leak,-2.4,.34,-4.1,C.purple);
 g.label('Source file',-2.4,0,-6.1);
 const Z={mail:-.3,reports:1.9},rows={};
 for(const who of ['mail','reports']){
  rows[who]={slab:g.slab(.4,Z[who],4,1.7,C.mist),print:pass(who,.4,.25,Z[who]-.2,C.steel)};
  g.label(who==='mail'?'Mail':'Reports',-3,0,Z[who]);
 }
 g.label('Accepted by service',.4,0,-1.9);
 const data=g.slab(.4,4.9,4,1.2,C.sky,.5);
 g.label('Data',-3,0,4.9);
 const copy=pass(c.leak,-2.4,.6,-4.1,C.purple),tag=g.label('',2.3,0,-5.5);copy.visible=false;
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.open,'The '+c.leak+' pass is written in a file. The service accepts the passes on its list.',[
  a=>{copy.visible=true;place(g,copy,2.3,.6,-3.9,a);tag.set('Stolen copy');return 'Someone copies the pass before the team notices.'},
  a=>{
   if(!r.file){g.remove(kept);file.m.color.set(C.steel);cross(g,-2.4,.5,-3.9,1.4);return 'The team removes the pass from the file. The list and the copy do not change.'}
   const row=rows[c.action];g.remove(row.print);row.slab.m.color.set(C.dark);cross(g,.4,.45,Z[c.action],1.5);if(a)g.shake(row.slab);
   return r.open?'The team strikes the other pass off the list.':'The service strikes this pass off its list.';
  },
  a=>{
   tag.set('');
   if(r.open){
    place(g,copy,.4,.5,Z[c.leak]-.2,a);copy.m.color.set(C.red);
    g.link([2.6,Z[c.leak]],[2.6,4.9],C.red,.3);g.link([2.6,Z[c.leak]],[2,Z[c.leak]],C.red,.3);data.m.color.set(C.red);
    return 'The copy matches a listed pattern, so the service gives it the data.';
   }
   place(g,copy,2.9,.6,Z[c.leak],a);if(a)g.shake(copy);
   return 'The copy still exists, but no listed pattern matches it.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>c.action==='erase'?'The original file is gone, but the service still accepts copies of the same pass.':'The wrong service lost its pass. The leaked pass still works.',
 break:(s,c)=>respond(c).open?'The leaked pass still works, but revoking another pass left the original file in place.':'Revocation blocks the copy and leaves the original file in place.'
};
