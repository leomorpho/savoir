// Grants in one year can belong to older applicants, and visa labels split one reason across lines.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

export const followed=c=>c.cohort==='mine'&&c.appeals==='in';
export const workRelated=(line,work,family)=>({visa:work,with:work+family,all:12})[line];
export const tasks={
 follow:{
  make:r=>({task:'follow',claim:pick(r,['asylum','protection']),cohort:'year',appeals:'out',show:['cohort','appeals']}),
  q:s=>'You want the share of this year’s '+s.claim+' applicants who succeed in the end. What do you count?',
  solved:(s,c)=>followed(c),
  answer:()=>({cohort:'mine',appeals:'in'}),
  why:()=>'Follow the same applicants to their outcomes, including refusals that appeals overturn. Keep waiting cases apart.',
  real:'Grants dated this year may answer applications made earlier.'},
 work:{
  make:r=>({task:'work',family:pick(r,[3,4]),line:'visa',show:['line']}),
  q:s=>'Four workers arrive on work visas, '+s.family+' partners and children come with them on family visas, and others come for study. Which count shows arrivals tied to work?',
  solved:(s,c)=>c.line==='with',
  answer:()=>({line:'with'}),
  why:()=>'The workers’ families moved because of the jobs, though the records file them under family.',
  real:'A legal route is not a motive. Free movement may also be listed apart.'},
};
export const miss={
 follow:(s,c)=>c.cohort==='year'?'Grants made this year can belong to people who applied earlier, so the two totals do not match.':'These are the right applicants, but leaving out appeals misses refusals that are later overturned.',
 work:(s,c)=>c.line==='visa'?'The work visa line leaves out partners and children who moved along with the workers.':'All arrivals include students and others whose move has no stated link to these jobs.',
};
export const figures={queue:{delay:'late',show:['delay']}};
export const button='Decide the cases';
export const settings=s=>shown([
 choices('delay','Decisions take',{soon:'Same year',late:'A year'}),
 choices('cohort','Grants of',{year:'This year',mine:'These applicants'}),
 choices('appeals','Appeals',{out:'Left out',in:'Counted'}),
 choices('line','Count',{visa:'Work visas',with:'Work and families',all:'Everyone'}),
],s);
export function timeline(g,c){
 if(c.task==='work')return work(g,c);
 const task=c.task==='follow',late=task||c.delay==='late',ok=task?followed(c):!late;
 g.slab(-2.9,0,4.6,7,C.pale,.08);g.slab(2.9,0,4.6,7,C.mist,.08);
 g.label('Last year',-2.9,0,-4.6);g.label('This year',2.9,0,-4.6);
 const old=Array.from({length:6},(_,i)=>g.disc(-4.4+(i%3)*1.2,.2,-2+Math.floor(i/3)*1.2,.4,.3,C.brown));
 const young=Array.from({length:6},(_,i)=>g.disc(1.4+(i%3)*1.2,.2,-2+Math.floor(i/3)*1.2,.4,.3,C.purple));
 const note=g.label('Applications',0,0,5);
 return steps({},ok,'Brown applied last year, purple this year. A grant turns green.',[
  a=>{
   const chosen=late?old:young;
   chosen.slice(0,3).forEach((d,i)=>{d.m.color.set(C.green);place(g,d,1.4+i*1.2,.2,1.8,a)});
   note.set('3 grants this year');
   return late?'This year’s grants go to people who applied last year.':'Decisions are quick, so this year’s grants go to this year’s applicants.';
  },
  a=>{
   if(!task)return late?'Dividing this year’s grants by this year’s applications mixes two groups.':'Only here do both yearly totals describe the same people.';
   if(c.cohort==='mine'){young.slice(0,2).forEach((d,i)=>{if(i===0||c.appeals==='in'){d.m.color.set(C.green);if(a)g.hop(d)}});note.set('Followed onward');return ok?'Each of these applicants is followed, and appeals are counted.':'The same people are followed, but successful appeals are missing.'}
   return 'This divides grants to older applicants by new applications.';
  },
 ],1400);
}
function work(g,c){
 const fam=c.family,ok=c.line==='with',n=workRelated(c.line,4,fam);
 g.slab(-3.2,-2.2,3.6,3.2,C.pale);g.label('Work visa',-3.2,0,-4.8);
 g.slab(.8,-2.2,3.6,3.2,C.mist);g.label('Family visa',.8,0,-4.8);
 g.slab(4.2,-2.2,2.2,3.2,C.wood);g.label('Study',4.2,0,-4.8);
 const at=[...Array.from({length:4},(_,i)=>[-4.1+(i%2)*1.6,-2.9+Math.floor(i/2)*1.4,C.blue]),...Array.from({length:fam},(_,i)=>[-.1+(i%2)*1.6,-2.9+Math.floor(i/2)*1.4,C.cyan]),...Array.from({length:12-4-fam},(_,i)=>[3.7+(i%2)*1,-2.9+Math.floor(i/2)*.9,C.brown])];
 const ps=at.map(([x,z,col])=>g.disc(x,.22,z,.36,.6,col));
 const count=g.label('Count',0,0,4.6);
 return steps({},ok,'Blue are workers, light blue their families, brown students.',[
  a=>{g.link([-2,-.4],[.2,-.4],C.blue,.25);return 'The families arrived together with the workers.'},
  a=>{ps.slice(0,n).forEach((p,i)=>place(g,p,-3.6+(i%6)*1.35,.22,1.4+Math.floor(i/6)*1.3,a));count.set(n+' counted');
   return ok?'Workers and their families are counted together.':c.line==='visa'?'Only the four workers are counted.':'Everyone is counted, whatever brought them.'},
 ],1400);
}
