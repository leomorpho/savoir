// The health check model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
export const DB=3;
// check: on (does it answer?) | work (can it do its own work?) | db (and does the database answer?)
// broken: -1 nothing, 0 to 2 that server is stuck, 3 the shared database
export function visit({check,broken}){
 const passes=[0,1,2].map(i=>check==='on'||(broken!==i&&!(check==='db'&&broken===DB)));
 const up=[0,1,2].filter(i=>passes[i]);
 // six visitors in turn; every second one wants a page that needs the database
 const pages=[0,1,2,3,4,5].map(n=>{const db=n%2===1,at=up.length?up[(n>>1)%up.length]:-1;
  return {db,at,ok:at>=0&&at!==broken&&!(db&&broken===DB)}});
 return {passes,up,pages,loaded:pages.filter(p=>p.ok).length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)],NAMES=['A','B','C'];
export const tasks={
 fix:{
  make(r){const stuck=pick(r,[0,1,2]);return {stuck,check:pick(r,['on','db']),broken:pick(r,[-1,stuck,DB])}},
  q:()=>'Choose what the health check asks, so that:',
  goals:[
   {t:'a stuck server gets no visitors',ok:c=>[0,1,2].every(i=>!visit({...c,broken:i}).up.includes(i))},
   {t:'when the database is down, help pages still load',ok:c=>visit({...c,broken:DB}).pages.every(p=>p.db||p.ok)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({check:'work',broken:s.broken<0?DB:s.broken}),
  why:()=>'“Are you on?” lets a stuck server pass. Asking about the database too fails every server at once. “Can you work?” fails only a server whose own fault another server does not share.',
  real:'Balancers and cluster managers remove whatever fails the check. Keep shared services out of it and watch them with alerts instead.'},
 wrong:{
  make(r){const kind=pick(r,['all','stuck']),stuck=pick(r,[0,1,2]);return {kind,stuck,check:'work',broken:-1}},
  q:s=>s.kind==='all'?'Break one thing and change the check, so that not even a help page loads.':'Break one thing and change the check, so that visitors keep being sent to a broken server.',
  solved:(s,c)=>{const r=visit(c);return s.kind==='all'?c.broken===DB&&!r.loaded:c.broken>=0&&c.broken<DB&&r.up.includes(c.broken)},
  answer:s=>s.kind==='all'?{check:'db',broken:DB}:{check:'on',broken:s.stuck},
  why:s=>s.kind==='all'?'Every server shares the database, so all of them fail the check together. Nothing is left to send even a help page to, although the servers themselves work.':'The check only asks whether the server answers. A stuck server still says yes, so it keeps getting visitors and failing them.',
  real:'Some balancers send traffic anyway when every server fails the check. Do not count on it: it also sends visitors to the broken ones.'},
};
export const figures={
 deep:{check:'db',broken:DB,stuck:0},
 shallow:{check:'on',broken:1,stuck:1},
};
export const button='Check, then visit';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the check, a server or the database');
 if(!r.done)return span('',r.loaded===undefined?'The door checks each server':'<b>'+r.loaded+'</b> loaded');
 const stuck=r.broken>=0&&r.broken<DB&&r.up.includes(r.broken);
 const text=!r.up.length?'✗ All servers removed':stuck?'✗ The stuck server gets visitors':r.loaded===6?'✓ Every page loads':'✓ Only database pages fail';
 return span('','<b>'+r.loaded+'</b> of 6 loaded')+span(!r.up.length||stuck?'bad':'good',text);
}
export function board(g,ui,s,{onChange=()=>{}}={}){
 const cfg={check:s.check,broken:s.broken},X=[-3.3,0,3.3],SZ=-2.7,DZ=-5.4,GZ=2.3,QZ=GZ,PALE='#aebfe8',OFF='#59606c';
 const dbLinks=X.map(x=>g.link([x,SZ],[0,DZ])),links=X.map(x=>g.link([x,SZ],[0,GZ]));
 const db=g.group(0,0,DZ),dbM=g.mat('#8a94a6');for(let i=0;i<3;i++){const d=g.disc(0,i*.36,0,.85,.3,'#8a94a6');d.children[0].material=dbM;db.add(d)}
 const racks=X.map(x=>g.rack(x,SZ,C.blue));
 // the door that sends visitors, and checks who may get them
 const door=g.group(0,0,GZ),doorM=g.mat(C.blue);g.box(door,2.1,.55,.8,.18,g.mat(C.white),0,.3,0);g.box(door,1.7,.2,.86,.07,doorM,0,.3,0);
 const serverPills=X.map(x=>g.label('',x,.1,SZ+1.2,'')),dbPill=g.label('',2.55,.6,DZ,''),checkPill=g.label('',0,0,GZ+1.3,'');
 g.label('help page',4.25,.3,GZ-.55,'');g.label('order, uses<i>database</i>',4.25,.3,GZ+1.2,'');
 let id=0,made=[];
 const visitor=(x,y,z,isDb,c=C.white)=>{
  const o=g.group(x,y,z),m=g.mat(c);o.m=m;
  if(isDb)g.box(o,.46,.46,.46,.09,m,0,0,0);else{const b=g.ball(0,0,0,c,.26);b.children[0].material=m;o.add(b)}
  return o;
 };
 visitor(2.4,.3,GZ-.55,false,'#8a94a6');visitor(2.4,.3,GZ+1.2,true,'#8a94a6');
 function paint(){
  X.forEach((x,i)=>{
   const stuck=cfg.broken===i;
   racks[i].face.color.set(stuck?OFF:C.blue);racks[i].lamp(stuck?'off':'ok');
   serverPills[i].set('Server '+NAMES[i]+'<i>'+(stuck?'stuck':'works')+'</i>','pill btn'+(stuck?' bad':''));
  });
  const down=cfg.broken===DB;dbM.color.set(down?'#343b48':'#8a94a6');
  dbPill.set('Database<i>'+(down?'down':'healthy')+'</i>','pill btn '+(down?'bad':'green'));
  checkPill.set('Check asks<i>'+{on:'are you on?',work:'can you work?',db:'database ok too?'}[cfg.check]+'</i>','pill btn blue');
 }
 function clear(){id++;made.forEach(g.remove);made=[];links.forEach(l=>l.visible=true);ui.out(null)}
 function set(c){for(const k of ['check','broken'])if(k in c)cfg[k]=c[k];paint();clear()}
 async function run(){
  clear();paint();
  const me=id,r=visit(cfg),live=()=>me===id,add=o=>{made.push(o);return o};
  ui.out({});
  // the check: a question to each server, and with the deepest one a question from each server to the database
  const probes=X.map(()=>add(g.ball(0,1,GZ,C.white,.2)));
  await Promise.all(probes.map((b,i)=>g.move(b,[X[i],1.2,SZ+.9],550,.8)));if(!live())return;
  if(cfg.check==='db'){
   await Promise.all(probes.map((b,i)=>g.move(b,[0,1.4,DZ+.6],450,.5)));if(!live())return;
   if(cfg.broken===DB){probes.forEach(b=>b.m.color.set(C.red));g.shake(db)}
   await Promise.all(probes.map((b,i)=>g.move(b,[X[i],1.2,SZ+.9],450,.5)));if(!live())return;
  }
  probes.forEach((b,i)=>b.m.color.set(r.passes[i]?C.green:C.red));
  await g.wait(350);if(!live())return;
  await Promise.all(probes.map(b=>g.move(b,[0,1,GZ],450,.8)));if(!live())return;
  probes.forEach(g.remove);
  r.passes.forEach((ok,i)=>{if(ok)return;links[i].visible=false;serverPills[i].set('Server '+NAMES[i]+'<i>removed</i>','pill btn bad');g.shake(racks[i])});
  await g.wait(700);if(!live())return;
  let loaded=0;const count=[0,0,0];
  const queue=r.pages.map((p,n)=>add(visitor(-4.5+n*.55,.3,QZ,p.db)));
  await g.wait(300);if(!live())return;
  for(const [n,p] of r.pages.entries()){
   const v=queue[n];
   await g.move(v,[0,1,GZ],180,.5);if(!live())return;
   if(p.at<0){g.tint(v.m,C.red,120);await g.move(v,[-4.5+n*.55,.3,GZ-1],200,.6)}
   else{
    const spot=[X[p.at]-.6+(count[p.at]%3)*.6,.3+Math.floor(count[p.at]/3)*.5,SZ+3.25];count[p.at]++;
    await g.move(v,[X[p.at],1.1,SZ+1],220,.7);if(!live())return;
    if(p.db&&p.at!==cfg.broken){
     await g.move(v,[0,1.3,DZ+.7],200,.4);if(!live())return;
     await g.move(v,[X[p.at],1.1,SZ+1],200,.4);if(!live())return;
    }
    g.tint(v.m,p.ok?C.green:C.red,120);await g.move(v,spot,200,.6);
   }
   if(!live())return;
   if(p.ok)loaded++;ui.out({loaded});
  }
  ui.out({done:true,loaded:r.loaded,up:r.up,broken:cfg.broken});
 }
 const change=thing=>{paint();clear();onChange({...cfg});g.hop(thing)};
 X.forEach((x,i)=>g.button(x,.9,SZ+.4,2.6,3,'Server '+NAMES[i],()=>{cfg.broken=cfg.broken===i?-1:i;change(racks[i])}));
 g.button(1.2,.6,DZ,4,1.5,'Database',()=>{cfg.broken=cfg.broken===DB?-1:DB;change(db)});
 g.button(0,.4,GZ+.65,3.6,2.1,'What the check asks',()=>{const c=['on','work','db'];cfg.check=c[(c.indexOf(cfg.check)+1)%3];change(door)});
 set({});
 return {set,run};
}
