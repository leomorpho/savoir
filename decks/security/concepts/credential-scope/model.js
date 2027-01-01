// Three services use keys to reach one database. A thief holds what leaked from one of them.
// keys: 'shared' (all three hold the same key) or 'own'. cancel: whose key the database stops accepting.
// got: the thief has a 'copy' of the key, or has 'taken' over the service. act: 'expire' only waits, 'stop' also ends renewal.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,cross} from '../../../../cards/parts.js';
export const WHO=['A','B','C'];
export function leak({keys,cancel,who}){
 const locked=WHO.filter(w=>keys==='shared'||w===cancel);
 return {locked,thief:!locked.includes(who),stopped:locked.filter(w=>w!==who)};
}
export function expiry({got,act}){
 return {renews:act!=='stop',thief:got==='taken'&&act!=='stop'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const who=pick(r,WHO);return {task:'fix',who,keys:'shared',cancel:pick(r,WHO),show:['keys','cancel']}},
  q:s=>'A thief copied the key of service '+s.who+'. Choose the keys and what to cancel, so that:',
  goals:[
   {t:'the thief is locked out',ok:c=>!leak(c).thief},
   {t:'the other two services keep working',ok:c=>!leak(c).stopped.length}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({keys:'own',cancel:s.who}),
  why:s=>'With <kbd>One each</kbd>, cancelling the key of '+s.who+' locks out only that key. A shared key cannot be cancelled for one service: all three stop.',
  real:'Give every service its own identity. Then you can cut off one without an outage for the rest, and logs show which one acted.'},
 expiry:{
  make(r){const want=pick(r,['in','out']),who=pick(r,WHO);
   const preset=want==='in'?{}:{got:'taken'};
   return {task:'expiry',want,who,got:want==='in'?'copy':'taken',act:want==='in'?'stop':'expire',preset,show:want==='in'?['got','act']:['act']}},
  q:s=>s.want==='in'?'Every service has its own key that expires. The thief went after service '+s.who+'. Make it still get in after the old key expires.'
   :'A thief controls service '+s.who+' itself. Its key expires soon. Make sure the thief cannot get in afterwards.',
  solved:(s,c)=>expiry(c).thief===(s.want==='in'),
  answer:s=>s.want==='in'?{got:'taken',act:'expire'}:{act:'stop'},
  why:()=>'Expiry ends one key, not the right to get the next one. Whoever controls a service gets new keys until <kbd>Renewal</kbd> is <kbd>Stopped</kbd>.',
  real:'When a workload is compromised, stop it from getting new credentials. Waiting for the current one to expire is not enough.'},
};
export const figures={leaked:{who:'B',keys:'shared',cancel:'B',show:['keys']}};
export const button='Cancel the key';
export const settings=s=>shown([
 choices('keys','Keys',{shared:'One shared',own:'One each'}),
 choices('cancel','Cancel key of',{A:'A',B:'B',C:'C'}),
 choices('got','Thief has',{copy:'A key copy',taken:'The service'}),
 choices('act','Renewal',{expire:'Allowed',stop:'Stopped'})
],s);

