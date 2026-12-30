import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const works=!!a&&!!b,safe=variant?!d:!!d,ok=works&&safe;
 return {ok,summary:works?(safe?(variant?'Backup carried it; shopping went on':'Backup carried it; unsure payment refused'):variant?'Shopper blocked over missing extras':'Unsure payment was let through'):!a?'Backup died with the same database':'Untried backup broke under load',steps:[{name:'Main path',text:'database down',bad:true},{name:'Backup',text:!a?'same outage':!b?'expired setup':'works',bad:!works},{name:'Uncertainty',text:d?'request refused':'shopping allowed',bad:!safe}]};
}
export const spec={
 "controls": [
  {
   "name": "Backup path",
   "values": [
    "shared database",
    "independent"
   ]
  },
  {
   "name": "Exercise",
   "values": [
    "untested",
    "regularly"
   ]
  },
  {
   "name": "On uncertainty",
   "values": [
    "allow",
    "refuse"
   ]
  }
 ],
 "context": [
  "Fraud check cannot answer",
  "Optional recommendation is missing"
 ],
 "fixQ": [
  "Make the backup independent and exercised, and keep a money-protecting check safe when uncertain.",
  "Use an independent exercised backup, and let shopping continue if only optional recommendations are missing."
 ],
 "breakQ": [
  "Refuse on uncertainty and exercise the backup, but make the same database outage defeat both paths.",
  "Use an independent exercised backup, but block shopping unnecessarily when only optional recommendations are unavailable."
 ],
 "fixWhy": "Trace the full backup path, exercise it regularly, and fail closed for checks guarding money or access. A second code path alone provides no independence.",
 "breakWhy": "A shared database defeats both paths. Choose refusal for money or access checks, but an optional recommendation failure should not stop shopping.",
 "real": "Use an independent regularly exercised path, and refuse protected actions when the result is uncertain."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===1&&c.v2===1:c.v0===1&&c.v1===1&&c.v2===1;
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// The caller, a main road and a backup road, and the database behind each. The database on the main road goes dark.
const HOME=[0,2.3],M=[-2.6,-1],BK=[2.6,-1],NEUTRAL=C.mute,ME=C.purple;
function draw(k,c){
 const own=!!c.v0,used=!!c.v1,v=c.variant;
 const dbAt=own?[[-2.6,-3.8],[2.6,-3.8]]:[[0,-3.8]];
 [M,BK].forEach((p,i)=>{k.link(HOME,p,NEUTRAL,.22);k.link(p,dbAt[own?i:0],NEUTRAL,.22)});
 const dbs=dbAt.map(([x,z])=>{const m=k.mat(NEUTRAL);for(let i=0;i<3;i++)k.disc(x,i*.34,z,.8,.28,NEUTRAL).children[0].material=m;return {m,x,z}});
 const main=k.rack(...M,C.blue,{w:1.5}),backup=k.rack(...BK,used?C.blue:C.steel,{w:1.5});
 k.label('main',M[0]-1.45,1,M[1],'');k.label(used?'backup':'untried backup',BK[0]+.3,.1,BK[1]+2.5,'');
 k.label(own?'two databases':'one database',own?0:-2.3,.7,-3.8,'');
 // a backup that is used all the time already has requests on its road
 if(used)[.3,.55,.8].forEach(t=>k.ball(HOME[0]+(BK[0]-HOME[0])*t,.3,HOME[1]+(BK[1]-HOME[1])*t,C.white,.17));
 const me=k.person(...HOME,ME);me.scale.setScalar(.8);
 // the request that was caught without an answer, and the gate the policy sets for it
 const arm=k.group(-2,c.v2?.55:1.6,2.5);arm.m=k.mat(NEUTRAL);k.box(arm,1.3,.18,.14,.05,arm.m,0,0,0);
 for(const d of [-.75,.75])k.box(k.group(-2+d,0,2.5),.16,.9,.16,.04,k.mat(C.dark),0,.45,0);
 const stray=k.ball(-2,.4,1.35,C.white,.3);
 const ask=k.label(v?'no suggestions':'unsure payment',-3.5,.1,1.35,'pill');
 return {own,dbs,main,backup,me,arm,stray,ask};
}
async function act(k,c,{own,dbs,main,backup,me,arm,stray,ask}){
 const used=!!c.v1,r=simulate(c);
 await Promise.all([k.tint(dbs[0].m,C.down,300),k.shake(main)]);main.down();
 k.label('down',dbs[0].x,1.55,dbs[0].z,'pill off');await k.wait(250);
 const go=async n=>{
  const b=k.ball(HOME[0],1,HOME[1],C.white,.22);await k.wait(n*110);await k.move(b,[BK[0],1,BK[1]+.9],450,.5);
  return b};
 const balls=await Promise.all([0,1,2,3].map(go));
 const db=own?dbs[1]:dbs[0];
 if(own&&!used){backup.down();await k.shake(backup)}
 if(own&&used){
  await Promise.all(balls.map(b=>k.move(b,[db.x,1.3,db.z+.6],300,.4)));
  await Promise.all(balls.map((b,n)=>{b.m.color.set(C.green);return k.move(b,[HOME[0]+.6+n*.45,.2,HOME[1]+.9],550,.8)}));
 }else await Promise.all(balls.map((b,n)=>{b.m.color.set(C.red);return k.move(b,[BK[0]-.8+n*.55,.2,BK[1]+1.3],350,.5)}));
 await k.wait(300);
 const good=c.v2?!c.variant:!!c.variant;
 if(c.v2){await k.move(stray,[-2,.55,2.15],300);await k.move(stray,[-2,.4,1.35],300)}
 else await k.move(stray,[-.7,.4,3],550,1.4);
 stray.m.color.set(good?C.green:C.red);
 ask.set(c.v2?'refused':'let through','pill '+(good?'green':'bad'));
 if(!good)await k.shake(stray);
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const failed=(s,c)=>(!c.v0?'The backup used the same database, so the outage took both paths down.'
  :'The backup was separate but never tried, and it broke when it was needed.')
 +(s.variant?(c.v2?' Shoppers were also blocked over mere extras.':''):(c.v2?'':' Unsure payments also go through.'));
export const miss={
 fix:(s,c)=>!c.v0||!c.v1?failed(s,c)
  :s.variant?'The backup worked, but shoppers are refused when in doubt. Recommendations are only extras and must not stop anyone buying.'
  :'The backup worked, but a payment is still let through when the check is unsure. A fraud could pass that way.',
 break:(s,c)=>s.variant?(c.v0&&c.v1?'The backup carried the work and shoppers kept shopping. The question asks for a rule that blocks them for no good reason.'
    :'The backup '+(!c.v0?(c.v1?'shares the failed database':'shares the database and was never tried'):'was never tried')
     +(c.v2?', so it failed. The question asks for a separate, tried backup that works.':', and shoppers were not blocked. The question asks for the opposite.'))
  :c.v0?(!c.v1?'The backup broke only because nobody had tried it. The question asks for a tried backup that fails by sharing the database.'
    :c.v2?'The separate, tried backup carried the work, so the database outage did not defeat both paths.'
    :'The separate backup carried the work, so both paths were not defeated. Unsure payments also went through, instead of being refused.')
  :!c.v1?(c.v2?'Both paths failed, but the backup was also never tried. The question asks to show that a shared database is enough on its own.'
    :'Both paths failed, but the backup was never tried and unsure payments go through. The question keeps it tried and refuses them.')
  :'The shared database took both paths down, but unsure payments were let through. The question asks to refuse them.',
};
