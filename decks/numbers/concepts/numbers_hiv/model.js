// A bath: new infections flow in, deaths drain out, and treatment narrows both.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

export const controlled=c=>c.treat==='on'&&c.supply!=='broken';
export const flows=c=>controlled(c)?{in:2,out:1}:{in:4,out:4};
export const tasks={
 bath:{
  make:r=>({task:'bath',place:pick(r,['A district','A province']),treat:'off',supply:'broken',show:['treat','supply']}),
  q:s=>s.place+' sees fewer new HIV infections each year while the number living with HIV rises. Set up how that happens.',
  solved:(s,c)=>controlled(c),
  answer:()=>({treat:'on',supply:'steady'}),
  why:()=>'Lasting treatment prevents deaths and transmission, so people stay alive while fewer are newly infected.',
  real:'Control depends on continued treatment.'},
 check:{
  make:r=>({task:'check',rise:pick(r,[2,3]),read:'total',show:['read']}),
  q:s=>'A headline says '+s.rise+' thousand more people live with HIV than before. Which figure tells you whether transmission is rising?',
  solved:(s,c)=>c.read==='new',
  answer:()=>({read:'new'}),
  why:()=>'New cases measure transmission. The total also grows when people live longer.',
  real:'Ask about new infections and deaths as well as the total.'},
};
export const miss={
 bath:(s,c)=>c.treat!=='on'?'Without treatment deaths stay high and transmission continues, so infections do not fall.':'The supply breaks, the virus returns, and both the deaths and the new infections go back up.',
 check:(s,c)=>c.read==='total'?'The total counts everyone living with HIV, including people infected long ago.':'Deaths show who left the count, not how many were newly infected.',
};
export const figures={bath:{treat:'off',supply:'steady',show:['treat']}};
export const button='Run three years';
export const settings=s=>shown([
 choices('treat','Treatment',{off:'None',on:'Daily'}),
 choices('supply','Supply',{steady:'Steady',broken:'Breaks'}),
 choices('read','Look at',{total:'Total living',new:'New cases',dead:'Deaths'}),
],s);
function bath(g){
 g.slab(0,0,5.6,5,C.steel,.15);
 for(const x of [-2.9,2.9])g.slab(x,0,.3,5.2,C.mute,.9);
 for(const z of [-2.6,2.6])g.slab(0,z,6,.3,C.mute,.9);
}
const dot=(g,i,col)=>g.disc(-2.1+(i%5)*1.05,.18,1.7-Math.floor(i/5)*1.1,.38,.4,col);
export function timeline(g,c){
 const check=c.task==='check',f=check?{in:2,out:1}:flows(c),ok=check?c.read==='new':controlled(c);
 bath(g);
 g.label('Living with HIV',0,0,-4.4);
 const tap=g.label('New cases',-4,0,-3.4),drain=g.label('Deaths',4,0,4);
 const total=g.label('Total 10',0,0,4.6);
 const ps=Array.from({length:10},(_,i)=>dot(g,i,C.purple));
 let n=10;
 const events=[1,2,3].map(year=>a=>{
  for(let i=0;i<f.out;i++){const d=ps[(year-1)*f.out+i];if(d&&(f.out<f.in||year===1))d.m.color.set(C.off)}
  for(let i=0;i<f.in;i++){const d=g.disc(-4.2+(i%2)*.7,.18,-2+(year-1)*1.2,.26,.3,C.gold);if(a)g.hop(d)}
  for(let i=0;i<f.out;i++){const d=g.disc(3.7+(i%2)*.7,.18,-1+(year-1)*1.2,.26,.3,C.off);if(a)g.hop(d)}
  n+=f.in-f.out;total.set('Total '+n);
  tap.set('New '+f.in);drain.set('Deaths '+f.out);
  if(year<3)return 'Year '+year+': '+f.in+' new cases flow in and '+f.out+' people die.';
  if(check){for(const [key,t] of [['total',total],['new',tap],['dead',drain]])if(c.read===key)t.set(t===total?'→ Total '+n:t===tap?'→ New '+f.in:'→ Deaths '+f.out);
   return ok?'New cases answer the transmission question directly.':c.read==='total'?'The total rose, yet it cannot say how many were newly infected.':'Deaths fell or rose apart from how many caught HIV.'}
  return controlled(c)?'Fewer arrive than without treatment, fewer die, and the total still grows.':c.treat==='on'?'With the supply broken, control is lost.':'Many arrive and many die. The total stays level and hides both.';
 });
 return steps({},ok,'Gold discs are new cases, dark discs deaths. Watch the total.',events,1100);
}
