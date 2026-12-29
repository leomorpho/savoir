// The conflicting writes model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
export const NAMES=['A','B'];
// merge: latest | both | item. same: both change the milk. skew: whose clock is 10 minutes ahead (-1: nobody). first: who edits first
export function combine({merge,same,skew,first}){
 const stamp=[0,1].map(i=>(i===first?0:5)+(skew===i?10:0)),winner=stamp[0]>stamp[1]?0:1;
 return {stamp,winner,lost:merge==='latest'?[1-winner]:[],asks:merge==='both'?'cart':merge==='item'&&same?'milk':''};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const first=pick(r,[0,1]);return {first,skew:pick(r,[-1,first]),same:false,merge:pick(r,['latest','both'])}},
  q:()=>'Two regions edit one cart while cut off. Set the merge rule so that:',
  goals:[
   {t:'no change is silently thrown away, whatever the clocks say',ok:c=>[-1,0,1].every(skew=>[false,true].every(same=>!combine({...c,skew,same}).lost.length))},
   {t:'two different items both arrive without a question',ok:c=>{const r=combine({...c,same:false});return !r.lost.length&&!r.asks}}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({merge:'item'}),
  why:()=>'Latest wins throws a whole cart away. Keeping both loses nothing, but asks even when the changes do not touch. Item by item combines different items and asks only where both changed the same one.',
  real:'Carts, shared documents and databases that accept writes in several regions all face this. Decide which changes can be combined safely before you pick a rule.'},
 lose:{
  make:r=>({first:pick(r,[0,1]),skew:-1,same:pick(r,[false,true]),merge:pick(r,['both','item'])}),
  q:s=>'Region '+NAMES[s.first]+' edits first, then region '+NAMES[1-s.first]+'. Make the later edit vanish without a word.',
  solved:(s,c)=>combine(c).lost.includes(1-s.first),
  answer:s=>({merge:'latest',skew:s.first}),
  why:s=>'Latest wins compares time stamps, not what really happened. With region '+NAMES[s.first]+'’s clock ahead, its older edit looks newer, so the later one is thrown away.',
  real:'Several databases offer latest-wins by time stamp. A machine with a fast clock then wins arguments it should lose, and no error is raised.'},
};
export const figures={
 latest:{merge:'latest',same:false,skew:-1,first:0},
 same:{merge:'item',same:true,skew:-1,first:0},
};
export const button='Edit, then reconnect';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap a clock, the edits or the merge rule');
 if(!r.done)return span('','The regions are cut off');
 return r.lost.length?span('bad','✗ Region '+NAMES[r.lost[0]]+'’s change is gone')
  :span('good',r.asks?'✓ Nothing lost: asks about the '+r.asks:'✓ Both changes are in the cart');
}
const time=m=>'12:'+String(m).padStart(2,'0');
export function board(g,ui,s,{onChange=()=>{}}={}){
 const cfg={merge:s.merge,same:s.same,skew:s.skew,first:s.first},SX=[-3.4,3.4],CZ=-1.5,MZ=1.2,PALE='#aebfe8',GREY='#7d8799';
 const racks=SX.map(x=>g.rack(x,-3.6,PALE,{n:1}));
 const wire=g.link([-2.3,-3.6],[2.3,-3.6],C.dark,.16),wall=g.box(g.group(0,0,-3.6),.18,1.1,1,.05,g.mat(C.dark),0,.55,0);
 SX.forEach(x=>g.slab(x,CZ,2.8,1.7));g.slab(0,MZ,4.4,1.7,'#bcc6d6');
 const heads=SX.map((x,i)=>g.label('',x,2.55,-3.6,'')),carts=SX.map(x=>g.label('',x,.1,-.25,'')),merged=g.label('',0,.1,2.45,'');
 const clocks=SX.map((x,i)=>{const d=g.disc(i?4.35:-4.35,.75,.9,.55,.16,C.white);d.rotation.x=Math.PI/2-.35;
  const hand=g.group(0,.2,0,d);g.box(hand,.09,.06,.42,.02,g.mat(C.dark),0,0,-.18);d.hand=hand;return d});
 const clockPills=[0,1].map(i=>g.label('',i?3.95:-3.95,0,2.4,''));
 const editPill=g.label('',-1.7,0,4.45,''),rulePill=g.label('',1.1,0,4.45,'');
 let id=0,made=[];
 const changes=i=>cfg.same?{milk:i?3:2}:{milk:1,[i?'eggs':'bread']:1};
 const words=c=>['milk'+(c.milk>1?' ×'+c.milk:''),c.bread&&'bread',c.eggs&&'eggs'].filter(Boolean).join(', ');
 // a cart is a few things on a tray: milk cartons, a loaf of bread, eggs
 function items(c,x,z,red){
  const out=[],add=(dx,dz,draw)=>{const o=g.group(x+dx,.22,z+dz),m=g.mat(red||C.white);draw(o,m);o.m=m;made.push(o);out.push(o);return o};
  for(let k=0;k<(c.milk||0);k++)add(-.85+k*.46,-.25,(o,m)=>{g.box(o,.36,.62,.36,.07,m,0,.31,0);g.box(o,.18,.12,.18,.03,g.mat(C.blue),0,.68,0)});
  if(c.bread)add(.55,-.45,(o,m)=>{m.color.set(red||GREY);g.box(o,.82,.36,.48,.17,m,0,.18,0)});
  if(c.eggs)add(.55,.35,(o,m)=>{m.color.set(red||PALE);for(const d of [-.34,0,.34]){const e=g.ball(d,.17,0,C.white,.17);e.children[0].material=m;o.add(e)}});
  return out;
 }
 function paint(){
  clocks.forEach((d,i)=>{const on=cfg.skew===i;d.m.color.set(on?C.blue:C.white);d.hand.rotation.y=on?-2.1:0;
   clockPills[i].set(NAMES[i]+'’s clock<i>'+(on?'10 min fast':'is right')+'</i>','pill btn'+(on?' blue':''))});
  editPill.set('Edits<i>'+(cfg.same?'same item':'two items')+'</i>','pill btn'+(cfg.same?' blue':''));
  rulePill.set('Merge<i>'+{latest:'latest wins',both:'keep both, ask',item:'item by item'}[cfg.merge]+'</i>','pill btn blue');
 }
 function clear(){
  id++;made.forEach(g.remove);made=[];ui.out(null);wall.visible=true;wire.visible=false;
  heads.forEach((h,i)=>h.set('Region '+NAMES[i]+'<i>edits '+(cfg.first===i?'first':'second')+'</i>','pill'));
  carts.forEach((l,i)=>{l.set('milk','');l.at(SX[i],.1,-.25);items({milk:1},SX[i],CZ)});merged.set('Merged cart','');
 }
 function set(c){for(const k of ['merge','same','skew'])if(k in c)cfg[k]=c[k];paint();clear()}
 async function run(){
  clear();
  const me=id,r=combine(cfg),live=()=>me===id,own=[];
  ui.out({});
  // the two edits, one after the other
  made.forEach(g.remove);made=[];
  SX.forEach((x,i)=>own[i]=items({milk:1},x,CZ));
  for(const i of [cfg.first,1-cfg.first]){
   await g.wait(350);if(!live())return;
   own[i].forEach(g.remove);own[i]=items(changes(i),SX[i],CZ);own[i].forEach(o=>g.hop(o));
   carts[i].set(words(changes(i)),'');
   heads[i].set('Region '+NAMES[i]+'<i>saved at '+time(r.stamp[i])+'</i>','pill');
   await g.wait(650);if(!live())return;
  }
  wall.visible=false;wire.visible=true;await g.wait(400);if(!live())return;
  const fly=async(list,dx,ms=700,from=list.length&&list[0].position.x<0?0:1)=>{carts[from].set('','none');await Promise.all(list.map(o=>g.move(o,[o.position.x+dx,o.position.y,o.position.z+MZ-CZ],ms,1)))};
  if(cfg.merge==='latest'){
   const w=r.winner,l=1-w;
   merged.set('newest: '+time(r.stamp[w]),'');
   await fly(own[w],-SX[w]);if(!live())return;
   merged.set(words(changes(w)),'');
   own[l].forEach(o=>o.children.forEach(m=>m.material===o.m&&o.m.color.set(C.red)));
   carts[l].set('thrown away','pill bad');carts[l].at(SX[l],1,CZ);await Promise.all(own[l].map(o=>g.shake(o)));if(!live())return;
   await Promise.all(own[l].map(o=>g.move(o,[o.position.x*1.15,-1.4,o.position.z+1],600,.8)));own[l].forEach(o=>o.visible=false);
  }else if(cfg.merge==='both'){
   for(const i of [0,1]){await fly(own[i],-SX[i]+(i?1.15:-1.15)*(cfg.same?1:.9));if(!live())return}
   merged.set('Which cart? Ask','pill');
  }else if(cfg.same){
   for(const i of [0,1]){await fly(own[i],-SX[i]+(i?1.15:-.75));if(!live())return}
   merged.set('milk ×2 or ×3? Ask','pill');
  }else{
   await fly(own[0],-SX[0]);if(!live())return;
   // the second milk is the same milk: only the new item is added
   own[1][0].visible=false;await fly(own[1].slice(1),-SX[1]);if(!live())return;
   merged.set('milk, bread, eggs','pill');
  }
  await g.wait(250);if(!live())return;
  ui.out({done:true,lost:r.lost,asks:r.asks});
 }
 const change=thing=>{paint();clear();onChange({...cfg});g.hop(thing)};
 [0,1].forEach(i=>g.button(i?3.95:-3.95,.5,1.7,2.4,2.6,NAMES[i]+'’s clock',()=>{cfg.skew=cfg.skew===i?-1:i;change(clocks[i])}));
 g.button(-1.7,.2,4.45,2.5,1.6,'Edits',()=>{cfg.same=!cfg.same;change(racks[0])});
 g.button(1.1,.2,4.45,2.7,1.6,'Merge rule',()=>{const m=['latest','both','item'];cfg.merge=m[(m.indexOf(cfg.merge)+1)%3];change(racks[1])});
 set({});
 return {set,run};
}
