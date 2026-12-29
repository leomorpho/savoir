// The lease model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
const LEASE=10,SAVE=2,FREEZE=7,END=20;
// Worker A saves back to back, and starts one only while its own clock says at most 10 minus the margin. margin: how early it stops. slow: its clock runs slow.
// freeze: it freezes right after its last check. fence: the storage refuses a save from an older lease.
export function sim({margin,slow,freeze,fence}){
 const rate=slow?.8:1,saves=[];
 for(let c=1;c*rate<=LEASE-margin;c+=SAVE)saves.push({check:c,start:c});
 if(freeze)saves.at(-1).start+=FREEZE;
 saves.forEach(v=>{v.land=v.start+SAVE;v.late=v.land>LEASE});
 const late=saves.some(v=>v.late),used=Math.max(0,...saves.filter(v=>!v.late).map(v=>v.land));
 return {saves,late,used,harm:late&&!fence,stop:(LEASE-margin)/rate};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const slow=r()<.5;return {slow,margin:pick(r,[0,slow?2:4]),freeze:false,fence:false,fixed:['slow']}},
  q:s=>'Worker A’s clock '+(s.slow?'runs slow':'is right')+'. Set it up so that:',
  goals:[
   {t:'without a freeze, no save lands after the lease',ok:c=>!sim({...c,freeze:false}).late},
   {t:'A still gets 8 of its 10 seconds of work',ok:c=>sim({...c,freeze:false}).used>=8},
   {t:'even a freeze does no harm',ok:c=>!sim({...c,freeze:true}).harm}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({margin:s.slow?4:2,fence:true,freeze:true}),
  why:s=>(s.slow?'A’s slow clock shows 8 when 10 seconds have passed, so with 2 s of margin a save still starts at 9. It needs 4. (Drawn far slower than a real clock.)':'A save takes 2 s, so A may start one only while its clock says at most 8. Stopping 4 s early would throw away too much of the lease.')+' No margin covers a freeze after the check, so the storage has to refuse the old lease.',
  real:'Long memory clean-up pauses and suspended virtual machines can freeze a program for many seconds. Where a late save would do harm, each lease gets a rising number and the storage rejects older ones.'},
 wrong:{
  make(r){const [slow,margin]=pick(r,[[false,2],[false,4],[true,4]]);return {slow,margin,freeze:false,fence:r()<.5,fixed:['slow','margin']}},
  q:s=>'A stops '+s.margin+' s early, so it looks safe. Still make one of its saves land in B’s turn and be accepted.',
  solved:(s,c)=>sim(c).harm,
  answer:()=>({freeze:true,fence:false}),
  why:s=>'A checked its clock and had time left. Then it froze, and the save left long after the check. '+(s.margin===4?'Even 4 s of margin cannot help, because ':'No margin helps, because ')+'A does not look again before the save lands.',
  real:'A check in your own code only says what was true when it ran. The same gap exists between reading a lock and writing under it.'},
};
export const figures={
 late:{margin:0,slow:false,freeze:false,fence:false},
 freeze:{margin:2,slow:false,freeze:true,fence:false},
};
export const button='Start the lease';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap A, its clock, its flag or the storage');
 return (r.froze?span('','A froze for <b>'+FREEZE+' s</b>'):span('','A saved in time for <b>'+r.used+' s</b>'))
  +(r.done?span(r.harm?'bad':'good',r.harm?'✗ Two owners saved':r.late?'✓ Late save refused':'✓ One owner at a time'):'');
}
export function board(g,ui,s,{onChange=()=>{},open=false}={}){
 const cfg={margin:s.margin,slow:s.slow,freeze:s.freeze,fence:s.fence},fixed=k=>!open&&(s.fixed||[]).includes(k);
 const X=t=>-3.7+t*.42,AZ=-1.7,BZ=.1,DX=3.95,CZ=1.9,GREY=C.mute,PALE=C.pale;
 // the lock service's view: whose lease it is
 [[0,PALE,'A’s lease, 10 s'],[LEASE,C.mist,'then B’s lease']].forEach(([t,c,text])=>{g.slab(X(t+5),-4.7,4.1,.55,c,.3);g.label(text,X(t+5),.95,-4.9,'')});
 [AZ,BZ].forEach((z,i)=>{g.slab(X(10),z,8.6,.95,C.floor,.12);g.label(i?'B':'A',-4.55,.4,z,'num')});
 g.box(g.group(X(LEASE),0,-1.45),.07,.34,4.4,.02,g.mat(C.dark),0,.17,0);
 const flag=g.group(0,0,AZ-.55),flagM=g.mat(C.blue);g.box(flag,.09,1.1,.09,.03,g.mat(C.dark),0,.55,0);g.box(flag,.55,.34,.07,.03,flagM,.3,.93,0);
 const flagTag=g.label('A stops',0,0,0,'');
 // the four things that can be tapped
 const who=g.person(-4.1,CZ,PALE);who.scale.setScalar(.75);
 const clock=g.disc(-1.5,.75,CZ,.66,.18,C.white);clock.rotation.x=Math.PI/2-.35;g.box(clock,.1,.08,.5,.02,g.mat(C.dark),0,.23,-.2);g.box(clock,.34,.08,.1,.02,g.mat(C.dark),.14,.23,0);
 const post=g.group(1.15,.15,CZ),postM=g.mat(C.blue);g.box(post,.1,1.1,.1,.03,g.mat(C.dark),-.25,.55,0);g.box(post,.6,.4,.08,.03,postM,.08,.9,0);
 const store=g.group(DX,.1,CZ),storeM=g.mat(C.white);for(let i=0;i<3;i++)g.box(store,1.15,.22,.85,.07,i<2?g.mat(C.grey):storeM,0,.13+i*.25,0);
 const pills=[-4.1,-1.5,1.15,DX].map(x=>g.label('',x,0,3.8,''));
 const marker=g.group(X(0),0,-.6);g.box(marker,.06,.08,3,.02,g.mat(C.dark),0,.18,0);
 let id=0,made=[];
 const keys=['freeze','slow','margin','fence'];
 function paint(){
  const on=[cfg.freeze,cfg.slow,cfg.margin>0,cfg.fence];
  const text=['A<i>'+(cfg.freeze?'freezes':'no freeze')+'</i>','Clock<i>'+(cfg.slow?'slow':'right')+'</i>',
   'Stops<i>'+(cfg.margin?cfg.margin+' s early':'at the end')+'</i>','Storage<i>'+(cfg.fence?'refuses old':'takes all')+'</i>'];
  pills.forEach((p,i)=>p.set(text[i],'pill '+(fixed(keys[i])?'':'btn'+(on[i]?' blue':''))));
  who.m.color.set(on[0]?C.blue:PALE);clock.m.color.set(on[1]?C.blue:C.white);postM.color.set(on[2]?C.blue:PALE);storeM.color.set(on[3]?C.blue:C.white);
  const x=X(sim(cfg).stop);flag.position.x=x;flagTag.at(x+.1,1.45,AZ-.55);
 }
 function clear(){id++;made.forEach(o=>o.el?o.el.remove():g.remove(o));made=[];marker.position.x=X(0);ui.out(null)}
 const tag=(text,x,y,z,c)=>{const l=g.label(text,x,y,z,c);made.push(l);return l};
 // a stretch of time on a lane, filled from the left as the marker passes
 function bar(t,len,z,c,h=.36){
  const o=g.group(X(t),.12,z),m=g.mat(c);g.box(o,len*.42-.07,h,.62,.08,m,len*.21,h/2,0);o.m=m;o.t=t;o.len=len;o.visible=false;made.push(o);return o;
 }
 function set(c){for(const k of keys)if(k in c)cfg[k]=c[k];clear();paint()}
 async function run(){
  clear();
  const me=id,r=sim(cfg),bars=[],ev=[];let now=0,used=0;
  const live=()=>me===id;let said=false,froze;
  const once=(...a)=>{if(froze)froze.set('','none');if(!said)tag(...a);said=true};   // the verdict takes the place of 'A froze'
  const draw=t=>{marker.position.x=X(t);for(const b of bars){const q=Math.min(1,Math.max(0,(t-b.t)/b.len));b.visible=q>0;b.scale.x=Math.max(.01,q)}};
  const go=async t=>{const a=now;now=t;if(t>a){await g.tween((t-a)*210,q=>live()&&draw(a+(t-a)*q))}};
  const send=async(from,c,back)=>{
   const b=g.ball(...from,c,.22);made.push(b);await g.move(b,[DX,.9,CZ],380,.9);if(!live())return;
   if(back){g.shake(store);b.m.color.set(C.red);await g.move(b,[DX-1.3,.2,CZ-1],300,.8)}
   g.remove(b);
  };
  for(const v of r.saves){
   const a=bar(v.start,SAVE,AZ,C.white),frozen=v.start>v.check;bars.push(a);
   if(frozen){const f=bar(v.check,FREEZE,AZ,GREY,.14);bars.push(f);ev.push([v.check,async()=>{froze=tag('A froze',X(v.check+4.5),.3,AZ,'pill');g.hop(who);await g.wait(700)}])}
   ev.push([v.land,async()=>{
    if(!v.late){used=v.land;a.m.color.set(C.green);ui.out({used,froze:cfg.freeze});await send([X(v.land)-.2,.7,AZ],C.green);return}
    if(cfg.fence){a.m.color.set(GREY);once('refused',X(Math.min(16.5,Math.max(15,v.start+4.5))),.1,-1,'pill');await send([X(v.land)-.2,.7,AZ],C.white,true)}
    else{a.m.color.set(C.red);bars.filter(b=>b.lane&&b.t<v.land&&b.t+b.len>v.start).forEach(b=>b.m.color.set(C.red));once('two owners',X(Math.min(16.5,Math.max(15,v.start+4.5))),.1,-1,'pill bad');await g.shake(a);await send([X(v.land)-.2,.7,AZ],C.red)}
    await g.wait(300);
   }]);
  }
  for(let t=LEASE;t+SAVE<END;t+=SAVE){
   const b=bar(t,SAVE,BZ,C.white);b.lane=true;bars.push(b);
   ev.push([t+SAVE,async()=>{if(b.m.color.getHexString()!=='ff4a1c')b.m.color.set(C.green)}]);
  }
  // B first shows the storage its newer lease number
  ev.push([LEASE,async()=>{await send([X(LEASE)+.2,.7,BZ],C.white)}]);
  // a save of A that lands during one of B's turns marks that turn, also if B's block is drawn later
  ev.sort((a,b)=>a[0]-b[0]);
  for(const [t,fn] of ev){await go(t);if(!live())return;await fn();if(!live())return}
  await go(END);if(!live())return;
  ui.out({froze:cfg.freeze,used:r.used,late:r.late,harm:r.harm,done:true});
 }
 const names=['Worker A','A’s clock','When A stops','Storage'];
 pills.forEach((p,i)=>{
  if(fixed(keys[i]))return;
  g.button([-4.1,-1.5,1.15,DX][i],.5,2.8,2.4,3,names[i],()=>{
   const k=keys[i];cfg[k]=k==='margin'?[0,2,4][([0,2,4].indexOf(cfg.margin)+1)%3]:!cfg[k];
   clear();paint();onChange({...cfg});g.hop([who,clock,post,store][i]);
  });
 });
 set({});
 return {set,run};
}
