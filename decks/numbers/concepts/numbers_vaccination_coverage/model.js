// An outbreak runs through whatever gaps remain, and having a tool is not the same as it working.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

// Unprotected children among 20 in the yard.
export const gaps=c=>({most:{one:6,two:4},nearly:{one:3,two:1}})[c.reach][c.doses];
export const stops=c=>gaps(c)<=1;
export const tasks={
 stop:{
  make:r=>({task:'stop',school:pick(r,['A village school','A town school']),reach:'most',doses:'one',show:['reach','doses']}),
  q:s=>s.school+' wants measles outbreaks to die out. How many children need how many doses?',
  solved:(s,c)=>stops(c),
  answer:()=>({reach:'nearly',doses:'two'}),
  why:()=>'Measles spreads so easily that nearly every child needs two doses before the gaps are too few.',
  real:'About 95 in 100 need immunity.'},
 tool:{
  make:r=>({task:'tool',tool:pick(r,['bed net','indoor spray']),check:'have',show:['check']}),
  q:s=>'Mosquitoes may now resist the chemical on a '+s.tool+'. What should a team measure to know whether people are still protected?',
  solved:(s,c)=>c.check==='both',
  answer:()=>({check:'both'}),
  why:()=>'A tool protects only if people have and use it and it still does its job.',
  real:'Resistance can weaken a tool that is still widely used.'},
};
export const miss={
 stop:(s,c)=>c.reach==='most'&&c.doses==='one'?'Many children are still open to measles, so it passes from one to the next.':c.doses==='one'?'Nearly all got one dose, but one dose leaves enough children unprotected for spread.':'Two doses help, but too many children are missed altogether.',
 tool:(s,c)=>c.check==='have'?'Counting households with the tool says nothing about whether it still works on mosquitoes.':'Testing the chemical alone does not show how many people still have and use the tool.',
};
export const figures={yard:{reach:'most',doses:'one',show:['doses']}};
export const button='Bring one case';
export const settings=s=>shown([
 choices('reach','Children reached',{most:'Most',nearly:'Nearly all'}),
 choices('doses','Doses',{one:'One',two:'Two'}),
 choices('check','Measure',{have:'Who has it',effect:'What it kills',both:'Both'}),
],s);
export function timeline(g,c){
 if(c.task==='tool')return tool(g,c);
 const n=gaps(c),ok=c.task?stops(c):stops(c);
 const open=[2,7,8,12,13,17].slice(0,n===1?1:n);
 g.slab(0,0,10,8,C.mint,.08);
 const ps=Array.from({length:20},(_,i)=>g.disc(-3.8+(i%5)*1.9,.15,-2.8+Math.floor(i/5)*1.8,.48,.6,open.includes(i)?C.white:C.green));
 const note=g.label(n+' unprotected',0,0,5);
 return steps({},ok,'Green children are protected, white ones are not. One case arrives.',[
  a=>{const v=g.disc(-5,.15,-1,.4,.8,C.red);if(a)g.hop(v);return 'A visitor brings measles into the yard.'},
  a=>{ps[open[0]].m.color.set(C.red);if(a)g.shake(ps[open[0]]);return 'The first unprotected child catches it.'},
  a=>{
   if(!ok){open.slice(1).forEach(i=>{ps[i].m.color.set(C.red);if(a)g.hop(ps[i])});note.set(open.length+' ill');return 'It passes from one unprotected child to another.'}
   note.set('1 ill');return 'No other open child is within reach, so the outbreak dies out.';
  },
 ],1200);
}
function tool(g,c){
 const ok=c.check==='both';
 const xs=[-3.6,-1.2,1.2,3.6];
 xs.forEach((x,i)=>{g.slab(x,-1,2,2.4,C.wood);g.box(g.group(x,0,-1),1.5,.15,1.8,.04,g.mat(i<3?C.sky:C.mist),0,1,0);g.person(x,-1,C.purple)});
 g.label('Homes',0,0,-4.2);
 const note=g.label('Measured',0,0,4.6);
 const bugs=Array.from({length:6},(_,i)=>g.ball(-3.5+i*1.4,.4,2,C.dark,.28));
 return steps({},ok,'Three homes of four have the tool. Some mosquitoes now survive it.',[
  a=>{
   if(c.check!=='effect')for(let i=0;i<3;i++){const t=g.slab(xs[i],.8,1.6,.3,C.gold,.4);if(a)g.hop(t)}
   if(c.check!=='have')bugs.forEach((b,i)=>{b.m.color.set(i<2?C.green:C.red);if(a)g.hop(b)});
   note.set(c.check==='have'?'3 of 4 homes':c.check==='effect'?'Kills 2 of 6':'3 of 4 homes · 2 of 6');
   return c.check==='have'?'The team counts the homes that have the tool.':c.check==='effect'?'The team tests what the chemical still kills.':'The team counts the homes and tests the chemical.';
  },
  a=>ok?'Reach looks high while the effect has weakened. Both facts are needed.':c.check==='have'?'Coverage looks as good as ever, and hides the weaker effect.':'The weak effect is found, but not who is still covered.',
 ],1500);
}
