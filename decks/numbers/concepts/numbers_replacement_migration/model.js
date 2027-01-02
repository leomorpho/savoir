// Arrivals age too: holding a total level takes far less than holding an age ratio.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

// Arrivals in three successive periods, in blocks.
export const waves=plan=>({once:[3,0,0],same:[3,3,3],growing:[3,5,8]})[plan];
export const size=plan=>({none:0,fill:1,many:6})[plan];
export const tasks={
 ratio:{
  make:r=>({task:'ratio',place:pick(r,['A country','A region']),wave:'once',show:['wave']}),
  q:s=>s.place+' wants the same ratio of workers to older people for many decades. Which pattern of arrivals can keep it?',
  solved:(s,c)=>c.wave==='growing',
  answer:()=>({wave:'growing'}),
  why:()=>'Earlier arrivals grow old as well, so each later intake must also offset them.',
  real:'A fixed age ratio can need implausibly large inflows.'},
 total:{
  make:r=>({task:'total',short:pick(r,['deaths outnumber births','more people die than are born']),plan:'none',show:['plan']}),
  q:s=>'In a region '+s.short+' by a little. The only aim is to keep the total population level. How many arrivals are needed?',
  solved:(s,c)=>c.plan==='fill',
  answer:()=>({plan:'fill'}),
  why:()=>'Arrivals only need to fill the gap between births and deaths. The age mix is a different and costlier aim.',
  real:'Set the goal first: total size, skills or an age ratio.'},
};
export const miss={
 ratio:(s,c)=>c.wave==='once'?'One intake adds workers for a while, then those arrivals retire and the ratio falls again.':'A steady intake cannot also offset the rising number of earlier arrivals who retire.',
 total:(s,c)=>c.plan==='none'?'With no arrivals, the gap between deaths and births is not filled and the total shrinks.':'This is far more than the gap. It grows the total, which is not what the aim asks for.',
};
export const figures={goal:{goal:'total',show:['goal']}};
export const button='Admit arrivals';
export const settings=s=>shown([
 choices('goal','Goal',{total:'Same total',ratio:'Same age mix'}),
 choices('wave','Arrivals',{once:'One intake',same:'Steady',growing:'Rising'}),
 choices('plan','Arrivals',{none:'None',fill:'Fill the gap',many:'Many more'}),
],s);
const rows=[-3.2,0,3.2];
function stack(g,x,z,n,col,a){for(let i=0;i<n;i++){const b=g.slab(x+(i%4)*.62,z+Math.floor(i/4)*.75,.52,.6,col,.35);if(a)g.hop(b)}}
export function timeline(g,c){
 if(c.task==='total'){
  const n=size(c.plan),ok=c.plan==='fill';
  g.slab(-2.4,0,5,5,C.mist);g.label('Population',-2.4,0,-3.8);g.label('Arrivals',3.4,0,-3.8);
  for(let i=0;i<12;i++)g.disc(-4+(i%4)*1.05,.2,-1.4+Math.floor(i/4)*1.3,.4,.5,C.steel);
  const count=g.label('12 people',-2.4,0,4);
  return steps({},ok,'Twelve people live here. Watch what one year takes and what arrivals add.',[
   a=>{g.slab(-.85,1.2,1,1,C.red,.9);count.set('11 people');return 'Deaths outnumber births by one, so a place is left empty.'},
   a=>{
    for(let i=0;i<n;i++){const d=g.disc(2.4+(i%3)*.9,.2,-1.4+Math.floor(i/3)*1.1,.4,.5,C.purple);if(a)g.hop(d)}
    count.set((11+n)+' people');
    return ok?'One arrival fills the gap and the total stays level.':n?'Far more arrive than the gap needs, and the total climbs.':'No one arrives, so the total stays one short.';
   },
  ],1300);
 }
 const task=c.task==='ratio',plan=task?c.wave:c.goal==='total'?'same':'growing',ok=task?c.wave==='growing':true;
 const w=!task&&c.goal==='total'?[1,1,1]:waves(plan);
 g.label('Arrive now',-2.8,0,-5);g.label('Later old',2.8,0,-5);
 for(const z of rows){g.slab(-2.9,z,4.4,2.4,C.pale,.08);g.slab(2.9,z,4.4,2.4,C.mist,.08)}
 const events=w.map((n,i)=>a=>{
  stack(g,-4.4,rows[i]-.35,n,C.purple,a);
  if(i)stack(g,1.5,rows[i]-.35,w[i-1],C.gold,a);
  if(i<2)return i?'Arrivals from the last period now join the older group.':'The first arrivals add workers today.';
  if(!task)return c.goal==='total'?'A small steady intake is enough to hold the total level.':'Holding the age mix needs each intake to be larger than the last.';
  return ok?'Each intake is larger, so it also offsets the earlier arrivals who age.':plan==='once'?'The single intake ages, and no one comes to offset it.':'A steady intake cannot keep up with the growing older group.';
 });
 return steps({},ok,'Purple blocks arrive. Gold blocks are earlier arrivals grown old.',events,1300);
}
