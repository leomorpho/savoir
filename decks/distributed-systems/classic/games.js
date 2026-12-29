import {rules} from './logic.js';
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
];
