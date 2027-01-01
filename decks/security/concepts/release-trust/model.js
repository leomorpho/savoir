// Two releases arrive at the gate to production, both validly signed. The gate accepts what its rule says.
// gate: 'any' signature | 'service': any job on the shared build service | 'workflow': only our release workflow
// | 'digest': only the one reviewed file | 'source': only checks which source the release says it was built from.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick} from '../../../../cards/parts.js';
export const passes=(gate,p)=>gate==='workflow'?p.by==='ours':gate==='digest'?p.reviewed:gate==='source'?p.claim==='approved':true;
// The two releases of a round. A stranger can write any source on a release; our workflow writes the true one.
export function parcels({day,by,code}){
 const good={by:'ours',claim:'approved',code:'approved',reviewed:day==='freeze'};
 const bad=by?{by,claim:by==='stranger'?'approved':code,code,reviewed:false}
  :day==='freeze'?{by:'ours',claim:'approved',code:'approved',reviewed:false}
  :{by:'stranger',claim:'approved',code:'unreviewed',reviewed:false};
 return {good,bad,harmful:!by||by==='stranger'||code==='unreviewed'};
}
export function release(c){
 const {good,bad,harmful}=parcels(c);
 const badIn=passes(c.gate,bad),goodIn=passes(c.gate,good);
 return {good,bad,badIn,goodIn,harm:harmful&&badIn};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const day=pick(r,['daily','freeze']),preset={day};return {task:'fix',day,gate:pick(r,['any','service']),preset,show:['gate']}},
  q:s=>s.day==='daily'?'Today’s new build must go out. A stranger uses the same build service as you. Choose a rule so that:'
   :'Only the one build you reviewed may run, but your workflow has already made a newer one. Choose a rule so that:',
  goals:[
   {t:'the release you want gets into production',ok:c=>release({...c,...c.preset}).goodIn},
   {t:'the other release is stopped',ok:c=>!release({...c,...c.preset}).badIn}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({gate:s.day==='daily'?'workflow':'digest'}),
  why:s=>s.day==='daily'?'Ask for the identity of your own release workflow. The shared service also signs for strangers, and one fixed file blocks today’s new build.'
   :'Pin the digest, the fingerprint of the reviewed file. A newer build also comes from your release workflow, so checking the signer lets it in.',
  real:'Say in the release policy which repository, workflow and environment may sign. Pin a digest when one exact artifact is meant.'},
 break:{
  make(r){const gate=pick(r,['workflow','source']),preset={gate};return {task:'break',gate,by:'ours',code:'approved',preset,show:['by','code']}},
  q:s=>(s.gate==='workflow'?'The gate checks only that your release workflow signed it.':'The gate checks only which source a release says it was built from.')+' Get bad software into production.',
  solved:(s,c)=>release({...c,...c.preset}).harm,
  answer:s=>s.gate==='workflow'?{by:'ours',code:'unreviewed'}:{by:'stranger',code:'unreviewed'},
  why:s=>s.gate==='workflow'?'Your own workflow signs whatever it is given. With unreviewed code as input, the signature is still the expected one.'
   :'A stranger can write any source on a release. Without a trusted signer, that claim proves nothing.',
  real:'Verify the signer and the source together, and keep unreviewed code away from the job that can sign releases.'},
};
export const figures={rule:{day:'daily',gate:'any',show:['gate']}};
export const button='Send the releases';
export const settings=s=>shown([
 choices('gate','Gate accepts',{any:'Any signature',service:'Build service',workflow:'Our workflow',...(s.task==='fix'?{digest:'One file'}:{})}),
 choices('by','Built by',{ours:'Our workflow',stranger:'Stranger'}),
 choices('code','Code',{approved:'Reviewed',unreviewed:'Unreviewed'})
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=release(c),freeze=c.day==='freeze',brk=c.task==='break';
 const LX=-2.8,RX=2.8,BZ=-3.2;
 const left=g.rack(LX,BZ,C.cyan,{w:1.5});
 let right;
 if(freeze)right=g.rack(RX,BZ,C.cyan,{w:1.5});else right=g.person(RX,BZ,C.purple);
 g.label(freeze?'Reviewed build':'Our workflow',LX,0,BZ-3.7);
 g.label(freeze?'Newer build':'Stranger',RX,0,BZ-3.7);
 g.label('Gate',-2.7,.5,1.5);g.label('Production',0,0,6);
 for(const x of [-1.6,1.6])brick(g,x,.8,.3,.32,1.6,.32,C.dark);
 const door=g.group(0,0,.3);door.m=g.mat(C.gold);g.box(door,2.8,1.1,.2,.06,door.m,0,.58,0);
 const prod=g.rack(0,4.2,C.sky,{w:1.6});
 // body: the code inside. Seal on top: whose signature it is.
 const parcel=(p,x,z)=>{
  const o=brick(g,x,.45,z,1.2,.8,1,p.code==='approved'?C.wood:C.brown);
  g.disc(0,.42,0,.36,.14,p.by==='ours'?C.cyan:C.purple);o.add(g.root.children.at(-1));
  return o;
 };
 const goodAt=[LX,-.9],badAt=brk&&c.by==='ours'?[-.9,-2.3]:[RX,-.9];
 const good=parcel(r.good,...goodAt),bad=parcel(r.bad,...badAt);
 const swing=(shut,a)=>{
  if(a)g.tween(350,q=>{door.scale.y=shut?.07+.93*q:1-.93*q});else door.scale.y=shut?1:.07;
 };
 const send=(o,ok,x,a)=>{
  if(ok){
   swing(false,a);door.m.color.set(C.gold);
   place(g,o,x,.45,3,a);
  }else{
   swing(true,a);door.m.color.set(C.green);
   place(g,o,x*.45,.45,-1,a);if(a)g.shake(door);
  }
 };
 const first=freeze?'Both builds are signed by your workflow. Only one was reviewed. Watch what gets in.'
  :'Two releases arrive, each with a valid signature. The seal’s colour shows who signed.';
 const events=[
  a=>{
   send(good,r.goodIn,-1.7,a);
   return r.goodIn?(freeze?'The reviewed build gets in.':'Your release meets the rule and gets in.')
    :'The rule stops your new release: it is not the one file it allows.';
  },
  a=>{
   send(bad,r.badIn,1.7,a);
   if(!r.badIn)return 'The other release does not meet the rule, so it stays outside.';
   if(c.gate==='source')return 'Its label says reviewed code, and the gate never asks who wrote that. It gets in.';
   if(c.gate==='workflow')return brk?'Your workflow built and signed it, so the gate lets it in.':'The newer build has the same signer, so the gate lets it in.';
   return c.gate==='service'?'The stranger’s job ran on the same build service, so it gets in too.'
    :c.gate==='digest'?'It is the reviewed file, so it gets in.':'Its signature is valid too. The gate never asks whose it is.';
  },
  a=>{
   const harm=freeze?r.badIn:r.harm;
   if(harm){
    g.tint(prod.face,C.red,a?220:1);prod.lamp('bad');if(a)g.shake(prod);
    return freeze?'Production now runs a build nobody reviewed.':brk&&c.by==='ours'?'Production runs unreviewed code with a valid, expected signature.':'Production runs the stranger’s code. A valid signature was not approval.';
   }
   if(!r.goodIn)return 'Nothing bad got in, but your release is stuck outside.';
   return brk&&!release(c).harm&&r.badIn?'Both releases hold reviewed code, so nothing bad got in.':'Only the release you wanted is running in production.';
  },
 ];
 const ok=c.task?tasks[c.task].solved(c,c):r.goodIn&&!r.harm;
 return steps(r,ok,first,events,1300);
}
export const miss={
 fix:(s,c)=>{
  const k={...c,...s.preset},r=release(k);
  if(!r.goodIn)return 'Only one exact file may pass, so today’s new build was stopped together with everything else.';
  if(k.day==='freeze')return 'The newer build comes from your workflow and is validly signed, so this rule let an unreviewed build in.';
  return k.gate==='service'?'The stranger uses the same build service. Its signature says which service built it, not that it was your job.'
   :'Any valid signature was enough, so the stranger signed their own release and walked into production.';
 },
 break:(s,c)=>{
  const k={...c,...s.preset},r=release(k);
  if(!r.badIn)return k.gate==='workflow'?'The gate asked for your workflow’s signature, which the stranger does not have. Their release stayed outside.'
   :'Your workflow wrote the true source on the release: unreviewed. The gate read it and stopped it.';
  return 'The release got in, but your workflow built it from reviewed code, so nothing bad reached production.';
 },
};
