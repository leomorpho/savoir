// A gap closes only if the follower grows faster, slowly at first, and only if most workers take part.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';

// The leader starts at 20 and the follower at 5, in places along a road. Gap after some decades.
const STEP={slower:-1,equal:0,faster:1};
export const gap=(c,d=c.decades)=>15-STEP[c.growth]*d*(c.growth==='faster'?1.5:1);
export const average=c=>{const share=c.move?.75:.25;return share*(c.factory?8:2)+(1-share)*2};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 look:{
  make:r=>({task:'look',name:pick(r,['A country','A region']),growth:'equal',decades:6,show:['growth','decades']}),
  q:s=>s.name+' starts far behind. Show steady catching up that could still be mistaken for being stuck.',
  solved:(s,c)=>c.growth==='faster'&&c.decades===1,
  answer:()=>({growth:'faster',decades:1}),
  why:()=>'A slightly faster pace closes the gap, but after one decade most of the distance is still there.',
  real:'A trap needs a force that pushes a country back. Slow progress alone does not show one.'},
 spread:{
  make:r=>({task:'spread',good:pick(r,['cloth','tools']),factory:false,move:false,show:['factory','move']}),
  q:s=>'Most workers farm and a few make '+s.good+'. Raise the average income of all workers as far as you can.',
  solved:(s,c)=>average(c)>=6,
  answer:()=>({factory:true,move:true}),
  why:()=>'Factories that use better methods lift the average a lot only when a large share of workers is in them.',
  real:'Fast progress in a small sector barely moves a whole economy.'},
};
export const miss={
 look:(s,c)=>c.growth!=='faster'?'At '+(c.growth==='equal'?'the same':'a slower')+' pace the gap never closes, so this is not catching up at all.':'After six decades the progress is plain to see. Look earlier, when much of the gap remains.',
 spread:(s,c)=>!c.factory?'The factories still use weak methods, so moving or not moving workers adds almost nothing.':'The factories catch up, but only a quarter of workers are in them, so the average stays low.',
};
export const figures={paths:{growth:'faster',decades:6,show:['growth']}};
export const button='Let decades pass';
export const settings=s=>shown([
 choices('growth','Follower grows',{slower:'Slower',equal:'Same pace',faster:'A bit faster'}),
 ['decades','Look after',[[1,'1 decade'],[6,'6 decades']]],
 toggle('factory','Factory methods','Weak','Best known'),
 toggle('move','Most workers','Farm','Make goods'),
],s);
export function timeline(g,c){
 if(c.task==='spread')return spread(g,c);
 const n=+c.decades,at={...c,decades:n},ok=c.task?c.growth==='faster'&&n===1:c.growth==='faster';
 const X=v=>-5+v*.34;
 for(const z of [-2.2,1.2])g.slab(0,z,10.8,1.7,C.off,.12);
 g.label('Leader',-3.8,0,-4);g.label('Follower',-3.8,0,3.4);
 const cart=(x,z,col)=>{const o=g.group(x,.12,z);g.box(o,1.1,.55,.9,.15,g.mat(col),0,.45,0);for(const d of [-.35,.35])g.box(o,.25,.25,1,.1,g.mat(C.dark),d,.15,0);return o};
 const lead=cart(X(14),-2.2,C.blue),follow=cart(X(-1),1.2,C.purple);
 const label=g.label('Gap: 15',1.6,0,4.9);
 const events=[1,2,3].map(k=>a=>{
  const d=n*k/3,pos=14+d*1,f=pos-gap(at,d);
  place(g,lead,X(pos),.12,-2.2,a);place(g,follow,X(Math.max(-1,f)),.12,1.2,a);
  label.set('Gap: '+Math.round(gap(at,d)));
  if(k<3)return 'Both move ahead. Compare the distance between them, not only the distance covered.';
  if(c.growth!=='faster')return c.growth==='equal'?'Both keep the same pace, so the gap stays as wide as before.':'The follower moves more slowly, so the gap widens.';
  return n===1?'The gap has shrunk only a little. It is closing, though it looks stuck.':'After many decades the gap is much smaller, with no trap in the way.';
 });
 return steps({},ok,'The follower starts far behind. Watch the gap between the carts.',events,1000);
}
function spread(g,c){
 const v=average(c),ok=v>=6;
 g.slab(-2.8,-1.2,4.6,4.6,C.mint);g.label('Farms',-2.8,0,-4.6);
 g.slab(2.8,-1.2,4.6,4.6,C.steel);g.label(c.good==='cloth'?'Cloth mills':'Tool works',2.8,0,-4.6);
 const ps=Array.from({length:8},(_,i)=>g.person(i<6?-4.2+(i%3)*1.4:2+(i-6)*1.6,i<6?-2.4+Math.floor(i/3)*1.7:-2,C.purple));
 const bar=g.group(-4,0,3.4);const label=g.label('Average: 2',0,0,5.4);
 return steps({},ok,'Six people farm and two work in the factory. Watch the average for all eight.',[
  a=>{
   if(c.factory)for(let i=0;i<3;i++){const t=g.disc(1.4+i*1.4,.22,.4,.45,.7,C.green);if(a)g.hop(t)}
   return c.factory?'The factories start using the best known methods.':'The factories keep their weak methods.';
  },
  a=>{
   if(c.move)for(let i=2;i<6;i++)place(g,ps[i],1.6+(i%2)*1.6+(i>3?.8:0),.22,-.6+(i>3?1.1:0),a);
   return c.move?'Four people leave farming for the factory.':'Most people stay on the farm.';
  },
  a=>{
   g.box(bar,v*1.25,.5,.8,.08,g.mat(ok?C.green:C.gold),v*1.25/2,.25,0);label.set('Average: '+v);
   return ok?'Best methods now reach most workers, so the whole average jumps.':'Too few workers reach the better methods, so the average barely moves.';
  },
 ],1300);
}