const COL={A:C.purple,B:C.cyan,C:C.pink},X={A:-2.7,B:0,C:2.7};
// a key lying flat: a round head, a shaft and two teeth
function key(g,x,y,z,col){
 const o=g.group(x,y,z);o.m=g.mat(col);
 const head=g.disc(0,0,-.42,.38,.18,col);head.children[0].material=o.m;o.add(head);
 const hole=g.disc(0,.19,-.42,.13,.02,C.white);o.add(hole);
 g.box(o,.18,.18,.9,.05,o.m,0,.09,.3);
 for(const d of [.5,.72])g.box(o,.3,.16,.13,.04,o.m,.2,.09,d);
 return o;
}
export function timeline(g,c){
 c={...c,...c.preset};
 const old=c.task==='expiry',own=old||c.keys==='own',who=c.who,cancel=c.cancel;
 const colour=w=>own?COL[w]:C.purple;
 g.label('Database',-3.3,0,-5.2);
 const db=database(g,0,-4.9,C.sky,{r:1.25,step:.34});
 // the list of keys the database still accepts
 g.slab(0,-2.1,8.4,2,C.mist,.16);
 g.label('Accepts',4,0,-4);
 const listed=own?WHO:['B'],list={};
 for(const w of listed)list[w]=key(g,own?X[w]:0,.18,-2.1,colour(w));
 const units={},held={};
 for(const w of WHO){
  units[w]=g.rack(X[w],1.5,C.blue,{w:1.6,n:1});
  held[w]=key(g,X[w],.1,3.6,colour(w));
  g.label('<b>'+w+'</b>',X[w],0,5,'id');
 }
 const thief=g.person(X[who]+1.25,5.3,C.dark);
 const stolen=key(g,X[who]+.6,1.25,5.6,colour(who));
 g.label('Thief',X[who]+(who==='C'?-1.3:1.35),0,6.8);
 const listX=w=>own?X[w]:0;
 const tryIn=(o,x,ok,a)=>{place(g,o,x,.5,-1,a);o.m.color.set(ok?o.m.color:C.red);if(!ok&&a)g.shake(o)};
 if(old){
  const r=expiry(c),taken=c.got==='taken';
  if(taken)units[who].face.color.set(C.dark);
  const first=(taken?'The thief controls '+who+' itself.':'The thief has a copy of '+who+'’s key.')+' Watch what happens when the old keys expire.';
  return steps(r,tasks.expiry.solved(c,c),first,[
   ()=>{for(const w of WHO){held[w].visible=false;list[w].visible=false}stolen.m.color.set(C.grey);return 'The hour is over. All old keys have expired, and so has the thief’s.'},
   a=>{
    for(const w of WHO){
     if(w===who&&!r.renews){units[w].down();continue}
     held[w].visible=list[w].visible=true;if(a)g.hop(held[w]);
    }
    return r.renews?'Each service asks for a new key and gets one'+(taken?', also the one the thief controls.':'.'):'Renewal for '+who+' is stopped. Only the other two get new keys.';
   },
   a=>{
    if(r.thief){stolen.m.color.set(colour(who));tryIn(stolen,listX(who),true,a);db.m.color.set(C.red);return 'The thief uses the new key and gets in. Expiry only ended the old one.'}
    stolen.position.y=1.25;cross(g,thief.position.x,2.3,thief.position.z,1);
    return taken?'The thief has no way to get a new key, so it stays out.':'The thief only had an old copy. It cannot renew, so it stays out.';
   },
  ],1500);
 }
 const r=leak(c);
 const first='The thief copied '+who+'’s key. Watch who can still get in once you cancel '+cancel+'’s key.';
 const ok=c.task?tasks[c.task].solved(c,c):!r.thief&&!r.stopped.length;
 return steps(r,ok,first,[
  a=>{tryIn(stolen,listX(who),true,a);if(a)g.hop(db);return 'The thief tries the copy. The database accepts it.'},
  a=>{
   const k=list[own?cancel:'B'];
   k.m.color.set(C.grey);const x=cross(g,k.position.x,.6,-2.1,1.3);if(a)g.hop(x);
   place(g,stolen,X[who]+.6,1.25,5.6,a);
   return own?'You cancel '+cancel+'’s key. It comes off the list.':'You cancel '+cancel+'’s key. All three hold that same key, and it comes off the list.';
  },
  a=>{
   for(const w of WHO)if(r.locked.includes(w)){units[w].down();held[w].m.color.set(C.red);if(a)g.shake(held[w])}
    else tryIn(held[w],listX(w),true,a);
   if(r.thief){tryIn(stolen,listX(who)+.6,true,a);db.m.color.set(C.red);return 'The thief still gets in: you cancelled '+cancel+'’s key, not '+who+'’s.'}
   stolen.m.color.set(C.red);if(a)g.shake(stolen);
   if(!r.stopped.length)return 'The thief is refused. The other two services keep working.';
   return 'The thief is out, but A, B and C are locked out too. One leak stops all of them.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  const r=leak(c);
  if(r.thief)return 'You cancelled the key of '+c.cancel+', but the copy is of '+s.who+'’s key, so the thief still gets in.';
  return 'All three services shared one key. Cancelling it locked the thief out and stopped the two innocent services too.';
 },
 expiry:(s,c)=>{
  const k={...c,...s.preset};
  if(s.want==='out')return 'The old key expired, but the thief controls the service, which simply got a new key and got in again.';
  return k.got==='copy'?'A copy cannot renew itself. When the old key expired, the thief was left with nothing.':'Renewal was stopped, so even a thief in control of the service got no new key.';
 },
};
