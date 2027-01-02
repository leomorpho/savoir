// What each worker brings in, what they are paid, and a floor that slides up between. Pure rules, then the pay ladder and the job count.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const TOWNS={cafe:{market:10,adds:[15],names:['Café worker']},city:{market:11,adds:[16,19,22],names:['Cook','Clerk','Driver']},rural:{market:9,adds:[12,14,17],names:['Cook','Clerk','Driver']}};
const FLOORS={cafe:[0,12,18],city:[9,11,15,18,20],rural:[9,11,13,15,18]};
// floor: the legal lowest wage. town: which local employers.
export function sim({floor=0,town='cafe'}){
 const t=TOWNS[town],jobs=t.adds.map(adds=>({adds,kept:floor<=adds,pay:Math.max(t.market,floor)}));
 return {jobs,market:t.market,kept:jobs.filter(j=>j.kept).length,raise:Math.max(0,floor-t.market)};
}
const best=town=>Math.max(...FLOORS[town].filter(f=>sim({floor:f,town}).kept===3));
// what happened to jobs that vanished from below the floor: 'up' means nearly all reappear at or just above it
export const counts=truth=>({below:[500,0],near:[200,truth==='up'?690:260],high:[300,300]});
export const tasks={
 floor:{
  make:r=>{const town=pick(r,['city','rural']);return {task:'floor',town,floor:FLOORS[town].at(-1),show:['floor']}},
  q:s=>'Three local workers earn '+money(TOWNS[s.town].market)+' and bring in '+TOWNS[s.town].adds.map(money).join(', ')+' an hour. Choose the highest floor that keeps all three jobs.',
  solved:(s,c)=>c.floor===best(c.town),
  answer:s=>({floor:best(s.town)}),
  why:s=>'A job survives while the worker brings in at least the floor. Here the lowest brings in '+money(TOWNS[s.town].adds[0])+', so the safe floor depends on local pay.',
  real:'Real employers do not announce what each worker brings in, so how far a floor can go is studied, not read off.'},
 count:{
  make:r=>({task:'count',truth:pick(r,['up','lost']),look:'below',verdict:'kept',show:['look','verdict']}),
  q:()=>'A floor rose and 500 jobs below it vanished. Choose what to count, then say whether the jobs were kept or destroyed.',
  solved:(s,c)=>c.look==='near'&&c.verdict===(c.truth==='up'?'kept':'lost'),
  answer:s=>({look:'near',verdict:s.truth==='up'?'kept':'lost'}),
  why:s=>s.truth==='up'?'Jobs at or just above the floor grew by 490, close to the 500 that vanished below.':'Jobs at or just above the floor grew by only 60, so most of the 500 did not move up.',
  real:'Studies differ partly in how long and how widely they look for the moved jobs.'},
};
export const figures={ladder:{floor:0,town:'cafe',show:['floor']}};
export const button='Bring in the floor';
export const settings=s=>shown([
 ['floor','Wage floor',FLOORS[s.town||'cafe'].map(f=>[f,f?money(f):'None'])],
 ['look','Count',[['below','Below the floor'],['average','Average pay'],['near','At or just above']]],
 ['verdict','Jobs were',[['kept','Kept'],['lost','Destroyed']]],
],s);
function tally(g,c){
 const t=counts(c.truth),H=v=>v/230,names=['Below floor','At or just above','Well above'],keys=['below','near','high'];
 const bars=keys.map((k,i)=>{const x=(i-1)*3.3;g.slab(x,0,2.4,1.4,C.floor,.1);g.label(names[i],x,0,1.9);
  const ghost=g.group(x,.1,-.4);g.box(ghost,1.1,H(t[k][0]),.08,.02,g.mat(C.mute),0,H(t[k][0])/2,0);
  const o=g.group(x,.1,0);o.m=g.mat(C.blue);g.box(o,1.1,1,.8,.03,o.m,0,.5,0);o.scale.y=H(t[k][0]);
  return {o,x,tag:g.label(String(t[k][0]),x,H(t[k][0])+.9,0,'num')}});
 const head=g.label('Jobs before the floor',0,0,-6.2,'pill');
 const r={kept:c.truth==='up'};
 const events=[
  a=>{head.set('Jobs after the floor');bars.forEach((b,i)=>{const [from,to]=t[keys[i]].map(H);if(a)g.tween(600,q=>{b.o.scale.y=Math.max(.001,from+(to-from)*q)});else b.o.scale.y=Math.max(.001,to);b.o.visible=to>0;b.tag.set(String(t[keys[i]][1]));b.tag.at(b.x,to+.9,0)});return 'The floor arrives. Grey rails mark the old counts.'},
  ()=>{bars.forEach((b,i)=>b.o.m.color.set((c.look==='below'&&!i)||(c.look==='near'&&i===1)||c.look==='average'?C.gold:C.blue));
   return c.look==='below'?'You count only below the floor: 500 fewer. Where they went is not counted.':c.look==='average'?'Average pay rose. It does not say how many jobs there are.':'You count at and just above the floor: '+(t.near[1]-t.near[0])+' more jobs than before.'},
 ];
 events.push(()=>'You say the jobs were '+(c.verdict==='kept'?'kept':'destroyed')+', counting '+({below:'below the floor',average:'average pay',near:'near the floor'})[c.look]+'.');
 return steps(r,tasks.count.solved(c,c),'Bars count local jobs by what they pay. The floor has not arrived yet.',events,1000);
}
export function timeline(g,c){
 if(c.task==='count')return tally(g,c);
 const {floor=0,town='cafe'}=c,r=sim(c),t=TOWNS[town],n=r.jobs.length,H=v=>v*.16,X=i=>n===1?0:(i-1)*3.3;
 const rows=r.jobs.map((j,i)=>{
  g.slab(X(i),0,2.7,1.6,C.floor,.1);g.label(t.names[i],X(i),0,2);
  const ghost=g.group(X(i)-.35,.1,0);g.box(ghost,.75,H(j.adds),.7,.03,g.mat(C.pale),0,H(j.adds)/2,0);
  const pay=g.group(X(i)+.5,.1,0);pay.m=g.mat(C.blue);g.box(pay,.75,1,.7,.03,pay.m,0,.5,0);pay.scale.y=H(t.market);
  return {pay,who:g.person(X(i)+.1,3.4,C.cyan),tag:g.label(money(t.market),X(i),0,-1.9,'num')};
 });
 g.label('<span style="color:'+C.sky+'">■</span> brings in',-2.7,0,-3.6);g.label('<span style="color:'+C.blue+'">■</span> is paid',.6,0,-3.6);
 const rail=g.group(0,0,.55),m=g.mat(C.gold);g.box(rail,n===1?3.4:9.8,.09,.09,.02,m,0,0,0);rail.visible=false;
 const tag=g.label('',3.9,0,-3.6,'num none');
 const events=[
  a=>{if(floor){rail.visible=true;if(a){rail.position.y=0;g.move(rail,[0,.1+H(floor),.55],600)}else rail.position.y=.1+H(floor);tag.set('Floor '+money(floor),'num')}return floor?'A floor of '+money(floor)+' an hour arrives.':'No floor. Pay stays at '+money(t.market)+', below what each brings in.'},
  ...r.jobs.map((j,i)=>a=>{const w=rows[i];
   if(j.kept){w.pay.scale.y=H(j.pay);w.tag.set(money(j.pay),'num');if(a)g.hop(w.who)}
   else{w.pay.visible=false;w.tag.set('No job','num bad');place(g,w.who,X(i)+.1,0,4.6,a)}
   return t.names[i]+' brings in '+money(j.adds)+'. '+(j.kept?(floor>t.market?'Still worth employing at '+money(j.pay)+'.':'Paid '+money(j.pay)+'.'):'A wage of '+money(floor)+' costs more, so the job goes.')}),
 ];
 events.push(()=>r.kept<n?'Above what a worker brings in, the floor removes the job.':floor>t.market?'Every job stays and pay rises. The employer keeps less of the gap.':'The employer keeps the whole gap between pay and what is brought in.');
 return steps(r,c.task?tasks[c.task].solved(c,c):r.kept===n&&floor>t.market,'The pale column is what a worker brings in. The blue one is their pay.',events,900);
}
export const miss={
 floor:(s,c)=>{const r=sim(c);return c.floor===best(c.town)?'':r.kept<3?'A floor of '+money(c.floor)+' is above what '+(3-r.kept===1?'one worker brings':'some workers bring')+' in, so that work is no longer worth offering.':'All jobs stay, but '+money(c.floor)+' is not the highest safe floor. Pay could rise further without losing one.'},
 count:(s,c)=>tasks.count.solved(s,c)?'':c.look==='below'?'Jobs below a new floor vanish either way, by being raised or destroyed. That count cannot tell them apart.':c.look==='average'?'Average pay can rise while jobs are lost, since it only covers people still employed. Count the jobs.':'You counted the right jobs, but read them wrongly: they grew by '+(c.truth==='up'?'490, nearly all of the 500 that vanished.':'only 60 of the 500 that vanished.'),
};
