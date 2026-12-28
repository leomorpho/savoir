import {rules,pairs} from './logic.js';
import {C} from '../../../cards/stage.js';
const COL=[C.blue,C.red,C.gold],all=a=>Promise.all(a);
// Each scene: setup(g,s,ui) draws the situation, play(s,answer) lists the taps that act an answer out.
// ui: say(text) narrates, go/alt(fn) are the non-scene actions, end(text,good) finishes.
export const games=[
{id:'fenceBreak',trim:[2,20],
 setup(g,s,ui){
  const word={lock:'Lock',work:'Work',check:'Check',save:'Save'},n=s.steps.length,sp=8.4/n,x0=-4.2+sp/2,X=s.steps.map((_,i)=>x0+i*sp);
  g.slab(0,.9,9.6,2.1);X.forEach((x,i)=>{g.disc(x,.22,.9,.62,.12,s.steps[i]==='save'?C.gold:C.white);g.label(word[s.steps[i]],x,.1,2.35,'name')});
  const blue=g.person(-5,.9,C.blue),red=g.person(-1.6,-3.6,C.red),store=g.rack(3.2,-3.4,C.grey,{w:2.2});
  g.label('Storage'+(s.guard?'<i>Rejects old tokens</i>':'<i>Accepts every save</i>'),3.2,2.6,-3.4,'pill '+(s.guard?'green':''));
  g.label('Lock '+(s.forever?'<i>Never expires</i>':'<i>Expires if you stall</i>'),-1.6,2.9,-3.6,'pill');
  const gaps=X.map((x,i)=>{const gx=i?x-sp/2:x-sp/2+.1;return [gx,g.disc(gx,.2,.9,.2,.2,'#8fd3ff')]});
  const run=async (k,a=k)=>{ui.busy();
   let frozen=false;const {why}=rules.fenceBreak.judge(s,k),hop=(o,x,z)=>g.move(o,[x,.3,z],360,.5);
   for(let i=0;i<n;i++){
    if(i===k){await hop(blue,gaps[i][0],.9);await g.tint(blue.m,'#a9dcf5');ui.say(i?'Blue is paused. It still has the lock':'Blue is paused before taking the lock');await g.wait(500);frozen=true;
     if(s.forever&&i>0){await g.shake(red);ui.end('Red cannot get the lock, so nothing is overwritten',a==='safe');return}
     await hop(red,3.2,-1.5);await g.tint(store.face,C.red);ui.say(i?'The lock expires. Red takes it and saves':'Red takes the lock and saves');await hop(red,-1.6,-3.6);await g.wait(500);ui.say('Blue resumes where it stopped');await g.tint(blue.m,C.blue)}
    await hop(blue,X[i],.9);
    if(frozen&&s.steps[i]==='check'&&k>0){await g.shake(blue);ui.end('Blue checks, sees the lock is gone and stops',false);return}
   }
   await hop(blue,3.2,-1.5);
   if(k===0){await g.tint(store.face,C.blue);ui.end('Blue takes a new lock, so its save is current',false)}
   else if(why==='guard'){await g.shake(store);ui.end('Storage rejects Blue’s old token. Red’s work is safe',a==='safe')}
   else{await g.tint(store.face,C.blue);await g.shake(store);ui.end('Blue saves over Red’s newer work',a!=='safe')}};
  gaps.forEach(([x],i)=>g.tap('g'+i,x,.5,.9,Math.min(1.25,sp*.62),2.3,'Freeze before '+word[s.steps[i]],()=>run(i)));
  // 'safe' is acted out with the worst pause there is: right before the save.
  ui.alt(()=>run(n-1,'safe'))},
 play:(s,a)=>[a==='safe'?'alt':'g'+a]},

{id:'fenceGate',trim:[16,16],
 setup(g,s,ui){
  const store=g.rack(3.1,0,C.blue,{w:2.4,n:3});g.link([-5.4,0],[2,0],'#d3d8e0',1.3);
  const mem=g.label('Newest token <b>'+s.seen+'</b>',3.1,3.2,0,'pill blue');let i=0,top=s.seen,cur=null,ready=false;
  const next=async()=>{const t=s.writes[i];cur={b:g.group(-5.6,.2,0),t};g.box(cur.b,1.25,.95,1.05,.17,g.mat(C.gold),0,.5,0);cur.l=g.label(''+t,-5.6,1.5,0,'num');
   ui.say('Save '+(i+1)+': token '+t+(t<top?' is lower than ':t===top?' equals ':' is higher than ')+top);await g.tween(520,q=>{const x=-5.6+5*q*(2-q);cur.b.position.x=x;cur.l.at(x,1.75,0)});await g.wait(350);ready=true;ui.free()};
  const act=async ok=>{if(!ready)return;ready=false;ui.busy();const good=cur.t>=top;
   if(ok){const {b,l}=cur;await g.tween(380,q=>{b.position.x=-.6+q*2.9;l.at(b.position.x,1.75,0)});g.remove(b);l.el.remove()}
   else{const {b,l}=cur;await g.tween(420,q=>{b.position.set(-.6-q*1.5,.2,q*6);b.rotation.y=q;l.at(b.position.x,1.75,b.position.z);l.el.style.opacity=1-q});g.remove(b);l.el.remove()}
   if(ok!==good){await g.shake(store);store.lamp('bad');ui.end(ok?'A stale save got in and overwrote newer work':'A valid save was rejected',false);return}
   if(ok){top=cur.t;mem.set('Newest token <b>'+top+'</b>');g.hop(store).catch(()=>{})}
   if(++i<s.writes.length)await next();else ui.end('Every current save is in, every stale one is out',true)};
  ui.go(()=>act(true));ui.alt(()=>act(false));ui.busy();next().catch(()=>{})},
 play:(s,a)=>a.map(v=>v?'go':'alt')},

{id:'bulkFix',trim:[10,6],
 setup(g,s,ui){
  const names=['Checkout','Search','Reviews'],X=[-3.5,0,3.5];g.slab(-1.9,-.6,6.6,2.5,'#cdd4de');const room=g.slab(3.7,-.6,2.9,2.5,'#b4cdff');
  g.label('Shared pool',-1.9,2.5,-.6,'name');g.label('Separate pool',3.7,2.5,-.6,'name');
  const wk=[-4.3,-3.1,-1.9,-.7,.5].map(x=>g.person(x,-.6,'#aab2c0')).concat([3.1,4.3].map(x=>g.person(x,-.6,'#aab2c0')));
  const nodes=X.map((x,i)=>g.rack(x,3.4,COL[i]));
  X.forEach((x,i)=>g.label((s.vital.includes(i)?'★ ':'')+names[i]+(s.risky.includes(i)?'<i>May hang</i>':''),x,0,5.05,'name'+(s.risky.includes(i)?' bad':'')));
  const run=async a=>{ui.busy();ui.say(names[a]+' gets the separate pool');await g.hop(nodes[a]);await g.wait(500);const {win,hang,down}=rules.bulkFix.judge(s,a);
   for(const h of win?s.risky:[hang]){
    ui.say(names[h]+'’s partner hangs. Its calls hold '+(h===a?'only its own workers':'every shared worker'));nodes[h].lamp('bad');const mine=h===a?[5,6]:[0,1,2,3,4];
    const bs=mine.map(()=>g.ball(X[h],1.2,3.2,COL[h],.24));
    await all(mine.map(async(w,k)=>{await g.wait(k*130);await g.move(bs[k],[wk[w].position.x,2.15,-.6],520,1.1);wk[w].m.color.set(COL[h])}));
    await g.wait(900);
    const dead=[0,1,2].filter(i=>i!==h&&i!==a&&h!==a);
    if(!win){await all(dead.filter(i=>s.vital.includes(i)).map(i=>nodes[i].down()));await g.shake(nodes[down]);ui.end(names[down]+' has no worker left and goes down',false);return}
    await all(s.vital.map(i=>g.hop(nodes[i])));
    mine.forEach(w=>wk[w].m.color.set('#aab2c0'));bs.forEach(g.remove);nodes[h].lamp('ok')}
   ui.end('Every starred service stays up',true)};
  X.forEach((x,i)=>g.tap('n'+i,x,1,3.4,2.6,3.3,'Private room for '+names[i],()=>run(i)))},
 play:(s,a)=>['n'+a]},

{id:'bulkFind',trim:[5,7],
 setup(g,s,ui){
  const names=['Payments','Search','Reviews'],X=[-3.6,0,3.6],P=[-3.6,-1.8,0,1.8,3.6];
  g.slab(0,1.6,9.6,2.1,'#cdd4de');g.label('Workers',0,0,3.15,'name');
  const wk=P.map(x=>g.person(x,1.6,'#aab2c0')),nodes=X.map((x,i)=>g.rack(x,-3,COL[i]));X.forEach((x,i)=>g.label(names[i],x,2.75,-3,'name'));
  for(let i=0;i<4;i++)g.ball(-2.4+i*1.2,.24,4.7,'#8c94a3',.24);g.label('Customers waiting',0,0,5.75,'name bad');
  const other=[0,1,2].filter(i=>i!==s.culprit&&i!==s.busy)[0];
  const jobs=s.culprit==='none'?[0,1,2,s.busy,other??0]:[s.culprit,s.busy,s.culprit,s.busy,s.culprit];
  const loop=async w=>{const c=jobs[w],stuck=c===s.culprit;await g.wait(w*170);
   for(;;){wk[w].m.color.set(COL[c]);const b=g.ball(P[w],1.9,1.6,COL[c],.23);await g.move(b,[X[c],1.3,-2.2],620,.8);
    if(stuck){const y=b.position.y,x=X[c]+(w-2)*.3;b.position.x=x;await g.tween(1e7,q=>{b.position.y=y+Math.sin(g.now/420+w)*.06})}
    await g.move(b,[P[w],1.9,1.6],560,.8);g.remove(b);wk[w].m.color.set('#aab2c0');await g.wait(140)}};
  P.forEach((_,w)=>loop(w).catch(()=>{}));
  const answer=async a=>{ui.busy();const {win,why}=rules.bulkFind.judge(s,a);if(win&&a!=='none')await nodes[a].down();else await (win?g.hop(nodes[1]):g.shake(nodes[a==='none'?1:a]));
   ui.end(a==='none'?(win?'Every call comes back':names[s.culprit]+' calls never come back'):win?names[a]+' calls never come back':a===s.busy||s.culprit==='none'?names[a]+' answers and frees its workers':'No worker is waiting for '+names[a],win)};
  X.forEach((x,i)=>g.tap('n'+i,x,1,-3,2.7,3,names[i],()=>answer(i)));ui.alt(()=>answer('none'))},
 play:(s,a)=>[a==='none'?'alt':'n'+a]},

{id:'stampPredict',trim:[5,8],
 setup(g,s,ui){
  const spot={cache:[-2.9,-1],wait:[0,2.2],db:[3.3,-2.4]};
  g.slab(...spot.cache,3,2.6,'#b4cdff');g.slab(...spot.wait,3.4,2,'#cdd4de');g.slab(...spot.db,3,2.6,'#ffdf94');
  const cache=g.rack(-2.9,-1.6,C.blue),db=g.rack(3.3,-3,C.gold);if(s.expired)cache.face.color.set('#8c94a3');
  g.label('Cache serves<br>everyone',-2.9,0,.95,'name');g.label('One goes,<br>the rest wait',0,0,4.05,'name');g.label('Everyone hits<br>the database',3.3,0,-.4,'name');
  g.label((s.expired?'Copy expired':'Copy is fresh')+(s.stale?'<i>Old copy is OK to serve</i>':''),-2.9,2.6,-1.6,'pill '+(s.expired?'bad':'green'));
  g.label(s.gate?'One rebuild at a time':'No limit',3.3,2.6,-3,'pill '+(s.gate?'blue':''));
  const crowd=Array.from({length:10},(_,i)=>g.ball(-4.5+(i%5)*.55,.24,3.5+Math.floor(i/5)*.6,C.red,.23));
  const answer=async a=>{ui.busy();const t=rules.stampPredict.truth(s),place=(p,i)=>[p[0]-.9+(i%5)*.45,.46,p[1]+.35+Math.floor(i/5)*.5];
   if(s.expired){ui.say('All ten miss: the copy has expired');await all(crowd.map(async(b,i)=>{await g.wait(i*35);await g.move(b,place(spot.cache,i),480,.7)}));await g.wait(200)}
   await all(crowd.map(async(b,i)=>{await g.wait(i*50);const p=t==='wait'?(i?spot.wait:spot.db):spot[t];if(!(s.expired&&t==='cache'&&i))await g.move(b,place(s.stale&&s.expired&&!i?spot.db:p,i),620,1)}));
   if(t==='db')await all([db.down(),g.shake(db)]);else if(s.expired)await g.tint(cache.face,C.blue);
   ui.end({cache:s.stale?'The old copy serves everyone while one request refreshes it':'The cache serves everyone',wait:'One rebuilds the copy, the rest share its result',db:'All ten run the same query at once'}[t],t===a)};
  g.tap('cache',-2.9,.8,-1,3.2,3.6,'Cache serves everyone',()=>answer('cache'));g.tap('wait',0,.3,2.2,3.3,2.6,'One goes, the rest wait',()=>answer('wait'));g.tap('db',3.3,.8,-2.4,3.2,3.6,'Everyone hits the database',()=>answer('db'))},
 play:(s,a)=>[a]},

{id:'stampFix',trim:[4,5],
 setup(g,s,ui){
  const X=[-4,-1.35,1.35,4],names=['Home','Sale','Profile','News'],gate=new Set();
  const db=g.rack(0,-4.2,C.gold,{w:3});g.label('Database',0,2.75,-4.2,'name');
  X.forEach(x=>g.link([x,0],[x*.25,-3.6]));const nodes=X.map((x,i)=>g.rack(x,0,s.items[i].pin?C.green:C.blue));
  X.forEach((x,i)=>g.label(names[i]+'<i>'+(s.items[i].pin?'Never expires':'Expires')+'</i>',x,2.7,0,'pill '+(s.items[i].pin?'green':'')));
  const crowd=X.map((x,i)=>Array.from({length:s.items[i].pop},(_,k)=>g.ball(x,.24,1.7+k*.62,C.red,.24)));
  const guards=X.map(x=>{const p=g.person(x+.72,1.75,C.dark);p.visible=false;return p});
  ui.need=()=>gate.size===2;
  X.forEach((x,i)=>g.tap('n'+i,x,.7,.9,2.3,5,'Guard '+names[i],()=>{if(gate.has(i))gate.delete(i);else if(gate.size<2)gate.add(i);
   guards[i].visible=gate.has(i);if(gate.has(i))g.hop(guards[i]);ui.say(names[i]+' may send one request at a time');ui.free()}));
  ui.go(async()=>{
   ui.say('The copies expire');   await all(nodes.map((o,i)=>s.items[i].pin?g.hop(o):g.tint(o.face,'#8c94a3')));const a=[...gate].sort(),{win,bad}=rules.stampFix.judge(s,a);
   await all(crowd.map((bs,i)=>all(bs.map(async(b,k)=>{if(s.items[i].pin||(gate.has(i)&&k))return;await g.wait(k*90);await g.move(b,[X[i]*.25,1,-3.6],700,1.9);g.remove(b)}))));
   if(!win){await all([db.down(),g.shake(db)]);ui.end(names[bad]+'’s whole line hits the database',false);return}
   await all(nodes.map((o,i)=>g.tint(o.face,o.color)));ui.end('The database gets only a few queries',true)});ui.free()},
 play:(s,a)=>a.map(i=>'n'+i).concat('go')},

{id:'skewOrder',trim:[13,6],
 setup(g,s,ui){
  g.slab(0,-1.4,8.6,3.6,'#b4cdff');g.label('On duty',0,.2,s.on===3?-.3:-1.4,'on2');g.label('Gone',0,0,5.1,'name');g.slab(0,3.3,8.6,2.2,'#cdd4de');
  const X=[-2.5,2.5],ps=X.map((x,i)=>g.person(x,-1.4,COL[i]));if(s.on===3){g.person(0,-1.9,'#8c94a3');g.label('Staying',0,2.2,-1.9,'pill')}
  if(s.recheck)g.label('Checked again when leaving',0,.1,1.3,'pill green');
  const tag=X.map((x,i)=>g.label('Hasn’t looked',x,2.4,-1.4,'pill')),order=[],names=['Blue','Red'];
  const step=async p=>{ui.busy();order.push(p);const {on,log}=rules.skewOrder.run(s,order),[,what,saw]=log[log.length-1];
   ui.say(names[p]+(what==='look'?' looks: '+saw+' on duty':what==='leave'?' leaves':what==='stay'?' is the only one left, so stays':' is stopped at the door'));
   if(what==='look'){await g.hop(ps[p]);tag[p].set('Saw '+saw+' on duty','pill blue')}
   else if(what==='leave'){await g.move(ps[p],[X[p],0,3.3],560,.8);tag[p].at(X[p],2.4,3.3);tag[p].set('Left','pill')}
   else{await g.shake(ps[p]);tag[p].set(what==='stay'?'Alone, so stays':'Door said no','pill bad')}
   if(order.length===4){const {win}=rules.skewOrder.judge(s,order);
    await g.wait(250);ui.end(win?'Nobody is on duty':s.on===3?'The third person is still on duty':log.some(l=>l[1]==='blocked')?'The second check stops the last one':'The last one sees the truth and stays',win===!safe);return}
   ui.free();const left=[0,1].map(i=>order.filter(v=>v===i).length);[0,1].forEach(i=>{if(left[i]===2)t[i].el.disabled=true})};
  const t=X.map((x,i)=>g.tap('p'+i,x,.9,-1.4,2.8,3.2,names[i]+' takes a step',()=>step(i)));
  let safe=false;
  // 'safe' is acted out with the most dangerous order: both look, then both leave.
  ui.alt(async()=>{safe=true;for(const p of [0,1,0,1]){await step(p);await g.wait(450)}})},
 play:(s,a)=>a==='safe'?['alt']:a.map(p=>'p'+p)},

{id:'skewSpot',trim:[5,5],
 setup(g,s,ui){
  const Z=[-3.9,0,3.9],rows=[],P=[C.blue,C.gold],bx=[-1.15,1.15];
  Z.forEach((z,r)=>{g.slab(0,z,9.8,2.9,'#cdd4de');g.label('ABC'[r],0,.3,z-.9,'num');const k=pairs[s.pairs[r]];
   const bl=bx.map((x,i)=>{const o=g.group(x,.22,z);o.m=g.mat(k.start[i]?C.green:'#4a5160');g.box(o,1.35,.85,1.1,.17,o.m,0,.44,0);const t=g.label(k.start[i]?'On':'Off',x,.75,z+.6,'on');o.turn=v=>{t.set(v?'On':'Off');return g.tint(o.m,v?C.green:'#4a5160')};return o});
   const pp=[-4.1,4.1].map((x,i)=>g.person(x,z,P[i]));
   k.acts.forEach((a,i)=>g.label(a?(a[0]?'Right':'Left')+(a[1]?' on':' off'):'Looks',i?2.75:-2.75,.35,z+.35,'pill '+(a?(a[1]?'green':'bad'):'')));
   rows.push({bl,pp,k});g.tap('r'+r,0,.8,z,10,3.6,'Pair '+'ABC'[r],()=>answer(r))});
  const answer=async a=>{ui.busy();const {bl,pp,k}=rows[a],{win,why}=rules.skewSpot.judge(s,a);
   ui.say('Pair '+'ABC'[a]+': both read, then both write');await all(pp.map(p=>g.hop(p)));await g.wait(600);
   if(why==='same')await all([g.shake(pp[1]),bl[0].turn(0)]);else if(why==='raise')await all([g.shake(pp[0]),bl[1].turn(1)]);
   else await all(k.acts.map(x=>x&&bl[x[0]].turn(0)));
   if(win)await all(bl.map(b=>g.shake(b)));
   ui.end({skew:'Different rows, so both commit. Both are off',same:'Both write the left row, so one is rejected',raise:'Blue saw the right row off, so it changes nothing',look:'Only one of them writes'}[why],win)}},
 play:(s,a)=>['r'+a]},
];
