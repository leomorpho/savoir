// Life gained against energy already used: a steep start and a flat top. And why two things rising together are not one cause.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// Illustrative height of the curve at each energy step 0..8.
export const LIFE=[2,5,7,8,8.6,9,9.3,9.5,9.6];
export function give({to='none'}){
 const clinic=to==='clinic'?2:to==='split'?1:0,home=to==='home'?2:to==='split'?1:0;
 const gain=LIFE[1+clinic]-LIFE[1]+LIFE[6+home]-LIFE[6];
 return {clinic:1+clinic,home:6+home,gain};
}
export function compare({income='different',change='both'}){
 return {isolated:income==='same'&&change==='energy'};
}
export const tasks={
 where:{
  make:r=>({task:'where',to:pick(r,['home','split']),show:['to']}),
  q:()=>'Two units of extra energy can go to an unserved clinic, a large home, or be split. Buy the most life with them.',
  solved:(s,c)=>c.to==='clinic',
  answer:()=>({to:'clinic'}),
  why:()=>'The clinic sits on the steep part of the curve, where energy supplies missing basics. The home is on the flat part.',
  real:'The flattening is observed broadly, though its exact shape is debated.'},
 cause:{
  make:r=>({task:'cause',...pick(r,[{income:'different',change:'both'},{income:'different',change:'energy'},{income:'same',change:'both'}]),show:['income','change']}),
  q:()=>'Countries with more energy also tend to have longer lives. Set up a comparison that could show what energy itself adds.',
  solved:(s,c)=>compare(c).isolated,
  answer:()=>({income:'same',change:'energy'}),
  why:()=>'Income also buys food, water and care. Holding it level and changing only energy separates their effects.',
  real:'Real countries rarely offer such a clean comparison.'},
};
export const miss={
 where:(s,c)=>c.to==='home'?'Both units went to a home whose basic needs were already met, where the curve is nearly flat.'
  :'Half went to the home on the flat part of the curve, so half of the energy bought very little.',
 cause:(s,c)=>c.income!=='same'?'The places differ in income, so food, health care and water differ too. Any gap could come from those.'
  :'Incomes match, but more than energy changed, so the gap cannot be laid on energy alone.',
};
export const figures={curve:{to:'none',show:['to']}};
export const button='Send the energy';
export const settings=s=>shown([
 choices('to','Extra energy to',{none:'Nowhere',clinic:'Clinic',home:'Large home',split:'Split'}),
 choices('income','Incomes',{different:'Different',same:'The same'}),
 choices('change','What differs',{energy:'Energy only',both:'More besides'}),
],s);
function curve(g,c){
 const r=give(c),X=i=>-4.2+i*1.05,H=v=>v*.33;
 LIFE.forEach((v,i)=>{const o=g.group(X(i),.08,0);g.box(o,.86,H(v),.9,.04,g.mat(C.mist),0,H(v)/2,0)});
 g.label('Energy used →',0,0,2.2);g.label('Taller: longer lives',-2.6,0,-3.9);
 const clinic=g.ball(X(1),H(LIFE[1])+.5,0,C.cyan,.34),home=g.ball(X(6),H(LIFE[6])+.5,0,C.purple,.34);
 g.label('<span style="color:'+C.cyan+'">●</span> clinic &nbsp; <span style="color:'+C.purple+'">●</span> large home',0,0,3.7);
 const tag=g.label('',2.7,0,-3.9,'num none');
 const walk=(o,i,a)=>{const to=[X(i),H(LIFE[i])+.5,0];if(a)g.move(o,to,700,.5);else o.position.set(...to)};
 const events=[
  ()=>c.to==='none'?'No extra energy is sent yet.':'Two units go '+(c.to==='split'?'one each to both.':'to the '+(c.to==='home'?'large home.':'clinic.')),
  a=>{walk(clinic,r.clinic,a);walk(home,r.home,a);return 'Each moves right by the energy it receives, and up by the gain.'},
  ()=>{tag.set('Gain '+r.gain.toFixed(1),'num');return r.gain>=3?'A steep climb: the energy filled missing basics.':r.gain>1?'Only the share that went to the clinic climbed much.':'Barely any climb.'},
 ];
 return steps(r,c.task?tasks.where.solved(c,c):r.gain>=3,'The curve climbs fast at low energy use, then flattens.',events,1100);
}
function apart(g,c){
 const r=compare(c);
 g.slab(0,0,9,1.9,C.floor,.08);
 g.label('Country A',-2.4,0,2.2);g.label('Country B',2.4,0,2.2);
 const stack=(x,parts,a)=>{let y=.08;for(const [h,col] of parts){const o=g.group(x,y,0);g.box(o,1.6,h-.05,1,.04,g.mat(col),0,h/2,0);y+=h;if(a)g.hop(o)}};
 g.label('<span style="color:'+C.gold+'">■</span> energy &nbsp; <span style="color:'+C.green+'">■</span> food and care',0,0,-3.9);
 const tag=g.label('',0,0,3.8,'num none');
 const care=c.income==='same'?1.4:2.6,extra=c.change==='energy'?care===1.4?1.4:1.4:care;
 const events=[
  a=>{stack(-2.4,[[1,C.gold],[1.4,C.green]],a);return 'Country A: some energy, and what its income buys.'},
  a=>{const food=c.income==='same'&&c.change==='energy'?1.4:c.income==='same'?2.2:2.8;stack(2.4,[[2.4,C.gold],[food,C.green]],a);return 'Country B uses more energy. Look at what else is different.'},
  ()=>{tag.set(r.isolated?'One difference':'Mixed causes','num');return r.isolated?'Only energy differs, so a gap in lives points to it.':'More than energy differs, so the cause cannot be told apart.'},
 ];
 return steps(r,c.task?tasks.cause.solved(c,c):r.isolated,'Compare two countries. Watch what differs besides energy.',events,1100);
}
export const timeline=(g,c)=>c.task==='cause'?apart(g,c):curve(g,c);
