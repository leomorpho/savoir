// Ten lives as bars. Early deaths drag the average far down while survivors still grow old.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

const BASE=[70,72,74,76,78,80,82,84,86,88];
export const lives=deaths=>BASE.map((v,i)=>deaths==='child'&&i<4?2:deaths==='late'&&i>5?72:v);
export const mean=a=>Math.round(a.reduce((s,v)=>s+v,0)/a.length);
export const where=at80=>at80==='same'?'young':'old';
export const tasks={
 pull:{
  make:r=>({task:'pull',era:pick(r,['An old town','A past village']),deaths:'none',show:['deaths']}),
  q:s=>s.era+' has a low life expectancy at birth, yet many adults there live past 70. Which extra deaths produce that?',
  solved:(s,c)=>c.deaths==='child',
  answer:()=>({deaths:'child'}),
  why:()=>'Very short lives pull the average far down without shortening the lives of those who survive childhood.',
  real:'An average at birth is not a typical adult age of death.'},
 gap:{
  make:r=>{const at80=pick(r,['same','behind']);return {task:'gap',at80,spot:at80==='same'?'old':'young',show:['spot']}},
  q:s=>'A country trails its peers in life expectancy at birth. At age 80 it '+(s.at80==='same'?'does as well as they do':'trails them by a similar amount, while younger death rates match')+'. Where is the gap?',
  solved:(s,c)=>c.spot===where(s.at80),
  answer:s=>({spot:where(s.at80)}),
  why:s=>s.at80==='same'?'If 80-year-olds do as well, the extra deaths must happen earlier in life.':'Younger death rates match, so the shortfall shows up in the years after 80.',
  real:'Compare the figure at 80 alongside the figure at birth.'},
};
export const miss={
 pull:(s,c)=>c.deaths==='none'?'With no extra deaths the average stays high, so there is no low figure to explain.':'Extra deaths late in life lower the average only a little and leave fewer people past 80.',
 gap:(s,c)=>c.spot==='old'?'The figure at 80 matches the peers, so old age is not where the country falls behind.':'Death rates at younger ages match here. Look at what happens after 80.',
};
export const figures={lives:{deaths:'none',show:['deaths']}};
export const button='Follow ten lives';
export const settings=s=>shown([
 choices('deaths','Extra deaths',{none:'None',child:'In childhood',late:'Late in life'}),
 choices('spot','Gap is in',{young:'Younger ages',old:'Old age'}),
],s);
const H=v=>v/20;
function bar(g,x,z,v,col){const o=g.group(x,0,z);g.box(o,.7,H(v),.8,.05,g.mat(col),0,H(v)/2,0);return o}
export function timeline(g,c){
 if(c.task==='gap'){
  const ok=c.spot===where(c.at80),young=where(c.at80)==='young';
  g.slab(-2.8,0,4.6,1.3,C.floor,.08);g.slab(2.8,0,4.6,1.3,C.floor,.08);
  g.label('This country',-2.8,0,3.4);g.label('Its peers',2.8,0,3.4);
  g.label('Birth',-4.2,0,1.8);g.label('Age 80',-1.4,0,1.8);g.label('Birth',1.4,0,1.8);g.label('Age 80',4.2,0,1.8);
  return steps({},ok,'Pairs of bars compare life expectancy at birth and at 80.',[
   a=>{const b=bar(g,-4.2,0,66,C.red),p=bar(g,1.4,0,80,C.green);if(a){g.hop(b);g.hop(p)}return 'At birth, this country trails its peers.'},
   a=>{const b=bar(g,-1.4,0,young?36:24,young?C.green:C.red),p=bar(g,4.2,0,36,C.green);if(a){g.hop(b);g.hop(p)}return young?'At 80, the years left match. The loss happens earlier.':'At 80 this country also trails, and younger rates match.'},
   a=>ok?'Your answer fits what the two comparisons show.':'These comparisons point to the other part of life.',
  ],1300);
 }
 const v=lives(c.deaths),m=mean(v),ok=c.task?c.deaths==='child':true;
 g.slab(0,0,10.6,1.6,C.mist,.08);
 const avg=g.label('Average age',0,0,3);
 return steps({},ok,'Each bar is the age one person reaches. Watch the average line.',[
  a=>{v.forEach((age,i)=>{const b=bar(g,-4.5+i,0,age,age<10?C.red:C.purple);if(a)g.hop(b)});return c.deaths==='child'?'Four die as infants. The other six still reach old age.':c.deaths==='late'?'Some die earlier in old age, but nobody dies young.':'All ten reach old age.'},
  a=>{const line=g.group(0,H(m),.55);g.box(line,10.4,.12,.12,.02,g.mat(C.gold),0,0,0);avg.set('Average '+m);
   return c.deaths==='child'?'The average falls far below the age most adults here reach.':'The average sits close to the ages people actually reach.'},
 ],1400);
}
