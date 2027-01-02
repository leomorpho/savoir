// Take the support away: does the firm stand? And who chose which firms got shelter?
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {cross,flag} from '../../../../cards/parts.js';

export const guard=c=>c.end&&c.bar;
const SHELTER={picks:'Officials’ picks',war:'Wartime blockade',lobby:'Best lobbyists'};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 exit:{
  make:r=>({task:'exit',trade:pick(r,['ship','battery']),end:false,bar:false,show:['end','bar']}),
  q:s=>'A new '+s.trade+' firm gets protection to learn. Set terms that keep up the pressure to learn and limit endless lobbying.',
  solved:(s,c)=>guard(c),
  answer:()=>({end:true,bar:true}),
  why:()=>'A firm end limits how long shelter lasts. A performance test lets support stop when firms are not improving.',
  real:'Terms help only if a government is willing to keep them.'},
 chance:{
  make:r=>({task:'chance',trade:pick(r,['spinning','steel']),shelter:'picks',show:['shelter']}),
  q:s=>'You want to know whether shelter helped '+s.trade+' firms. Which source of shelter gives the cleanest comparison?',
  solved:(s,c)=>c.shelter==='war',
  answer:()=>({shelter:'war'}),
  why:()=>'A blockade shields places for reasons officials did not choose, so the shelter is not a reward or a rescue.',
  real:'One historical case cannot settle every policy.'},
};
export const miss={
 exit:(s,c)=>!c.end&&!c.bar?'With no end and no test, firms can lean on the shelter and lobby to keep it.':!c.end?'A test without an end leaves the shelter open for as long as firms can argue about the results.':'An end date without a test keeps paying firms that show no sign of learning until that date.',
 chance:(s,c)=>c.shelter==='picks'?'Officials may pick likely winners or struggling firms, so later gaps mix their choice with the support.':'Firms that lobby best may differ in many ways, so the shelter is not separate from their strength.',
};
export const figures={scaffold:{learn:'little',show:['learn']}};
export const button='Remove the support';
export const settings=s=>shown([
 choices('learn','Learning first',{little:'Little',enough:'Enough'}),
 toggle('end','End date','None','Firm'),
 toggle('bar','Performance test','None','Required'),
 choices('shelter','Shelter from',SHELTER),
],s);
function shop(g,x,z,col=C.wood){const o=g.group(x,0,z);g.box(o,2.4,1.5,1.6,.08,g.mat(col),0,.75,0);g.box(o,2.8,.3,2,.08,g.mat(C.brown),0,1.65,0);return o}
export function timeline(g,c){
 if(c.task==='chance')return chance(g,c);
 const ok=c.task?guard(c):c.learn==='enough';
 const w=shop(g,0,-1.2);
 const posts=[-1.7,1.7].map(x=>{const p=g.group(x,0,-.1);g.box(p,.22,2.4,.22,.04,g.mat(C.gold),0,1.2,0);return p});
 g.label('Support',3.6,0,-1);g.label('Workshop',0,0,2);
 if(c.task){
  const date=g.label(c.end?'Ends in year 5':'No end date',-2.6,0,4),test=g.label(c.bar?'Yearly test':'No test',2.6,0,4);
  return steps({},ok,'The firm is protected now. Watch what can end the support.',[
   a=>{for(let i=0;i<3;i++){const m=g.disc(-2+i*.8,.1,3,.3,.25,c.bar?C.green:C.mute);if(a)g.hop(m)}return c.bar?'Each year the firm has to show it is getting better.':'Nobody checks whether the firm is getting better.'},
   a=>{
    if(ok){posts.forEach((p,i)=>place(g,p,i?4:-4,0,-.1,a));return 'The support has a way to stop, and a reason for the firm to learn.'}
    for(let i=0;i<3;i++){const p=g.person(-4.4,-2+i*1.3,C.red);if(a)g.hop(p)}
    return 'The shelter can drag on as firms and workers lobby to keep it.';
   },
  ],1300);
 }
 return steps({},ok,'The workshop grows while the scaffold holds it. Watch what happens without it.',[
  a=>{for(let i=0;i<(c.learn==='enough'?4:1);i++){const d=g.disc(-1.2+i*.8,1.8,-1.2,.25,.3,C.green);if(a)g.hop(d)}return c.learn==='enough'?'Workers learn much while supported. Sales rise.':'Sales rise with the money, but little is learned.'},
  a=>{
   posts.forEach((p,i)=>place(g,p,i?4.4:-4.4,0,2.8,a));
   if(ok){if(a)g.hop(w);return 'The support goes and the workshop stands. It still has to have been worth its cost.'}
   if(a)g.tween(500,q=>{w.rotation.z=q*.35;w.scale.y=1-.45*q});else{w.rotation.z=.35;w.scale.y=.55}
   return 'Without the money the workshop folds. Its earlier growth did not show success.';
  },
 ],1400);
}
function chance(g,c){
 const ok=c.shelter==='war';
 const spots=[[-3.6,-2.6],[0,-2.6],[3.6,-2.6],[-3.6,1.4],[0,1.4],[3.6,1.4]];
 const strong=[0,2,4];
 spots.forEach(([x,z],i)=>{g.slab(x,z,2.8,2.6,C.mist);g.box(g.group(x,.22,z),1,strong.includes(i)?1.3:.6,.9,.05,g.mat(strong.includes(i)?C.purple:C.sky),0,strong.includes(i)?.65:.3,0)});
 g.label('Tall: already strong',0,0,-5);
 const chosen=c.shelter==='war'?[0,3,4]:c.shelter==='picks'?[0,2,4]:[2,4,0];
 return steps({},ok,'Six regions, three already strong. Watch which get shelter.',[
  a=>{chosen.forEach(i=>{const [x,z]=spots[i],s=g.slab(x,z+1,2.2,.3,C.gold,.7);if(a)g.hop(s)});g.label('Gold: sheltered',0,0,3.9);
   return ok?'The blockade falls by geography, across strong and weak regions.':c.shelter==='picks'?'Officials choose the regions that already look promising.':'The strongest firms argue loudest and win the shelter.'},
  a=>ok?'Sheltered and open regions started as a mix, so later gaps say more about shelter.':'Only strong regions are sheltered, so later gaps cannot be credited to shelter.',
 ],1500);
}
