// A lottery evens out the groups. It does not carry a result to another runner or place.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';

export const alike=c=>c.assign==='lottery'&&c.villages===12;
export const matches=c=>c.runner==='government'&&c.where==='planned';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 groups:{
  make:r=>({task:'groups',course:pick(r,['reading','health']),assign:'choose',villages:2,show:['assign','villages']}),
  q:s=>'Keen villages may do better with any '+s.course+' programme. Set up groups that are alike apart from the programme.',
  solved:(s,c)=>alike(c),
  answer:()=>({assign:'lottery',villages:12}),
  why:()=>'A lottery breaks the link between keenness and joining. With enough villages, chance evens out the groups on average.',
  real:'A fair comparison speaks for the villages studied, not for every place.'},
 scale:{
  make:r=>({task:'scale',course:pick(r,['teaching','nutrition']),runner:'charity',where:'pilot',show:['runner','where']}),
  q:s=>'A charity’s '+s.course+' pilot worked. The government plans to run it in another province. Set up the next test to check that plan.',
  solved:(s,c)=>matches(c),
  answer:()=>({runner:'government',where:'planned'}),
  why:()=>'A trial tests the whole programme as delivered, so the test should use the planned runner in the planned setting.',
  real:'Even that test may shrink or grow again when the programme reaches full scale.'},
};
export const miss={
 groups:(s,c)=>c.assign==='choose'?'Villages that choose to join may already be keener or richer, so the gap mixes that with the programme.':'Chance decides, but with only 2 villages one can still be very unlike the other.',
 scale:(s,c)=>c.runner==='charity'&&c.where==='pilot'?'This repeats the pilot. It says nothing about government delivery in the other province.':c.runner==='charity'?'The place matches the plan, but the charity still runs it. Government delivery remains untested.':'The government runs it, but in the old area. The new province may respond differently.',
};
export const figures={runner:{runner:'charity',where:'pilot',show:['runner']}};
export const button='Run the trial';
export const settings=s=>shown([
 choices('assign','Who joins',{choose:'Villages choose',lottery:'Lottery'}),
 numbers('villages','Villages',[2,12]),
 choices('runner','Run by',{charity:'Charity',government:'Government'}),
 choices('where','Tested in',{pilot:'Pilot area',planned:'Planned province'}),
],s);
function hut(g,x,z,col){const o=g.group(x,0,z);g.box(o,.75,.55,.75,.05,g.mat(col),0,.28,0);g.box(o,.95,.18,.95,.05,g.mat(C.brown),0,.64,0);return o}
export function timeline(g,c){
 if(c.task==='groups'){
  const ok=alike(c),n=c.villages;
  g.slab(-2.8,2,4.8,4,C.pale);g.label('Programme',-2.8,0,5);
  g.slab(2.8,2,4.8,4,C.mist);g.label('No programme',2.8,0,5);
  const keen=i=>i<n/2;
  const huts=Array.from({length:n},(_,i)=>hut(g,-3.75+(i%6)*1.5,-3.4+Math.floor(i/6)*1.3,keen(i)?C.gold:C.white));
  g.label('Gold: keen',0,0,-5.6);
  return steps({},ok,'Half the villages are keen. Watch which side each one joins.',[
   a=>{
    const inside=c.assign==='choose'?i=>keen(i):n===2?i=>i===0:i=>i%2===0;
    let l=0,r=0;
    huts.forEach((h,i)=>{const L=inside(i),k=L?l++:r++;place(g,h,(L?-2.8:2.8)-1.3+(k%3)*1.3,.22,1+Math.floor(k/3)*1.6,a)});
    return c.assign==='choose'?'The keen villages sign up and the others stay out.':n===2?'Chance sends one of the two villages to each side.':'Chance sends keen and other villages to both sides.';
   },
   a=>ok?'Each side holds a similar mix, so a later gap points to the programme.':n===2&&c.assign==='lottery'?'One side is all keen and the other is not, by plain bad luck.':'The sides differed before the programme began.',
  ],1500);
 }
 const task=!!c.task,ok=task?matches(c):c.runner==='charity';
 for(const [x,name] of [[-2.9,'Pilot area'],[2.9,'Planned province']]){g.slab(x,.6,4.6,4.4,C.mint);g.label(name,x,0,3.8);for(const d of [-1.2,1.2])hut(g,x+d,-.4,C.white)}
 const x=c.where==='pilot'?-2.9:2.9;
 const lead=g.person(0,-3.6,c.runner==='charity'?C.purple:C.cyan);g.label(c.runner==='charity'?'Charity team':'Government office',0,0,-5.3);
 const score=g.label('Scores',0,0,5.6);
 return steps({},ok,'The same lesson books go out. Watch who delivers them, and where.',[
  a=>{place(g,lead,x,.22,1.6,a);return 'The '+(c.runner==='charity'?'charity':'government office')+' runs the programme in the '+(c.where==='pilot'?'pilot area':'planned province')+'.'},
  a=>{for(const d of [-1.2,1.2]){const b=page(g,x+d,1.4,-.4,C.sky,{w:.6,h:.7});if(a)g.hop(b)}
   const up=c.runner==='charity';
   score.set(task?matches(c)?'Result: this plan':'Result: another setup':up?'Scores rose':'Scores did not move');
   if(task)return ok?'Runner and place match the plan, so the result speaks to it.':'The test differs from the plan, so its result may not carry over.';
   return up?'Scores rise under the charity, as in one trial in Kenya.':'Under the government, scores did not move in that Kenyan trial.';
  },
 ],1400);
}
