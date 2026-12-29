// A report adds up two accounts while a transfer of 2 coins, one all-or-nothing transaction, moves between them.
// when: the transfer commits 'before' the report, 'between' its reads or 'after'. reads: 'two' queries or 'one'.
// view: 'each' read sees the newest, 'one' view for the whole report, or the report 'lock's both accounts first.
import {C} from '../../../../cards/stage.js';
export const START=5,AMT=2;
export function report({when,view,reads,from}){
 const after=[START,START];after[from==='A'?0:1]-=AMT;after[from==='A'?1:0]+=AMT;
 const before=[START,START],during=when==='between';
 // only two separate queries that each take the newest data can straddle the commit
 const seen=when==='before'?after:during&&view==='each'&&reads==='two'?[before[0],after[1]]:before;
 return {seen,after,total:seen[0]+seen[1],waits:during&&view==='lock'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const wrong=c=>report(c).total!==2*START;
export const tasks={
 fix:{
  make(r){const from=pick(r,['A','B']);return {when:'between',from,...pick(r,[{view:'each',reads:'two',fixed:['when','from','reads']},{view:'each',reads:'two',fixed:['when','from','view']},{view:'lock',reads:'two',fixed:['when','from']}])}},
  q:()=>'The transfer commits while the report is running. Set it up so that:',
  goals:[
   {t:'the report adds up money that really existed',ok:c=>!wrong(c)},
   {t:'the transfer never has to wait',ok:c=>!report(c).waits}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>s.fixed.includes('view')?{reads:'one'}:{view:'one'},
  why:s=>s.fixed.includes('view')?'Each query still takes the newest data, so read both accounts in one query. One query sees one moment, and a commit cannot fall between its two halves.'
   :s.view==='lock'?'Locks give a right total by making the transfer wait. One view for the whole report gives it too, and holds nobody up.'
   :'Two queries in one transaction can see two moments. One view for the whole transaction makes both see the same one.',
  real:'Reports, exports and balance checks read many rows while others write. Ask for one view of the data, or fetch it in one query.'},
 break:{
  make(r){const more=r()<.5;return {want:more?'more':'less',when:'before',view:pick(r,['one','lock']),reads:'two',from:more?'B':'A',fixed:[]}},
  q:s=>'Make the report show '+(s.want==='more'?'more money than there is.':'less money than there is.'),
  solved:(s,c)=>s.want==='more'?report(c).total>2*START:report(c).total<2*START,
  answer:s=>({when:'between',view:'each',reads:'two',from:s.want==='more'?'A':'B'}),
  why:s=>'The commit has to fall between two queries that each take the newest data. Money moving '+(s.want==='more'?'from the account read first to the one read later is counted twice.':'from the account read later to the one read first is missed twice.'),
  real:'Such a report is wrong only now and then, when a change lands in the gap. That is why it is so hard to reproduce.'},
};
export const figures={twice:{when:'between',view:'each',reads:'two',from:'A'}};
export const button='Run the report';
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap the clock, the arrow or the report');
 return (r.waits?span('','Transfer had to wait'):'')
  +(r.total===undefined?'':span(r.total===2*START?'good':'bad',r.total===2*START?'✓ Total '+r.total+', as it should be':'✗ Total '+r.total+': '+(r.total>2*START?'counted twice':'money missing')));
}
const next={when:['before','between','after'],view:['each','one','lock'],reads:['two','one'],from:['A','B']};
const text={when:{before:'before report',between:'between reads',after:'after report'},view:{each:'newest each read',one:'one moment',lock:'locks both first'},
 reads:{two:'two queries',one:'one query'}};
export function board(g,ui,s,{onChange=()=>{},onSent=()=>{},open=false}={}){
 const cfg={when:s.when,view:s.view,reads:s.reads,from:s.from},fixed=k=>(s.fixed||[]).includes(k)&&!open;
 const X=[-3.4,3.4],Z=-3,SZ=-.4,TZ=2.7,SX=[-1.05,1.05];
 let id=0,extra=[],coins=[[],[]];
 X.forEach(x=>g.slab(x,Z,2.3,1.9,'#cdd4de'));g.slab(0,SZ,4.2,2,'#f4f6fa');
 const coin=(x,y,z,c='#8fb0f0')=>{const d=g.disc(x,y,z,.6,.2,c);return d};
 const at=(i,k)=>[X[i],.22+k*.23,Z];
 const arrow=g.group(0,.2,Z),am=g.mat('#8c94a3');g.box(arrow,1.6,.26,.3,.1,am,0,.15,0);
 const head=[-1,1].map(d=>{const h=g.box(arrow,.75,.26,.3,.1,am,0,.15,d*.22);h.rotation.y=d*.65;return h});
 const clock=g.disc(-3.7,0,TZ,.65,.2,'#ffffff');g.box(clock,.1,.08,.5,.03,g.mat(C.dark),0,.27,-.18);g.box(clock,.36,.08,.1,.03,g.mat(C.dark),.13,.27,0);
 const who=g.person(3.7,TZ-.3,'#8c94a3');
 const acct=[0,1].map(i=>g.label('',X[i],2.45,Z,'num'));
 const pills={from:g.label('',0,1.9,Z,''),when:g.label('',-3.4,0,4.5,''),view:g.label('',3.5,0,4.2,''),reads:g.label('',0,0,1.6,'')};
 let total='';
 const name=i=>i?'checking':'savings';
 function paint(){
  const i=cfg.from==='A'?0:1;
  head.forEach((h,k)=>h.position.x=(i?-1:1)*.62);head.forEach((h,k)=>h.rotation.y=(k?1:-1)*(i?-.65:.65));
  const cls=(k,on)=>'pill '+(fixed(k)?'off':'btn'+(on?' blue':''));
  pills.from.set('Transfer<i>to '+name(1-i)+'</i>',cls('from'));
  pills.when.set('Transfer runs<i>'+text.when[cfg.when]+'</i>',cls('when'));
  pills.view.set('Report sees<i>'+text.view[cfg.view]+'</i>',cls('view',cfg.view!=='each'));
  pills.reads.set('Report: '+text.reads[cfg.reads]+(total?'<i>'+total+'</i>':''),cls('reads'));
 }
 const count=(i,n)=>acct[i].set((i?'Checking ':'Savings ')+n,'num');
 function clear(){
  id++;extra.forEach(g.remove);extra=[];coins.flat().forEach(g.remove);total='';
  coins=[0,1].map(i=>Array.from({length:START},(_,k)=>coin(...at(i,k))));[0,1].forEach(i=>count(i,START));ui.out(null);
 }
 function set(c){Object.assign(cfg,c);clear();paint()}
 async function run(){
  clear();paint();
  const me=id,c={...cfg},r=report(c),ok=()=>me===id,i=c.from==='A'?0:1,j=1-i;
  const move=async()=>{
   for(let k=0;k<AMT;k++){const d=coins[i].pop();coins[j].push(d);await g.move(d,at(j,coins[j].length-1),420,2);if(!ok())return}
   [0,1].forEach(n=>count(n,r.after[n]));
  };
  // a read copies what one account holds onto the report sheet
  const read=async n=>{
   const z=c.view==='one'?Z+1.45:Z;   // one view: read from the picture taken at the start
   await Promise.all(Array.from({length:r.seen[n]},async(_,k)=>{
    const d=coin(X[n],.22+k*.23,z,'#ffffff');extra.push(d);await g.wait(k*45);if(ok())await g.move(d,[SX[n],.22+k*.23,SZ],520,1.4);
   }));
  };
  if(c.view==='lock')[0,1].forEach(n=>{const p=g.group(X[n]+(n?-.85:.85),.22,Z+.75),d=g.mat(C.dark);g.box(p,.6,.46,.32,.1,g.mat(C.blue),0,.23,0);for(const x of [-.16,.16])g.box(p,.1,.34,.1,.04,d,x,.58,0);g.box(p,.42,.1,.1,.04,d,0,.75,0);extra.push(p);g.hop(p)});
  await g.wait(350);if(!ok())return;
  if(c.when==='before'){await move();if(!ok())return;await g.wait(350);if(!ok())return}
  const during=c.when==='between';
  if(c.view==='one'){
   for(const n of [0,1])for(let k=0;k<r.seen[n];k++){const d=coin(X[n],.22+k*.23,Z+1.45,'#c9ced8');d.m.transparent=true;d.m.opacity=.75;d.kept=true;extra.push(d);g.hop(d)}
   await g.wait(500);if(!ok())return;
  }
  if(c.reads==='one'){
   const both=Promise.all([read(0),read(1)]);
   if(during&&!r.waits)await move();
   await both;
  }else{
   await read(0);if(!ok())return;await g.wait(300);if(!ok())return;
   if(during&&!r.waits){await move();if(!ok())return;await g.wait(300)}
   if(!ok())return;
   if(r.waits){ui.out({waits:true});await Promise.all(coins[i].slice(-AMT).map(g.shake));if(!ok())return}
   await read(1);
  }
  if(!ok())return;
  if(r.waits&&c.reads==='one'){ui.out({waits:true});await Promise.all(coins[i].slice(-AMT).map(g.shake));if(!ok())return}
  total=r.seen[0]+' + '+r.seen[1]+' = '+r.total;paint();
  if(r.total!==2*START)await Promise.all(extra.filter(o=>o.m&&!o.kept).map(o=>g.tint(o.m,C.red)));
  else await Promise.all(extra.filter(o=>o.m&&!o.kept).map(o=>g.tint(o.m,C.green)));
  if(!ok())return;
  await g.wait(250);if(!ok())return;
  if(c.view==='lock'){extra.filter(o=>!o.m).forEach(g.remove);if(during){await move();if(!ok())return}}
  if(c.when==='after'){await move();if(!ok())return}
  ui.out(r);onSent({...c},r);
 }
 const tap=(k,x,y,z,w,h,label,o)=>{if(fixed(k))return;g.button(x,y,z,w,h,label,()=>{cfg[k]=next[k][(next[k].indexOf(cfg[k])+1)%next[k].length];clear();paint();onChange({...cfg});g.hop(o)})};
 tap('from',0,.7,Z,2.6,2,'Transfer direction',arrow);
 tap('when',-3.5,.2,3.4,3,2.6,'Transfer timing',clock);
 tap('view',3.6,.5,3.1,2.8,3,'Report view',who);
 tap('reads',0,.3,.3,4,2.4,'Report queries',g.group());
 set({});
 return {set,run};
}
