import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,padlock} from '../../../../cards/parts.js';

export function access({held,grant}){
 const has=k=>held===k||grant===k||grant==='both';
 return {copy:has('store'),use:has('key'),read:has('store')&&has('key')};
}
const title={store:'storage',key:'the key service'};
export const tasks={
 fix:{
  make:r=>({task:'fix',job:r()<.5?'Archive':'Backup',grant:r()<.5?'key':'both',show:['grant']}),
  q:s=>s.job+' must copy the locked record but must never read its contents. Give it just the access it needs.',
  solved:(s,c)=>access(c).copy&&!access(c).read,
  answer:()=>({grant:'store'}),
  why:()=>'Storage access moves the sealed record. The job has no reason to use the key service.',
  real:'Separate the identity that copies a backup from the one approved to restore it.'},
 break:{
  make(r){const held=r()<.5?'store':'key';return {task:'break',job:'Restore',held,grant:held,show:['grant']}},
  q:s=>'Restore already has access to '+title[s.held]+'. Add one permission so the approved job can read the record.',
  solved:(s,c)=>access(c).read,
  answer:s=>({grant:s.held==='store'?'key':'store'}),
  why:()=>'The job needs the record as well as permission to use its key.',
  real:'Audit the combined rights a job receives through all of its roles.'}
};
export const figures={example:{job:'Backup',grant:'store',show:['grant']}};
export const button='Fetch the record';
export const settings=s=>shown([choices('grant',s.held?'Grant access to':'Job may use',
 s.held?{store:'Storage',key:'Key service'}:{store:'Storage',key:'Key service',both:'Both'})],s);
export function timeline(g,c){
 const r=access(c),doc=page(g,-2.8,1,-3,C.lilac,{w:2,h:2,ink:C.dark});
 const lock=padlock(g,-2.8,.5,-2.55,C.gold);lock.scale.setScalar(1.6);
 const vault=g.rack(2.8,-2.4,C.steel,{w:2.3});
 g.label('Storage',-2.8,0,-6.2);g.label('Key service',2.8,0,-6.2);
 g.slab(0,4,5,2.6,C.mist);g.label(c.job,0,0,6.4);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.copy&&!r.read,'Watch whether the job can open the sealed page or only move it.',[
  a=>{if(r.copy){place(g,doc,0,1.3,4,a);place(g,lock,0,.8,4.45,a)}else if(a)g.shake(doc);
   return r.copy?'The job gets a locked copy from storage.':'The record stays in storage. The job has no access to it.'},
  a=>{vault.face.color.set(r.use?C.green:C.off);
   if(r.use)g.link([2.8,-1.8],[2,3.8],C.green);
   else if(a)g.shake(vault);
   return r.use?'The job can use the key service.':'The key service refuses the job.'},
  a=>{if(r.read){place(g,lock,1.75,.3,4,a);doc.m.color.set(C.white)}
   return r.read?'The job has both permissions and can read the record.':r.copy?'The job can copy the record but cannot open it.':'Key access alone gives the job no record to read.'}
 ],1300);
}
export const miss={
 fix:(s,c)=>access(c).read?'Both rights together let the job read the contents, more than copying requires.':'Key access alone gives the job no record to copy.',
 break:(s,c)=>access(c).copy?'The job has a sealed copy but still lacks permission to use its key.':'The job can use the key service but still lacks access to the stored record.'
};
