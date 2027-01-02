// A village's fuel heaps. A heap can grow while its slice of the total shrinks; a blocked route is not a turn.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Baskets of coal (old) and of newer fuels, at the start 6 and 4.
export function heaps({coal='more',total='much'}){
 const old=6+{less:-2,same:0,more:2}[coal],other=total==='much'?14:4,share=old/(old+other);
 return {old,other,share,shrinks:share<.6,grows:old>6};
}
export function shock({after='back',look='during'}){
 const uses=[10,6,after==='back'?10:6];
 return {uses,peak:after==='low'};
}
export const tasks={
 share:{
  make:r=>({task:'share',...pick(r,[{coal:'less',total:'much'},{coal:'same',total:'same'},{coal:'more',total:'same'}]),show:['coal','total']}),
  q:()=>'Make coal’s share of the energy shrink while more coal is burned.',
  goals:[
   {t:'more coal is burned than at the start',ok:c=>heaps(c).grows},
   {t:'coal’s share is smaller than at the start',ok:c=>heaps(c).shrinks}],
  solved:(s,c)=>tasks.share.goals.every(g=>g.ok(c)),
  answer:()=>({coal:'more',total:'much'}),
  why:()=>'Other fuels can grow much faster than coal. Its slice shrinks although its heap is bigger.',
  real:'New sources often add to old ones before they replace them.'},
 peak:{
  make:r=>({task:'peak',after:pick(r,['back','low']),look:'during',call:'peak',show:['look','call']}),
  q:()=>'A shipping route closes and oil use drops. Judge from the right moment whether this is peak demand.',
  solved:(s,c)=>c.look==='after'&&c.call===(shock(c).peak?'peak':'no'),
  answer:s=>({look:'after',call:s.after==='low'?'peak':'no'}),
  why:s=>s.after==='back'?'Use returned once oil could flow, so the drop was a supply shock.':'Use stayed low even with supply restored, which points to a lasting change.',
  real:'A peak usually means demand stops growing over time, not one bad period.'},
};
export const miss={
 share:(s,c)=>!heaps(c).grows?'The coal heap did not get bigger, so a smaller share here does not show the case asked for.'
  :'The coal heap grew but the other fuels barely did, so coal’s share of the total did not shrink.',
 peak:(s,c)=>c.look!=='after'?'You judged while the route was closed. A drop then may only show that oil could not arrive.'
  :s.after==='back'?'Supply returned and so did use. That is not a lasting fall in demand.':'Supply returned and use stayed low, yet you did not read it as a lasting change.',
};
export const figures={heap:{coal:'more',total:'same',show:['total']}};
export const button='Let time pass';
export const settings=s=>shown([
 choices('coal','Coal burned',{less:'Less',same:'Same',more:'More'}),
 choices('total','Other fuels',{same:'Same',much:'Much more'}),
 choices('look','Judge from',{during:'Route closed',after:'Route open'}),
 choices('call','Verdict',{peak:'Peak demand',no:'Not a peak'}),
],s);
const basket=(g,x,z,col)=>{const o=g.group(x,.08,z);g.box(o,.5,.4,.5,.1,g.mat(col),0,.2,0);return o};
const pile=(g,x,count,col,a,from=0)=>{for(let i=from;i<count;i++){const o=basket(g,x+(i%4)*.62,-1+Math.floor(i/4)*.65,col);if(a)g.hop(o)}};
function village(g,c){
 const r=heaps(c);
 g.slab(-2.8,0,3.4,3.6,C.floor,.08);g.slab(2.4,0,3.4,3.6,C.mist,.08);
 g.label('Coal',-2.8,0,2.5);g.label('Newer fuels',2.4,0,2.5);
 pile(g,-3.7,6,C.night,false);pile(g,1.5,4,C.gold,false);
 const tag=g.label('Coal 6 of 10',0,0,-3.6,'num');
 const events=[
  a=>{if(r.old<6)for(let i=r.old;i<6;i++){const x=cross(g,-3.7+(i%4)*.62,.9,-1+Math.floor(i/4)*.65,.4);x.rotation.x=.9}
   else pile(g,-3.7,r.old,C.night,a,6);return 'Coal burned is now '+r.old+' baskets.'},
  a=>{pile(g,1.5,r.other,C.gold,a,4);return 'Newer fuels are now '+r.other+' baskets.'},
  ()=>{tag.set('Coal '+r.old+' of '+(r.old+r.other),'num');return 'Coal’s share went from 60% to '+Math.round(r.share*100)+'%, and its heap '+(r.grows?'grew.':r.old<6?'shrank.':'stayed.')},
 ];
 return steps(r,c.task?tasks.share.solved(c,c):true,'The village once burned 6 baskets of coal and 4 of other fuels.',events,1000);
}
function route(g,c){
 const r=shock(c),names=['Before','Closed','Open again'];
 g.slab(0,0,9.5,1.8,C.floor,.08);
 names.forEach((n,i)=>g.label(n,-3+i*3,0,2.1));
 const tag=g.label('',0,0,-3.7,'num none');
 const col=(i,colour,a)=>{const h=r.uses[i]*.3,o=g.group(-3+i*3,.08,0);g.box(o,1.4,h,1,.04,g.mat(colour),0,h/2,0);if(a)g.tween(450,q=>o.scale.y=q||.001)};
 const events=[
  a=>{col(0,C.night,a);return 'Oil use before anything happens.'},
  a=>{col(1,C.gold,a);return 'The route closes. Less oil arrives, so less is used.'},
  a=>{col(2,C.night,a);return 'The route opens again.'},
  ()=>{const x=c.look==='after'?3:0;const rail=g.group(x,.08+r.uses[c.look==='after'?2:1]*.3,.6);g.box(rail,1.9,.12,.1,.02,g.mat(C.red),0,0,0);tag.set(c.call==='peak'?'Called a peak':'Not a peak','num');
   return c.look==='during'?'You read the drop while supply was blocked.':r.peak?'Supply is back, yet use stays low.':'Supply is back, and use is back too.'},
 ];
 return steps(r,c.task?tasks.peak.solved(c,c):true,'Watch use before, during and after a route closure.',events,1100);
}
export const timeline=(g,c)=>c.task==='peak'?route(g,c):village(g,c);
