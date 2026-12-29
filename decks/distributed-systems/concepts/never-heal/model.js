// The errors-that-never-heal model. Pure rules first (check.js tries every setting), then the board you play with.
import {C} from '../../../../cards/stage.js';
export const causes={
 busy:{t:'Server busy',heals:true},reset:{t:'Link dropped',heals:true},down:{t:'Restarting',heals:true},
 address:{t:'Bad address',heals:false},permission:{t:'No permission',heals:false},credit:{t:'No credit left',heals:false}};
export const GOOD=3,STUCK=5;   // good orders waiting behind; tries shown before we give up watching
// kinds = the cause of each failing request, front of the line first. r = 1: retry until it works, 0: set it aside.
export function work({kinds,r}){
 const ev=[];let lost=0,calls=0,stuck=false;
 for(let i=0;i<kinds.length&&!stuck;i++){
  const {heals}=causes[kinds[i]],n=!r[i]?1:heals?2:STUCK,ok=!!r[i]&&heals;
  for(let k=0;k<n;k++){calls++;ev.push({i,ok:ok&&k===n-1})}
  if(!r[i]){ev.push({i,end:'aside'});if(heals)lost++}else if(ok)ev.push({i,end:'done'});else stuck=true;
 }
 if(!stuck)ev.push({end:'good'});
 return {ev,calls,lost,stuck};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const heal=['busy','reset','down'],never=['address','permission','credit'];
// three different causes in a random order; mix says which places heal
const kindsFor=(r,mix)=>{const h=[...heal],n=[...never];return [...mix].map(m=>{const a=m==='h'?h:n;return a.splice(Math.floor(r()*a.length),1)[0]})};
const right=k=>k.map(x=>+causes[x].heals);
export const tasks={
 sort:{
  make(r){const kinds=kindsFor(r,pick(r,['hnn','nhn','nnh','hhn','hnh','nhh'])),a=right(kinds).join();
   let s=[1,1,1];if(r()<.5){s=[0,0,0]}if(s.join()===a)s=[0,0,0];return {kinds,r:s}},
  q:()=>'Three requests fail in a line that is handled in order. Retry or set aside each one so that:',
  goals:[
   {t:'no request that could still succeed is given up',ok:c=>c.kinds.every((k,i)=>!causes[k].heals||c.r[i])},
   {t:'the good orders behind get through',ok:c=>!work(c).stuck}],
  solved:(s,c)=>tasks.sort.goals.every(g=>g.ok(c)),
  answer:s=>({r:right(s.kinds)}),
  why(s){const list=h=>s.kinds.filter(k=>causes[k].heals===h).map(k=>causes[k].t.toLowerCase()).join(' and ');
   return 'Retry what can pass by itself: '+list(true)+'. Set aside what stays until somebody changes something: '+list(false)+'. Retrying that only repeats the failure.'},
  real:'Workers that read a queue in order need a rule for each kind of error. Failed messages go to a separate queue, and somebody has to look at it.'},
 break:{
  make(r){const aim=pick(r,['both','soon']),kinds=kindsFor(r,pick(r,aim==='both'?['hnn','hhn','hnh','nhn']:['hnn','nhn','nnh','hhn','hnh','nhh']));
   return {aim,kinds,r:right(kinds)}},
  q:s=>s.aim==='both'?'Do both kinds of harm in one run: give up on a request that would have worked, and leave the good orders stuck.'
   :'Give up on a request that would have worked, while the good orders still get through.',
  solved(s,c){const o=work(c);return o.lost>0&&o.stuck===(s.aim==='both')},
  answer(s){const i=s.kinds.findIndex(k=>causes[k].heals),j=s.kinds.findIndex((k,n)=>n>i&&!causes[k].heals),r=right(s.kinds);r[i]=0;if(s.aim==='both')r[j]=1;return {r}},
  why:s=>s.aim==='both'?'The request that was set aside would have worked a moment later. The one that was retried can never work, and everything behind it waits. It has to stand behind the other in the line, or that one is never reached.'
   :'A request that could heal was set aside on its first failure. The line moves, but a person now has to do by hand what a short wait would have done.',
  real:'One retry rule for every error does both harms at once: too few tries for a passing fault, endless tries for a broken request.'},
};
export const figures={
 all:{kinds:['busy','address','permission'],r:[1,1,1]},
 none:{kinds:['address','busy','permission'],r:[0,0,0]},
};
export const button='Work through the line';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap a request: retry it, or set it aside');
 const t=span(r.stuck&&r.calls>3?'many':'','<b>'+r.calls+'</b> call'+(r.calls===1?'':'s'));
 if(r.stuck===undefined)return t;
 return t+(r.stuck?span('bad','✗ Line stuck')+(r.lost?span('','and '+r.lost+' given up too soon'):'')
  :r.lost?span('bad','✗ Gave up too soon'):span('good','✓ All sorted right'));
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{}}={}){
 const Z=[-1.5,.85,3.2],LX=-2.9,WORK=[LX,-2.9],DONE=[3.4,-1.9],ASIDE=[3.4,1.6],kinds=s.kinds,cfg={kinds,r:[...s.r]};
 let id=0,made=[];
 const worker=g.rack(LX,-4.3,'#8a94a6');g.slab(LX,1.65,1.7,6.9);g.slab(...DONE,2.6,2,'#dde5ee');g.slab(...ASIDE,2.6,2,'#dde5ee');g.slab(...WORK,1.6,1.1,'#aebfe8',.14);
 const block=(x,y,z,c=C.white,w=1.1)=>{const o=g.group(x,y,z);g.box(o,w,.62,.8,.12,o.m=g.mat(c),0,.31,0);return o};
 const reqs=Z.map(z=>block(LX,.22,z)),good=[0,1,2].map(()=>block(0,.22,4.65,C.white,.36));
 const home=()=>{reqs.forEach((b,i)=>{b.position.set(LX,.22,Z[i]);b.scale.setScalar(1);b.m.color.set(C.white)});good.forEach((b,i)=>{b.position.set(LX-.5+i*.5,.22,4.65);b.m.color.set(C.white)})};
 const workerL=g.label('',LX+2.4,1.3,-4.3),pills=Z.map(z=>g.label('',-.3,.4,z)),goodL=g.label('',-.3,0,4.75);
 g.label('Done',DONE[0],0,DONE[1]+1.45);g.label('For a person',ASIDE[0],0,ASIDE[1]+1.45);
 function paint(){
  pills.forEach((p,i)=>p.set(causes[kinds[i]].t+'<i>'+(cfg.r[i]?'↻ retry':'set aside')+'</i>','pill btn'+(cfg.r[i]?' blue':'')));
  workerL.set('Worker','');goodL.set('3 good orders<i>waiting behind</i>','');
 }
 function clear(){id++;made.forEach(g.remove);made=[];worker.up();home();ui.out(null)}
 function set(c){if(c.r)cfg.r=[...c.r];clear();paint()}
 async function run(){
  clear();paint();
  const me=id,o=work(cfg);let calls=0,at=-1,tries=0,done=0,aside=0;
  const stop=async ms=>{await g.wait(ms);return me!==id};
  for(const e of o.ev){
   if(e.end==='good'){
    for(let k=2;k>=0;k--){g.tint(good[k].children[0].material,C.green,200);await g.move(good[k],[DONE[0]-.55+k*.55,.22,DONE[1]+.45],240,.8);if(me!==id)return}
    goodL.set('3 good orders<i>done</i>','');continue;
   }
   const b=reqs[e.i];
   if(at!==e.i){at=e.i;tries=0;workerL.set('Worker','');await g.move(b,[WORK[0],.14,WORK[1]],340,.5);if(me!==id)return}
   if(e.end==='done'){await g.move(b,[DONE[0]-.6+done++*1.2,.22,DONE[1]-.4],380,1);if(me!==id)return;continue}
   if(e.end==='aside'){g.tint(b.m,'#8a94a6',200);b.scale.setScalar(.65);await g.move(b,[ASIDE[0]-.8+aside++*.8,.22,ASIDE[1]],420,1);if(me!==id)return;continue}
   calls++;tries++;ui.out({calls});
   b.m.color.set(C.white);if(await stop(130))return;
   g.tint(b.m,e.ok?C.green:C.red,120);
   workerL.set('Worker<i>try '+tries+(e.ok?' worked':' failed')+'</i>',e.ok?'pill green':'pill bad');
   if(!e.ok){
    g.shake(b);const chip=g.group(LX+1.35,.05+(tries-1)*.2,-2.9);g.box(chip,.55,.16,.55,.05,g.mat(C.red),0,.08,0);made.push(chip);
   }
   if(await stop(tries<3?420:300))return;
  }
  if(o.stuck){worker.lamp('bad');goodL.set('3 good orders<i>still waiting</i>','pill bad');good.forEach(x=>g.shake(x));workerL.set('Worker<i>no end in sight</i>','pill bad');if(await stop(500))return}
  if(!o.stuck)workerL.set('Worker<i>done</i>',o.lost?'pill':'pill green');
  ui.out({calls:o.calls,stuck:o.stuck,lost:o.lost});onSent({kinds,r:[...cfg.r]},o);
 }
 Z.forEach((z,i)=>g.button(-1.5,.4,z,4.4,2.2,causes[kinds[i]].t,()=>{cfg.r[i]=1-cfg.r[i];clear();paint();onChange({r:[...cfg.r]});g.hop(reqs[i])}));
 set({});
 return {set,run};
}
