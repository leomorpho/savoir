// A loop that writes one page of history per round, then a crash. Pure rules first, then the board.
import {C} from '../../../../cards/stage.js';
export const LIMIT=12;
// every = start fresh after so many rounds (0: never), total / order / past = what the new record is given
export function loop({every,total,order,past,rounds,max=8}){
 const fresh=every?every*Math.floor((rounds-1)/every):0;          // the round of the last fresh start
 const pages=rounds-fresh+(past?fresh:0);                          // old pages handed over are in the new record again
 const ended=pages>LIMIT,sum=fresh&&!total?rounds-fresh:rounds,handled=!fresh||order;
 const slow=pages>max,ok=!ended&&sum===rounds&&handled&&!slow;
 return {fresh,pages,ended,sum,handled,slow,ok};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const rarest=c=>[0,8,4].find(every=>{const l=loop({...c,every,past:false});return !l.ended&&!l.slow});
const start={every:0,total:false,order:false,past:false};
export const tasks={
 fix:{
  make:r=>({...start,...pick(r,[{rounds:11,max:7},{rounds:15,max:7},{rounds:15,max:3},{rounds:14,max:6},{rounds:14,max:3}])}),
  q:s=>'A run loops '+s.rounds+' rounds, then its machine crashes. Coming back may take '+s.max+' pages of rereading. Set it up so that:',
  goals:[
   {t:'the run comes back within that many pages',ok:c=>{const l=loop(c);return !l.ended&&!l.slow}},
   {t:'the total and the waiting order survive',ok:c=>{const l=loop(c);return !l.ended&&l.sum===c.rounds&&l.handled}},
   {t:'it starts fresh no more often than needed',ok:c=>c.every===rarest(c)}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({every:rarest(s),total:true,order:true,past:false}),
  why:s=>'Starting fresh every '+rarest(s)+' rounds leaves '+loop({...s,...tasks.fix.answer(s)}).pages+' pages to reread. The new record needs where things stand (the total) and what is still to do (the order). Old pages would only make it long again.',
  real:'Long-running loops, such as billing or inbox processing, start a new record every so often. The hand-over is a short state, chosen on purpose.'},
 break:{
  make(r){const want=pick(r,['order','total','ended']);return {...start,want,rounds:want==='ended'?15:pick(r,[11,14,15]),total:true,order:true,every:4}},
  q:s=>({order:'Make it go wrong: the run comes back quickly with the right total, but the waiting order is gone.',
   total:'Make it go wrong: the run comes back quickly and handles the waiting order, but its total is wrong.',
   ended:'The run does start fresh. Make the system end it anyway, for a history that is too long.'})[s.want],
  solved:(s,c)=>{const l=loop(c);return s.want==='ended'?c.every>0&&l.ended
   :c.every>0&&!l.ended&&!l.slow&&(s.want==='order'?!l.handled&&l.sum===c.rounds:l.handled&&l.sum!==c.rounds)},
  answer:s=>s.want==='ended'?{past:true}:s.want==='order'?{order:false}:{total:false},
  why:s=>({order:'The order had arrived but was not handled when the run started fresh. It was only in the old record, and the new run does not read that.',
   total:'The new record starts empty. A total that is not handed over starts again from nothing, although the old record still has every page.',
   ended:'Handing over the old pages puts the whole past into the new record. It is as long as before, so starting fresh gained nothing.'})[s.want],
  real:'After a fresh start, a forgotten field shows up as repeated welcome emails, reset counters or lost requests. Handing over everything brings the size problem back.'},
};
export const figures={
 grow:{every:0,total:true,order:true,past:false,rounds:11},
 forget:{every:4,total:false,order:true,past:false,rounds:11},
};
export const button='Loop, then crash';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the pages or what is handed over');
 if(r.read===undefined)return span('','Round <b>'+r.round+'</b>');
 const bad=r.ended?'✗ Run ended: history too long':r.sum<r.rounds?'✗ Total is wrong':!r.handled?'✗ Waiting order lost':r.slow?'✗ Slow to come back':'';
 return (r.ended?'':span(r.slow?'many':'','Reread <b>'+r.pages+'</b> pages'))+span(bad?'bad':'good',bad||'✓ Back, nothing lost');
}
const H=.17,BASE=1.3,PX=-.4,PZ=-1.6,Y=k=>BASE+.08+k*H,PAGE='#ffffff',OLD='#aebfe8';
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={every:s.every,total:s.total,order:s.order,past:s.past,rounds:s.rounds,max:s.max};
 let id=0,things=[];
 const base=g.slab(PX,PZ,2.3,1.7,C.floor,BASE),machine=g.rack(-3.9,-1.9,C.blue,{w:1.6});
 g.slab(3.6,-2.2,2.1,1.6,'#aab1bd');
 g.box(g.group(PX+1.4,0,PZ),.12,Y(LIMIT),.12,.04,g.mat('#8a94a6'),0,Y(LIMIT)/2,0);
 g.box(g.group(PX+1.1,Y(LIMIT),PZ),.8,.08,.12,.03,g.mat('#8a94a6'),0,0,0);
 g.label('Limit '+LIMIT,PX+2.35,Y(LIMIT),PZ);
 g.label('Old records',3.8,.2,-.8);
 // what can be handed over: the total, the waiting order, the old pages
 const coins=g.group(-3.6,0,1.35),mail=g.group(0,0,1.45),folder=g.group(3.6,0,1.4);
 const coinM=[0,1,2].map(k=>{const d=g.disc(0,k*.24,0,.62,.2,OLD);coins.add(d);return d.m});
 const env=g.mat('#ffffff');g.box(mail,1.4,.2,.95,.05,env,0,.14,0);for(const d of [-1,1])g.box(mail,.82,.03,.09,.01,g.mat('#8a94a6'),d*.3,.26,-.12).rotation.y=d*.55;
 const oldM=g.mat('#d5d9e0');[0,1,2,3].forEach(k=>g.box(folder,1.3,.14,1,.04,oldM,k%2*.08,.1+k*.15,0));
 const lf=g.label('',PX,.6,-.65),lm=g.label('',-3.9,3.25,-1.9),ln=g.label('',PX,4.45,PZ,'num none');
 const lt=g.label('',-3.6,0,2.95),lo=g.label('',0,0,2.95),lp=g.label('',3.6,0,2.95);
 const item=(l,name,on,m)=>{l.set(name+'<i>'+(on?'handed over':'left behind')+'</i>','pill btn'+(on?' blue':''));if(m)m.forEach(x=>x.color.set(on?C.blue:'#d5d9e0'))};
 function paint(sum){
  lf.set('Start fresh<i>'+(cfg.every?'every '+cfg.every+' rounds':'never')+'</i>','pill btn'+(cfg.every?' blue':''));
  item(lt,'Total'+(sum===undefined?'':' '+sum),cfg.total,coinM);item(lo,'Waiting order',cfg.order);item(lp,'Old pages',cfg.past,[oldM]);
  env.color.set(cfg.order?'#8fabff':'#ffffff');
 }
 const copy=()=>({every:cfg.every,total:cfg.total,order:cfg.order,past:cfg.past});
 function clear(){id++;things.forEach(g.remove);things=[];machine.lamp('ok');machine.face.color.set(C.blue);lm.set('Machine','');ln.set('','num none');ui.out(null)}
 function set(c){Object.assign(cfg,c);clear();paint()}
 async function run(){
  clear();paint(0);
  const me=id,live=()=>me===id,r=loop(cfg),n=cfg.rounds;
  const go=async(o,to,ms,arc=0)=>{await g.move(o,to,ms,arc);return live()},rest=async ms=>{await g.wait(ms);return live()};
  let stack=[],letter=null,sum=0,old=0;
  const page=(y,c)=>{const p=g.group(PX,y,PZ);g.box(p,1.7,.13,1.25,.04,p.m=g.mat(c),0,0,0);things.push(p);stack.push(p);return p};
  const count=()=>ln.set(stack.length+'<i>pages</i>','num'+(stack.length>(cfg.max||8)?' many':''));
  for(let i=1;i<=n;i++){
   const p=page(Y(stack.length)+.8,PAGE);if(!await go(p,[PX,Y(stack.length-1),PZ],110))return;
   count();paint(++sum);ui.out({round:i});
   if(stack.length>LIMIT){for(const x of stack)g.tint(x.m,C.red,250);if(!await rest(600))return;ui.out({...r,rounds:n,read:0});onSent(copy(),r);return}
   // an order arrives and waits, just before a fresh start
   if(i===(r.fresh||n-1)){
    letter=g.group(-5,1,-.5);const m=g.mat('#8fabff');letter.m=m;g.box(letter,.9,.14,.62,.04,m,0,0,0);g.box(letter,.5,.03,.07,.01,g.mat('#8a94a6'),0,.09,0);things.push(letter);
    if(!await go(letter,[PX-1.6,1.4,PZ+.6],380,.8)||!await rest(200))return;
   }
   if(cfg.every&&i%cfg.every===0&&i<n){
    if(!await rest(250))return;
    const gone=stack,k=old;old+=gone.length;stack=[];
    gone.forEach((x,j)=>g.move(x,[3.6,.3+(k+j)*.08,-2.2],350,1));
    if(letter&&!cfg.order){g.tint(letter.m,C.red,200);g.move(letter,[3.6,.45+old*.08,-2.2],380,1.6);letter=null}
    if(!await rest(420))return;
    if(!cfg.total){sum=0;paint(0);g.shake(coins);if(!await rest(350))return}
    if(cfg.past){for(let j=0;j<i;j++)page(Y(j),OLD);stack.forEach(x=>g.hop(x));if(!await rest(380))return}
    count();if(!cfg.past)ln.set('0<i>pages</i>','num');
    if(!await rest(150))return;
   }
  }
  if(!await rest(200))return;
  machine.down();lm.set('Machine<i>crashed</i>','bad');if(!await rest(450))return;
  machine.up();
  for(let k=0;k<stack.length;k++){
   lm.set('Machine<i>rereads '+(k+1)+' of '+stack.length+'</i>','');g.tint(stack[k].m,C.green,120);
   if(!await rest(150))return;
  }
  if(letter){g.tint(letter.m,C.green,200);if(!await go(letter,[PX-1.6,2.4,PZ+.6],300))return}
  ui.out({...r,rounds:n,read:r.pages});onSent(copy(),r);
 }
 const tap=(x,y,z,w,h,name,change,hop)=>g.button(x,y,z,w,h,name,()=>{change();clear();paint();onChange(copy());g.hop(hop)});
 tap(PX,1.3,-.9,2.7,3.6,'Start fresh',()=>cfg.every={0:8,8:4,4:0}[cfg.every],base);
 tap(-3.6,.4,2.1,3,2,'Total',()=>cfg.total=!cfg.total,coins);
 tap(0,.4,2.1,3,2,'Waiting order',()=>cfg.order=!cfg.order,mail);
 tap(3.6,.4,2.1,3,2,'Old pages',()=>cfg.past=!cfg.past,folder);
 set({});
 return {set,run};
}
