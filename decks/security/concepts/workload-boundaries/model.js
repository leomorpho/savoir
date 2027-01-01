import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';

// A read-only mount still grants reads to every file in its subtree.
// This scene assumes the process identity may read the mounted files.
export function scope({mount,access,need='read'}){
 const secrets=mount==='host',writable=access==='write';
 return {secrets,writable,works:need==='read'||writable,extraWrite:need==='read'&&writable};
}
const folder=r=>r()<.5?'Reports':'Logs';
export const tasks={
 fix:{
  make:r=>({task:'fix',folder:folder(r),need:r()<.5?'read':'write',mount:'host',access:'write',show:['mount','access']}),
  q:s=>'This job must '+(s.need==='read'?'only read':'update')+' its '+s.folder.toLowerCase()+' folder. Keep it working, without exposing secrets or granting extra writes.',
  solved:(s,c)=>{const r=scope(c);return r.works&&!r.secrets&&!r.extraWrite},
  answer:s=>({mount:'job',access:s.need}),
  why:s=>'Mount just the job folder '+(s.need==='read'?'read-only. The job needs no write authority.':'with writes allowed. The job must update it.'),
  real:'Review the full mounted subtree and its access mode, then enforce the allowed choices before deployment.'},
 break:{
  make:r=>({task:'break',folder:folder(r),need:'read',mount:'job',access:'read',show:['mount']}),
  q:s=>'Review a read-only '+s.folder.toLowerCase()+' job. Select the mount that must be rejected because it also exposes secrets.',
  solved:(s,c)=>scope(c).secrets,
  answer:()=>({mount:'host'}),
  why:()=>'<kbd>Whole host disk</kbd> includes the secret folder. Read-only prevents writes, but still permits reads.',
  real:'Read-only host mounts can still disclose data. Container packaging does not remove granted file access.'},
};
export const figures={example:{folder:'Reports',mount:'host',access:'read',need:'read',show:['mount']}};
export const button='Inspect permissions';
export const settings=s=>shown([
 choices('mount','Mounted folder',{job:'Job folder only',host:'Whole host disk'}),
 choices('access','Mount access',{read:'Read-only',write:'Read and write'})
],s);
export function timeline(g,c){
 const r=scope(c);
 const box=(o,w,h,d,x,y,z,col)=>g.box(o,w,h,d,.05,g.mat(col),x,y,z);
 const folder=(x,z,secret=false)=>{
  const o=g.group(x,0,z);
  box(o,2,.18,1.35,0,.1,0,C.gold);
  box(o,.7,.18,.32,-.55,.15,-.77,C.gold);
  if(secret){
   const ring=g.disc(-.45,.3,0,.28,.14,C.purple);o.add(ring);
   box(o,1.05,.16,.16,.2,.37,0,C.purple);
   for(const x of [.25,.6])box(o,.15,.16,.35,x,.37,.15,C.purple);
  }else{
   box(o,1.35,.12,.88,0,.29,0,C.white);
   for(const z of [-.22,.05,.3])box(o,.9,.06,.08,0,.39,z,C.steel);
  }
  return o;
 };
 // Host tree: the narrow mount begins below the branch to secrets.
 g.slab(0,-5.2,2.4,1.1,C.steel,.3);
 for(const x of [-1.9,1.9])g.link([0,-4.7],[x,-3.15],C.mute,.18);
 folder(-1.9,-2.9);folder(1.9,-2.9,true);
 g.label('Host disk',0,0,-6.6);
 g.label(c.folder,-3.9,0,-2.8);g.label('Secrets',3.9,0,-2.8);
 // The container's own file view. Nothing here implies a separate host kernel.
 for(const [x,z,w,d] of [[0,.2,7.3,.16],[0,5.7,7.3,.16],[-3.65,2.95,.16,5.5],[3.65,2.95,.16,5.5]])brick(g,x,.13,z,w,.2,d,C.mute);
 g.label('Container files',0,0,6.7);
 const process=g.group(0,.3,4.7);
 box(process,1.4,.22,.9,0,0,0,C.cyan);
 // A visible read head below the mounted view.
 box(process,.75,.1,.12,0,.18,0,C.dark);
 let view,secretView;
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.secrets,'Read-only still allows reads. Watch which host folders appear inside the container.',[
  a=>{
   const from=c.mount==='host'?[0,-4.6]:[-1.9,-2.1];
   g.link(from,[-3.15,-.5],C.cyan,.22);g.link([-3.15,-.5],[-3.15,1.6],C.cyan,.22);
   view=folder(-1.7,2);if(a){view.position.set(-1.9,0,-2.9);g.move(view,[-1.7,0,2],500,.4)}
   if(r.secrets){secretView=folder(1.6,2,true);if(a){secretView.position.set(1.9,0,-2.9);g.move(secretView,[1.6,0,2],500,.4)}}
   return r.secrets?'The host mount exposes both folders inside the container. This is a view, not a copy.':'Only the job folder appears inside. The secrets remain outside the mounted subtree.';
  },
  a=>{
   if(c.need==='write'){
    if(r.writable){box(view,1.1,.08,.12,0,.48,.25,C.green);if(a)g.hop(view)}
    else cross(g,-1.7,.6,2,1.3);
   }
   if(r.secrets){
    // The key's contents reach the process: it now holds a copy of the secret.
    const read=g.group(1.6,.6,2);
    const ring=g.disc(-.35,0,0,.34,.16,C.purple);read.add(ring);
    box(read,1.1,.16,.2,.35,.08,0,C.purple);
    for(const x of [.45,.8])box(read,.18,.16,.42,x,.08,.2,C.purple);
    place(g,read,0,.75,4.65,a);
   }else if(a)g.hop(process);
   return r.secrets?'The process can read the secret files, even when the mount is read-only.':!r.works?'The folder is visible, but read-only access blocks the update this job needs.':'The job uses its folder; no mounted path leads to the secret files.';
  },
  ()=>r.secrets?'Reject this deployment: its file view exposes secrets.':!r.works?'The scope is narrow, but the job cannot write its required update.':r.extraWrite?'The job works, but it can also write files it only needs to read.':'The job has exactly the file access it needs.',
 ],1300);
}
export const miss={
 fix:(s,c)=>{const r=scope(c);return r.secrets?'The host mount exposes the secret folder too. Read-only access still permits reading its contents.':!r.works?'The job must update its folder, but the read-only mount prevents that required write.':'This job only needs to read, but the mount also lets it change or delete its files.'},
 break:()=> 'This mount exposes only the job folder. The secret folder is outside that subtree, so this is not the deployment to reject.'
};
