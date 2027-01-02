// A year of school can raise one person's place in line without raising what the country makes.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';

export const output=c=>c.teaches==='skill'&&c.firms?8:4;
const GROUPS={chose:'Chose to stay',top:'Top pupils stayed',rule:'Rule made them',pay:'High vs low pay'};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 country:{
  make:r=>({task:'country',pupils:pick(r,[3,4]),teaches:'paper',firms:false,show:['teaches','firms']}),
  q:s=>'All '+s.pupils+' pupils get one more year. Make the whole country produce more, not just hand out certificates.',
  solved:(s,c)=>output(c)>4,
  answer:()=>({teaches:'skill',firms:true}),
  why:()=>'The year has to build a skill, and workplaces have to be able to use it.',
  real:'Check what pupils learn, not only how long they attend.'},
 compare:{
  make:r=>({task:'compare',age:pick(r,['15 to 16','16 to 17']),group:'chose',show:['group']}),
  q:s=>'A leaving age may move from '+s.age+'. Which comparison best tests whether schooling itself raises pay?',
  solved:(s,c)=>c.group==='rule',
  answer:()=>({group:'rule'}),
  why:()=>'A rule changes years of school for reasons apart from each pupil’s talent or wishes.',
  real:'The result speaks mainly for the pupils whom the rule kept in school.'},
};
export const miss={
 country:(s,c)=>c.teaches==='paper'?'Every pupil gets the same paper, so nobody stands out and nobody can do more than before.':'Pupils learn a skill, but no workplace can use it, so output stays the same.',
 compare:(s,c)=>c.group==='chose'?'Pupils who choose to stay may already differ in wishes and talent, which can raise pay on their own.':c.group==='top'?'Top pupils would likely earn more anyway, so the gap mixes talent with schooling.':'This starts from pay and cannot say whether school caused it or something else did.',
};
export const figures={year:{teaches:'paper',firms:true,show:['teaches']}};
export const button='Add a school year';
export const settings=s=>shown([
 choices('teaches','Year gives',{paper:'A certificate',skill:'A skill'}),
 toggle('firms','Workplaces','Cannot use it','Can use it'),
 choices('group','Compare',GROUPS),
],s);
export function timeline(g,c){
 if(c.task==='compare')return groups(g,c);
 const n=c.pupils||3,v=output(c),ok=c.task?v>4:c.teaches==='skill';
 g.slab(0,-2.6,9,2.4,C.pale);g.label('Classroom',0,0,-4.6);
 const ps=Array.from({length:n},(_,i)=>g.person((i-(n-1)/2)*2.1,-2.6,C.purple));
 g.slab(0,2.6,9,2.6,C.mist);g.label('Work',-3.6,0,4.7);
 const count=g.label('Output: 4',2.6,0,4.7);
 const made=Array.from({length:4},(_,i)=>g.disc(-2.7+i*.75,.22,2.6,.32,.5,C.cyan));
 return steps({},ok,'Every pupil gets another year. Watch what the workplace makes.',[
  a=>{ps.forEach((p,i)=>{const x=(i-(n-1)/2)*2.1;const o=c.teaches==='skill'?g.disc(x+.6,.22,-2.6,.28,.45,C.green):page(g,x+.65,.7,-2.4,C.white,{w:.55,h:.75,ink:C.dark});if(a)g.hop(o)});
   return c.teaches==='skill'?'Each pupil now knows how to do something new.':'Each pupil gets the same certificate. What they can do is unchanged.'},
  a=>{
   if(v>4)for(let i=0;i<4;i++){const d=g.disc(.6+i*.75,.22,2.6,.32,.5,C.green);if(a)g.hop(d)}
   count.set('Output: '+v);
   return v>4?'The workplace uses the skill, so the country makes more.':c.teaches==='skill'?'The workplace cannot use the skill, so output does not move.':'The certificate once set one applicant apart. With all holding it, output does not move.';
  },
 ],1300);
}
function groups(g,c){
 const ok=c.group==='rule';
 for(const [x,n] of [[-2.7,'Stayed longer'],[2.7,'Left earlier']]){g.slab(x,1.8,4.4,3,C.mist);g.label(n,x,0,4.4)}
 // Gold marks a talent that raises pay with or without school.
 const talent=i=>c.group==='rule'?i%2===0:i<4;
 const ps=Array.from({length:8},(_,i)=>g.person(-2.65+(i%4)*1.75,-3.2+Math.floor(i/4)*1.1,talent(i)?C.gold:C.purple));
 g.label('Gold: talented',0,0,-5.6);
 return steps({},ok,'Eight pupils, four of them talented. Watch who lands in each group.',[
  a=>{
   const left=c.group==='rule'?[0,1,4,5]:[0,1,2,3];
   let l=0,r=0;
   ps.forEach((p,i)=>{const isL=left.includes(i),k=isL?l++:r++;place(g,p,(isL?-2.7:2.7)-1+(k%2)*2,.22,1+Math.floor(k/2)*1.4,a)});
   return c.group==='rule'?'The rule keeps some pupils longer, whatever their talent.':'Talented pupils end up mostly on one side.';
  },
  a=>ok?'Both groups hold a similar mix, so a pay gap points more clearly to school.':'A pay gap here could come from talent as much as from the extra years.',
 ],1500);
}
