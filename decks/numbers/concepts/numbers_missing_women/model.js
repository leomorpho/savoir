// Each skewed year adds to a running total. A better ratio adds less, and only the usual level adds nothing.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

export const added=ratio=>({high:3,better:1,usual:0})[ratio];
export const total=(ratio,years)=>added(ratio)*years;
export const pressure=c=>c.size===1&&c.wish==='strong';
export const tasks={
 stop:{
  make:r=>({task:'stop',years:pick(r,[3,4]),ratio:'high',show:['ratio']}),
  q:s=>'Scans stay available for '+s.years+' more years. Choose a birth ratio that stops the count of missing women from growing.',
  solved:(s,c)=>added(c.ratio)===0,
  answer:()=>({ratio:'usual'}),
  why:()=>'Only a return to the usual level adds nothing. A better but still skewed ratio keeps adding.',
  real:'Stopping new additions does not bring back those already missing.'},
 sons:{
  make:r=>({task:'sons',place:pick(r,['one town','one region']),size:4,wish:'weak',show:['size','wish']}),
  q:s=>'In '+s.place+', scans make selection possible. Choose the family conditions that push hardest toward it.',
  solved:(s,c)=>pressure(c),
  answer:()=>({size:1,wish:'strong'}),
  why:()=>'With one child, many couples would have no son by chance. A strong wish for a son gives them a reason to act.',
  real:'Selection needs both a preference and a way to act on it.'},
};
export const miss={
 stop:(s,c)=>c.ratio==='high'?'A very skewed ratio adds many to the missing total every year, so the column climbs fast.':'The ratio is better but still above the usual level, so each year still adds to the total.',
 sons:(s,c)=>c.size!==1&&c.wish!=='strong'?'With several chances for a son and no strong wish for one, there is little push to select.':c.size!==1?'The wish is strong, but with four births most couples would have a son by chance.':'Many couples have no son, but without a strong wish for one they have little reason to select.',
};
export const figures={years:{years:4,ratio:'high',show:['ratio']}};
export const button='Count the years';
export const settings=s=>shown([
 choices('ratio','Birth ratio',{high:'Very skewed',better:'Improved',usual:'Usual'}),
 ['size','Children',[[1,'1'],[4,'4']]],
 choices('wish','Wish for a son',{weak:'Weak',strong:'Strong'}),
],s);
export function timeline(g,c){
 if(c.task==='sons')return sons(g,c);
 const n=c.years,ok=c.task?added(c.ratio)===0:c.ratio==='usual';
 g.label('Newborns',-2.4,0,-5.4);g.label('Missing total',3.6,0,-5.4);
 g.slab(3.6,0,2,8.8,C.mist,.08);
 const tally=g.label('0',3.6,0,5.4);
 let block=0;
 const events=Array.from({length:n},(_,i)=>a=>{
  const z=-3.6+i*2;
  const boys=c.ratio==='high'?5:c.ratio==='better'?4:3,girls=6-boys+0;
  for(let k=0;k<boys;k++)g.disc(-4.7+k*.65,.1,z,.27,.25,C.cyan);
  for(let k=0;k<girls;k++){const d=g.disc(-4.7+(boys+k)*.65,.1,z,.27,.25,C.purple);if(a)g.hop(d)}
  for(let k=0;k<added(c.ratio);k++){const b=g.slab(3.1+(block%2)*1,3.8-Math.floor(block/2)*1.25,.8,.9,C.red,.35);block++;if(a)g.hop(b)}
  tally.set(total(c.ratio,i+1)+' missing');
  if(i<n-1)return c.ratio==='usual'?'This year is at the usual level, so nothing is added.':'Boys outnumber the usual share, and the shortfall is added to the column.';
  return c.ratio==='usual'?'At the usual level the column stays where it is.':c.ratio==='better'?'Each year adds less, but the total is still growing.':'A large addition each year makes the total climb quickly.';
 });
 return steps({},ok,'Blue is boys, purple is girls. The column keeps every past shortfall.',events,1000);
}
function sons(g,c){
 const ok=pressure(c),n=c.size;
 const couples=[[-3.6,-2.6],[0,-2.6],[3.6,-2.6],[-3.6,1.6],[0,1.6],[3.6,1.6]];
 couples.forEach(([x,z])=>g.slab(x,z,2.9,2.8,C.mist,.12));
 const note=g.label('6 couples',0,0,4.6);
 return steps({},ok,'Blue is a son, purple a daughter. Watch which couples have no son by chance.',[
  a=>{
   couples.forEach(([x,z],i)=>{for(let k=0;k<n;k++){const son=n===1?i%2===0:(i+k)%2===0||i===5&&false;const d=g.disc(x+(n===1?0:(k%2?.6:-.6)),.15,z+(n===1?0:k<2?-.6:.6),.4,.35,son?C.cyan:C.purple);if(a)g.hop(d)}});
   note.set(n===1?'3 without a son':'0 without a son');
   return n===1?'With one child each, half of these couples have no son.':'With four children each, every couple here has a son by chance.';
  },
  a=>{
   if(c.wish==='strong'&&n===1)couples.forEach(([x,z],i)=>{if(i%2){const f=g.slab(x,z,2.9,.25,C.red,.4);if(a)g.hop(f)}});
   return ok?'A strong wish and few births leave many couples tempted to select.':c.wish==='strong'?'The wish is strong, yet chance already gives these couples sons.':'A weak wish for sons gives little reason to select.';
  },
 ],1400);
}
