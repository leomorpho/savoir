// Updates leave old row versions behind. A transaction that keeps one view stops the cleaner from removing
// anything that became old after that view was taken. reader: 'open' (left idle in its transaction) or 'short'
// (ends it). clean: 'rare' or 'often'. limit: a time limit on idle transactions. who: 'analyst' is done, 'job' is not.
import {C} from '../../../../cards/stage.js';
export const UPDATES=6,SMALL=3,ROWS=3;
export function simulate({reader,clean,limit,who}){
 let held=reader==='open',dead=[{row:0},{row:1}],peak=dead.length,cut=false;   // two copies are older than the view
 const ev=[],sweep=()=>{const gone=dead.filter(d=>!held||!d.late);dead=dead.filter(d=>!gone.includes(d));ev.push({t:'sweep',gone,kept:[...dead]})};
 for(let i=0;i<UPDATES;i++){
  const d={row:i%ROWS,late:true};dead.push(d);ev.push({t:'update',d,count:dead.length});peak=Math.max(peak,dead.length);
  if(held&&limit&&i===1){held=false;cut=true;ev.push({t:'cut'})}
  if(clean==='often'||i===UPDATES-1)sweep();
 }
 return {ev,peak,left:dead.length,cut,stuck:held,unfinished:cut&&who==='job'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){return {limit:false,clean:'rare',reader:'open',...pick(r,[{who:'analyst',fixed:['reader']},{who:'analyst',fixed:['limit']},{who:'job',fixed:[]}])}},
  q:s=>(s.who==='job'?'An export job holds its view while it waits for a slow service.':'An analyst reads once, then leaves the transaction open.')+' Set it up so that:',
  goals:[
   {t:'there are never more than 3 old copies at once',ok:c=>simulate(c).peak<=SMALL},
   {t:'no work is left unfinished',ok:c=>!simulate(c).unfinished}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.fixed[0]==='reader'?{limit:true,clean:'often'}:{reader:'short',clean:'often'},
  why:s=>s.fixed[0]==='reader'?'The transaction stays open, so an idle limit has to end it. Then the cleaner can work, and running it often keeps the pile small.'
   :s.who==='job'?'An idle limit would cut the job off halfway. It has to work in short transactions instead, giving up one view over everything.'
   :'With no limit, the reader must end its transaction when it has read. Frequent cleaning then keeps the pile small.',
  real:'Watch for the oldest open transaction, not only the busiest. Set an idle limit, and check that long jobs can cope with it.'},
 break:{
  make(r){return {who:'analyst',fixed:[],...pick(r,[{reader:'short',clean:'often',limit:true},{reader:'open',clean:'rare',limit:true},{reader:'short',clean:'rare',limit:false}])}},
  q:()=>'The cleaner runs often. Make old copies pile up anyway.',
  solved:(s,c)=>c.clean==='often'&&simulate(c).left>SMALL,
  answer:()=>({reader:'open',clean:'often',limit:false}),
  why:()=>'A transaction left open keeps its view. Every copy made old since then might still be asked for, so the cleaner passes and removes none of them.',
  real:'A forgotten session in a database console is enough. It writes nothing and blocks nobody, so nothing points to it.'},
};
export const figures={lunch:{reader:'open',clean:'rare',limit:false,who:'analyst'}};
export const button='Run the updates';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the reader, the clock or the cleaner');
 return (r.cut?span(s.who==='job'?'many':'',s.who==='job'?'Export cut off halfway':'Idle session ended'):'')
  +(r.left===undefined?'':span(r.left>SMALL||r.peak>SMALL?'bad':'good',r.left>SMALL?'✗ '+r.left+' old copies stuck':r.peak>SMALL?'✗ Grew to '+r.peak+' old copies':'✓ Stays small'));
}
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={reader:s.reader,clean:s.clean,limit:s.limit,who:s.who},fixed=k=>(s.fixed||[]).includes(k)&&!open;
 const X=[-1.1,1.2,3.5],Z=-1.5,H=.55,OLD='#8c94a3',SEEN=C.blue;
 let id=0,blocks=[],stacks=[];
 g.slab(1.2,Z,7.3,2.6,'#cdd4de');
 const person=g.person(-3.9,Z,'#b9c0cc');
 const clock=g.disc(-3.3,0,2.4,.7,.2,'#ffffff');g.box(clock,.1,.08,.55,.03,g.mat(C.dark),0,.27,-.2);g.box(clock,.4,.08,.1,.03,g.mat(C.dark),.15,.27,0);
 const broom=g.group(3.2,0,2.4),wood=g.mat(C.dark);g.box(broom,.5,.55,1.3,.12,g.mat('#8fb0f0'),0,.32,0);g.box(broom,1.5,.14,.14,.06,wood,.7,.85,0).rotation.z=.55;
 const count=g.label('',1.2,3.6,Z,'num');
 const pills={reader:g.label('',-3.6,2.55,Z,''),limit:g.label('',-3.3,0,4.2,''),clean:g.label('',3.2,0,4.2,'')};
 let cut=false;
 function paint(){
  const job=cfg.who==='job',on=cfg.reader==='open';
  const cls=(k,blue)=>'pill '+(fixed(k)?'off':'btn'+(blue?' blue':''));
  pills.reader.set((job?'Export job':'Analyst')+'<i>'+(cut?'cut off':on?'keeps its view':job?'small batches':'reads, then ends')+'</i>',cls('reader',on&&!cut));
  pills.limit.set('Idle limit<i>'+(cfg.limit?'on':'off')+(fixed('limit')?', fixed':'')+'</i>',cls('limit',cfg.limit));
  pills.clean.set('Cleaner runs<i>'+(cfg.clean==='often'?'often':'rarely')+'</i>',cls('clean',cfg.clean==='often'));
  person.m.color.set(on&&!cut?C.blue:'#b9c0cc');
 }
 function version(row,colour){
  const m=g.mat(colour),o=g.group(X[row],.22+stacks[row].length*H,Z);o.m=m;g.box(o,1.9,H-.07,1.6,.08,m,0,H/2,0);stacks[row].push(o);blocks.push(o);return o;
 }
 // lower the blocks above a gap
 const settle=ms=>Promise.all(stacks.flatMap((st,row)=>st.map((o,k)=>g.move(o,[X[row],.22+k*H,Z],ms))));
 function fill(){
  blocks.forEach(g.remove);blocks=[];stacks=[[],[],[]];
  const old=[0,1,2].map(row=>row<2?version(row,OLD):null);
  const live=[0,1,2].map(row=>version(row,'#ffffff'));
  return {old,live};
 }
 let now;
 function clear(){id++;cut=false;now=fill();count.set('2 old copies','num');broom.position.set(3.2,0,2.4);ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 async function run(){
  clear();paint();
  const me=id,c={...cfg},r=simulate(c),ok=()=>me===id,dead=[now.old[0],now.old[1]],map=new Map(),live=now.live;
  if(c.reader==='open'){await Promise.all(live.map(o=>{o.seen=true;return g.tint(o.m,SEEN,350)}));if(!ok())return}
  else{await g.hop(person);if(!ok())return}
  for(const e of r.ev){
   if(e.t==='update'){
    const row=e.d.row,under=live[row];map.set(e.d,under);dead.push(under);
    if(!under.seen)g.tint(under.m,OLD,200);
    const o=version(row,'#ffffff');live[row]=o;o.position.y+=1.4;await g.move(o,[X[row],o.position.y-1.4,Z],230);if(!ok())return;
    count.set(e.count+' old copies','num'+(e.count>SMALL?' many':''));
   }else if(e.t==='cut'){
    cut=true;paint();await g.shake(person);if(!ok())return;
    await Promise.all(dead.filter(o=>o.seen).map(o=>g.tint(o.m,OLD,200)));if(!ok())return;
    ui.out({cut:true});
   }else{
    await g.move(broom,[-1.9,0,Z+1.5],c.clean==='often'?150:450);if(!ok())return;
    await g.move(broom,[4.3,0,Z+1.5],c.clean==='often'?260:900);if(!ok())return;
    const gone=e.gone.map(d=>map.get(d)||now.old[d.row]);
    await Promise.all(gone.map(o=>g.move(o,[o.position.x,o.position.y,Z+2.6],170,.6)));if(!ok())return;
    gone.forEach(o=>{g.remove(o);stacks.forEach(st=>{const k=st.indexOf(o);if(k>=0)st.splice(k,1)});dead.splice(dead.indexOf(o),1)});
    await settle(120);if(!ok())return;
    count.set(e.kept.length+' old cop'+(e.kept.length===1?'y':'ies'),'num'+(e.kept.length>SMALL?' many':''));
   }
  }
  if(r.stuck){await Promise.all(dead.map(o=>g.tint(o.m,C.red,300)));if(!ok())return;await g.shake(person);if(!ok())return}
  await g.move(broom,[3.2,0,2.4],250);if(!ok())return;
  ui.out(r);onSent({...c},r);
 }
 const flip={reader:['open','short'],clean:['rare','often'],limit:[false,true]};
 const tap=(k,x,y,z,w,h,label,o)=>{if(fixed(k))return;g.button(x,y,z,w,h,label,()=>{cfg[k]=flip[k][cfg[k]===flip[k][0]?1:0];clear();paint();onChange({...cfg});g.hop(o)})};
 tap('reader',-3.8,1.4,Z,2.4,3.6,'Reader',person);
 tap('limit',-3.3,.2,2.9,3.2,2.8,'Idle limit',clock);
 tap('clean',3.2,.2,2.9,3.2,2.8,'Cleaner',broom);
 set({});
 return {set,run};
}
