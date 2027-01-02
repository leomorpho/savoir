// Equal looms can give unequal cloth, and a whole economy can lose by leaving them in weak hands.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';

// Four looms. Untracked faults stop two of them, and buying two more only adds looms that stop as often.
export const room=c=>{const looms=c.extra?6:4;return {looms,working:c.track?looms:looms/2}};
export const total=c=>c.to==='strong'?12:c.to==='split'?9:6;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 match:{
  make:r=>({task:'match',need:pick(r,[3,4]),track:false,extra:false,show:['track','extra']}),
  q:s=>'Make at least '+s.need+' looms weave, without paying for any new loom.',
  solved:(s,c)=>!c.extra&&room(c).working>=s.need,
  answer:()=>({track:true,extra:false}),
  why:()=>'Tracking faults and thread gets the existing looms working. New looms would cost money and stop for the same reasons.',
  real:'Ask why present machines produce little before paying for more.'},
 move:{
  make:r=>({task:'move',side:pick(r,['left','right']),to:'weak',show:['to']}),
  q:s=>'The '+s.side+' firm gets more cloth from each loom. Place twelve looms so the two firms weave the most.',
  solved:(s,c)=>c.to==='strong',
  answer:()=>({to:'strong'}),
  why:()=>'No new invention or loom appears. Total cloth rises because the looms sit with the firm that uses them well.',
  real:'Rules and lending that trap machines in weak firms can lower output across a whole economy.'},
};
export const miss={
 match:(s,c)=>c.extra?'Buying looms costs money, and the question asks for none. Without tracking, new looms also stop with faults and missing thread.':'Faults go unnoticed and thread runs out, so only 2 of 4 looms weave. The looms were never the only problem.',
 move:(s,c)=>c.to==='split'?'Splitting the looms leaves half with the weak firm. The same twelve looms could weave more in the stronger one.':'The weak firm holds the looms, so each weaves little. Equal technology does not mean it is used equally well.',
};
export const figures={rooms:{track:false,extra:false,show:['track']}};
export const button='Start the looms';
export const settings=s=>shown([
 toggle('track','Faults','Ignored','Tracked'),
 toggle('extra','New looms','None','Buy two'),
 choices('to','Looms go to',{weak:'Weak firm',split:'Half each',strong:'Strong firm'}),
],s);
function loom(g,x,z,col){const o=g.group(x,0,z);for(const d of [-.4,.4])g.box(o,.12,.9,.9,.03,g.mat(C.brown),d,.45,0);o.cloth=g.mat(col);g.box(o,.72,.1,.8,.03,o.cloth,0,.7,0);return o}
export function timeline(g,c){
 if(c.task==='move')return move(g,c);
 const r=room(c),ok=c.task?tasks.match.solved(c,c):!!c.track;
 const xs=[-3,-1,1,3];
 const at=Array.from({length:r.looms},(_,i)=>i<4?[xs[i],-2.6]:[xs[i-3],-.6]);
 const looms=at.map(([x,z])=>loom(g,x,z,C.white));
 g.label('Weaving room',0,0,-4.6);
 g.slab(0,3,7.4,2.2,C.mist);
 const count=g.label('Cloth',0,0,5.2);
 return steps(r,ok,'Every loom and worker is the same kind. Watch which looms stop.',[
  a=>{
   if(c.track){g.person(-4.4,-1.2,C.green);return 'Someone records faults and thread, and fixes trouble before a loom stops.'}
   looms.forEach((l,i)=>{if(i%2){const x=cross(g,at[i][0],1.5,at[i][1]);l.cloth.color.set(C.off);if(a)g.shake(l);}});
   return 'Faults pile up and thread runs out. Every second loom stands still.';
  },
  a=>{
   for(let i=0;i<r.working;i++){const b=g.disc(-3+i*1.2,.22,3,.48,.55,C.cyan);if(a)g.hop(b)}
   count.set(r.working+' bolts of cloth');
   return c.extra&&!c.track?'More looms add some cloth, but half of them still stop.':c.track?'The working looms turn the same kind of equipment into more cloth.':'The same equipment yields little cloth. Machines and schooling do not explain this gap.';
  },
 ],1300);
}
function move(g,c){
 const strong=c.side==='left'?-1:1,ok=c.to==='strong';
 for(const s of [-1,1]){g.slab(s*2.7,-.8,4.6,5,s===strong?C.mint:C.blush);g.label(s===strong?'Strong firm':'Weak firm',s*2.7,0,-4.4)}
 const share=c.to==='strong'?12:c.to==='split'?6:0;
 const looms=Array.from({length:12},(_,i)=>g.disc(-1.5+(i%4),.22,3.4+Math.floor(i/4)*.75,.28,.3,C.brown));
 const count=g.label('Total cloth',0,0,6.9);
 return steps({},ok,'Twelve looms wait below. Watch how much cloth each firm gets from one.',[
  a=>{
   looms.forEach((l,i)=>{const s=i<share?strong:-strong,k=i<share?i:i-share,n=i<share?share:12-share;
    const x=s*2.7-1.3+(k%4)*.87,z=-2.4+Math.floor(k/4)*1.1;
    if(a)g.move(l,[x,.22,z],500,.5);else l.position.set(x,.22,z)});
   return 'The looms go where they are allowed to go. No one invents a new one.';
  },
  a=>{
   for(const s of [-1,1]){const n=s===strong?share:12-share,h=n*(s===strong?.22:.11);if(h){const b=g.group(s*2.7,.22,.9);g.box(b,3.2,h,.7,.06,g.mat(C.cyan),0,h/2,0)}}
   count.set('Total cloth: '+total(c));
   return ok?'The same looms give the most cloth when the stronger firm holds them all.':'Looms stuck in the weak firm weave half as much, so the whole total is lower.';
  },
 ],1400);
}
