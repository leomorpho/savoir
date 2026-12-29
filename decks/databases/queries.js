// Drawing primitives shared by query cards; each view encodes its own mechanism.
import {C} from '../../cards/stage.js';
const DIM='#59606c',NEUTRAL='#8a94a6';
export function draw(spec,simulate,g,ui,s,{onChange=()=>{},onSent=()=>{}}={}){
 const cfg={...s};let token=0,objects=[],tags=[];
 const pills=spec.controls.map((c,i)=>g.label('',i?2.7:-2.7,0,4.9,'pill btn blue'));
 pills.forEach(l=>Object.assign(l.el.style,{width:'43%',boxSizing:'border-box',whiteSpace:'normal'}));
 const keep=o=>(objects.push(o),o);
 const label=(text,x,z,y=.1,cls='')=>{const l=g.label(text,x,y,z,cls);tags.push(l);return l};
 const box=(x,z,w,d,col=NEUTRAL,h=.5,y=0)=>{const b=keep(g.group(x,y,z));g.box(b,w,h,d,Math.min(.07,h/3),g.mat(col),0,h/2,0);return b};
 const ball=(x,y,z,col,r=.3)=>keep(g.ball(x,y,z,col,r));
 const disc=(x,y,z,r,h,col)=>keep(g.disc(x,y,z,r,h,col));
 const person=(x,z,col=NEUTRAL)=>keep(g.person(x,z,col));
 const line=(a,b,col,w=.14)=>keep(g.link(a,b,col,w));
 function clean(){objects.forEach(g.remove);objects=[];tags.forEach(l=>l.el.remove());tags=[]}
 const views={
  trips(r,p){
   const n=cfg.size,trips=cfg.fetch===0?n+1:cfg.fetch===1?2:1;
   for(let k=0;k<n;k++)box(-3.9+(k%2)*.85,-2.2+Math.floor(k/2)*1.15,.7,.85,C.white,.35);
   label(n+' orders',-3.45,2.7);
   for(let i=0;i<3;i++)disc(3.6,i*.55,0,1.15,.48,NEUTRAL);
   label('database',3.6,2.2);
   if(cfg.index){box(3.6,-2.6,1.6,1,C.white,.2);for(let k=0;k<3;k++)box(3.6,-2.9+k*.3,1.2,.1,DIM,.05,.2);label('index',3.6,-4.1)}
   if(p)for(let k=0;k<trips;k++){
    const z=trips===1?0:trips===2?k*1.8-.9:-2.8+k*5.2/(trips-1),col=trips>2?C.gold:C.green;
    line([-2.4,z],[2.3,z],col,.1);box(-.2,z,cfg.fetch===2?1.7:.9,.42,col,.35);
   }
   if(p)label(trips+(trips===1?' trip':' trips'),-.2,-4.1);
  },
  bits(r,p){
   const bits=cfg.variant===0?[0,2]:[1,3],wanted=(cfg.variant===0?[[0,2],[0,2],[1,3]]:[[1,3],[0,2],[1,3]])[cfg.key],name='ABC'[cfg.key];
   label('filter bits',0,-5.6);
   for(let k=0;k<4;k++){const x=-3.3+k*2.2,on=bits.includes(k);box(x,-2,1.7,1.5,on?NEUTRAL:DIM,on?1:.15);label(on?'1':'0',x,-.55,.1,'num');
    if(wanted.includes(k))ball(x,on?1.45:.6,-2,p?(on?C.green:C.red):C.white,.4)}
   label('balls: key '+name,0,.7);
   box(-2.4,1.8,2,1.4,p===2&&r.read?(cfg.key===0?C.green:C.gold):C.white,.45);label('file: only A',-2.4,3.15);
   if(p===2&&r.read){line([-1,.9],[-2,1.6],NEUTRAL);label(cfg.key===0?'A found':'no '+name,.1,2.1)}
   if(p===2&&r.maybe&&!r.read){const bad=cfg.key!==0;box(2.4,1.8,2,1.4,bad?C.red:C.green,.2);label('“'+name+' exists”',2.4,3.15)}
   if(p===2&&!r.maybe){box(2.4,1.8,2,1.4,C.green,.2);label('“no '+name+'”',2.4,3.15)}
  },
  calendar(r,p){
   const safe=cfg.guard===2||(cfg.guard===1&&cfg.importer===0);
   [11,12,13].forEach((t,k)=>{const x=(k-1)*1.75;box(x,-.9,1.55,1.8,C.white,.2);label(t+':00',x,-3.3)});
   label('room '+cfg.room,0,-4.8);
   person(-3.9,1.2);person(3.9,1.2);label('writer A',-3.9,2.6);label(cfg.importer?'importer':'writer B',3.9,2.6);
   box(p?0:-2.6,p?-.9:1.4,1.2,1.2,p?(safe?C.green:C.red):C.white,.5,p?.2:0);
   const late=p===2;
   box(late&&!safe?.15:late?1.9:2.6,late&&!safe?-.8:1.4,1.2,1.2,late?(safe?DIM:C.red):C.white,.5,late&&!safe?.72:0);
   if(late&&safe)label(cfg.guard===1?'B waits':'refused',1.7,2.9);
   if(cfg.guard===1){box(-3.5,-.9,.9,.7,C.gold,.7);const u=keep(g.group(-3.5,.7,-.9)),m=g.mat(NEUTRAL);for(const d of [-.25,.25])g.box(u,.13,.55,.13,.04,m,d,.2,0);g.box(u,.63,.13,.13,.04,m,0,.5,0);label('room lock',-3.5,-2.6,.3)}
   if(cfg.guard===2){for(const x of [-.9,.9])box(x,-.9,.16,2,DIM,1.2);label('one per slot',0,1.4)}
   if(cfg.guard===0&&p)label('no row to lock',0,1.4);
  },
  durable(r,p){
   const xs=[-3.75,-1.25,1.25,3.75],power=p===2&&cfg.failure===1,crash=p===2&&cfg.failure===0;
   ['program','OS cache','drive cache','disk'].forEach((name,i)=>{
    const dead=(power&&i<3)||(crash&&i===0);
    if(i<3)box(xs[i],0,2,2.4,dead?DIM:C.floor,.3);else for(let k=0;k<3;k++)disc(xs[i],k*.2,0,1.1,.18,NEUTRAL);
    label(name,xs[i],i%2?-2.6:2.2);
   });
   line([2.5,-2],[2.5,1.9],C.gold,.18);label('survives power →',2.5,-4);
   const done=p>0;
   if(cfg.confirm===2){
    box(xs[done?3:1],.5,.9,.8,done?C.gold:C.white,.5,done?.6:.3);
    box(xs[1],-.4,.9,.8,power?C.red:C.white,power?.15:.5,.3);
    if(done)label('page before log',2.4,3.1);
   }else{
    const at=done&&cfg.confirm===1?3:1,lost=power&&at<3;
    box(xs[at],0,1,1,lost?C.red:p===2?C.green:C.white,lost?.15:.6,at===3?.6:.3);
   }
   if(done){ball(xs[0],1.5,0,C.green,.35);label('“saved”',xs[0],-4,.1)}
   if(p===2)label(cfg.failure?'power cut':'program crash',-1.6,3.1);
  },
  runs(r,p){
   const eager=cfg.merge===1,inplace=cfg.merge===2,merged=eager&&p===2,runs=inplace||merged?1:3;
   ['A','B','C'].forEach((t,k)=>label(t,-1.9+k*2,-4.2));
   for(let row=0;row<runs;row++){
    const z=runs===1?-.6:-2.5+row*1.9;
    label(inplace?'in place':merged?'merged':'file '+(row+1),-4,z);
    for(let k=0;k<3;k++){
     const x=-1.9+k*2,cost=p===2&&cfg.work===0&&(merged||inplace);
     box(x,z,1.7,1.2,cost?C.gold:row===2||runs===1?C.white:NEUTRAL,.45);
     if(inplace&&p)for(let j=0;j<3;j++)box(x-.45+j*.45,z,.28,.6,cfg.work===0?C.gold:DIM,.2,.45);
    }
    if(cfg.work===1&&p===2)ball(3.8,.5,z,runs>1?C.gold:C.green,.4);
   }
   if(p===2){
    const t=cfg.work===1?(runs>1?'3 places read':'1 place read'):inplace?'9 scattered writes':eager?'3 rewritten':'no rewrite';
    label(t,1,2.9);
   }else label(cfg.work?'mostly lookups':'mostly writes',1,2.9);
  },
  order(r,p){
   const caught=cfg.source===2&&p>0,mixed=cfg.view===1;
   const bank=(x,z,a,b,cols)=>{box(x,z,3.2,1.7,C.floor,.2);[[a,-.7,0],[b,.7,1]].forEach(([n,d,i])=>{for(let k=0;k<n;k++)box(x+d,z,.95,.9,cols?cols[i]:NEUTRAL,.42,.2+k*.48)})};
   bank(-2.5,-1.6,1,2);label('server',-2.5,-4.2);
   bank(2.5,-1.6,...(caught?[1,2]:[2,1]));label(caught?'copy caught up':'old copy',2.5,-4.2);
   label('transfer A → B done',0,-5.6);
   const x=cfg.source===1?-1:1;person(x*4,2);
   if(p<2){box(0,1.5,3.2,1.6,C.white,.12);label('report',0,3);return}
   const fresh=cfg.source!==0,col=mixed?C.red:fresh?C.green:C.gold,a=mixed?1:fresh?1:2,b=mixed?1:fresh?2:1;
   bank(0,1.5,a,b,[col,col]);line([x*3.1,1.5],[x*1.7,1.5],NEUTRAL);
   label(mixed?'half old, half new':fresh?'new totals':'old totals',0,3);
  },
  mirrors(r,p){
   const t=cfg.block%4,repaired=p>0&&cfg.scan===1&&cfg.spare===0,failed=cfg.scan===2?p>0:p===2,X=k=>-2.4+k*1.6;
   for(let row=0;row<2;row++){
    const z=row?.8:-2.4,dead=row===1&&failed;box(0,z,6.8,2,dead?DIM:C.floor,.25);
    label(row?'disk B':'disk A',-4.3,z);
    for(let k=0;k<4;k++){
     const bad=k===t&&(row===0?!repaired:cfg.spare===1);
     box(X(k),z,1.2,1.3,dead?'#3d434f':bad?C.red:repaired&&k===t&&!row?C.green:NEUTRAL,dead?.15:.55,.25);
    }
   }
   const scanning=cfg.scan===1?p>0:cfg.scan===2&&p===2;
   if(scanning){for(const d of [-.75,.75])box(X(t)+d,-2,.18,2.2,C.gold,1.1);if(p<2)label('scan',X(t),-5)}
   if(repaired)line([X(t),-.3],[X(t),-1.3],C.green,.3);
   if(failed)label('disk B died',0,2.7);
   if(p===2)label(repaired?'repaired':'no good copy',X(t),-5);
  },
  cells(r,p){
   const col=cfg.layout===1,X=c=>-2.9+c*1.16,Z=w=>-3.5+w*1.02;
   const needed=(row,c)=>cfg.job===0?c===2:row===cfg.record;
   const read=i=>cfg.job===0?(col?i===2:true):(col?true:i===cfg.record);
   for(let i=0;i<6;i++){const hit=p&&read(i),tc=hit?((cfg.job===0)===col?C.green:C.gold):NEUTRAL;
    if(col)box(X(i),Z(2.5),1.02,6.1,tc,.25);else box(0,Z(i),7.05,.9,tc,.25)}
   for(let row=0;row<6;row++)for(let c=0;c<6;c++)box(X(c),Z(row),.78,.62,needed(row,c)?(p?C.green:DIM):C.white,needed(row,c)?.5:.22,.25);
   if(cfg.job===0)label('wanted',X(2),-5.1);else label('wanted',-4.4,Z(cfg.record));
   const n=cfg.job===0?(col?1:6):(col?6:1);
   label(p?n+(n===1?' block read':' blocks read'):col?'1 strip = 1 block':'1 bar = 1 block',0,3);
  },
  estimate(r,p){
   const actual=cfg.case?8:6,estimate=r.steps[0].n,bulk=estimate===actual,X=k=>-2.5+k*.85;
   label('estimate',-4,-3);label('actual',-4,-.8);
   for(let k=0;k<estimate;k++)box(X(k),-3,.68,.9,C.white,.5);
   for(let k=0;k<actual;k++)box(X(k),-.8,.68,.9,p?(bulk?C.green:C.gold):DIM,p?.5:.1);
   box(.45,2,6.8,1,C.floor,.3);label('table',-4,2);
   if(cfg.index){box(4.5,2,.8,1.1,NEUTRAL,.6);label('index',4.5,.4)}
   label(cfg.cause===0?'after bulk import':'linked fields',.45,-5.4);
   if(p===2){
    if(bulk)box(.45,.7,6.8,.5,C.green,.35);else for(let k=0;k<actual;k++){line([X(k),-.2],[X(k),1.4],C.gold,.1);ball(X(k),.55,.6,C.gold,.27)}
    label(bulk?'one scan':actual+' lookups',.45,3.1);
   }
  },
 };
 function picture(r,p){clean();views[spec.kind](r,p)}
 function clear(){token++;ui.out(null);picture(simulate(cfg),0)}
 function paint(){spec.controls.forEach((c,i)=>pills[i].set(c.label+'<i>'+c.values[cfg[c.key]]+'</i>','pill btn blue'))}
 function set(c){Object.assign(cfg,c);clear();paint()}
 async function run(){clear();const me=token,r=simulate(cfg);for(let i=0;i<3;i++){picture(r,i);await g.tween(800,()=>{});if(me!==token)return;}ui.out(r);onSent({...cfg},r)}
 spec.controls.forEach((c,i)=>g.button(i?2.7:-2.7,0,4.9,4.9,2,c.label,()=>{cfg[c.key]=(cfg[c.key]+1)%c.values.length;clear();paint();onChange({...cfg})}));
 set({});return {set,run};
}
export function outcome(r,s,o,span){return r?span(r.ok?'good':'bad',(r.ok?'✓ ':'✗ ')+r.message):span('dim','Change the blue settings, then run')}
