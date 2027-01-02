// One death can sit under two risks, and years lost can order risks differently from deaths.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';

export const groups=both=>{const smoke=[0,1,2,3,4],bp=Array.from({length:6},(_,i)=>5-both+i);return {smoke,bp}};
export const counted=(how,both)=>{const {smoke,bp}=groups(both),once=new Set([...smoke,...bp]).size;return ({sum:smoke.length+bp.length,once,both})[how]};
// Six deaths tied to blood pressure, five to dirty air. Children lose many more years each.
export const pollution=c=>c.measure==='deaths'?[5,6]:c.harms==='children'?[11,6]:[5,6];
export const tasks={
 once:{
  make:r=>({task:'once',both:pick(r,[2,3]),how:'sum',show:['how']}),
  q:s=>'In a small case, 5 deaths are tied to smoking and 6 to blood pressure, and '+s.both+' people appear in both. How many different people could removing both risks concern?',
  solved:(s,c)=>c.how==='once',
  answer:()=>({how:'once'}),
  why:()=>'A person who appears under both risks is still one person, so count each only once.',
  real:'Separate attributable totals are not added into a count of people.'},
 years:{
  make:r=>({task:'years',city:pick(r,['A city','A region']),measure:'deaths',harms:'old',show:['measure','harms']}),
  q:s=>s.city+' ties 6 deaths to blood pressure and 5 to dirty air. What view can put dirty air first without changing any death count?',
  solved:(s,c)=>pollution(c)[0]>pollution(c)[1],
  answer:()=>({measure:'years',harms:'children'}),
  why:()=>'Counting years lost, and including children harmed by dirty air, adds many years for each early death.',
  real:'Age at death changes the years lost.'},
};
export const miss={
 once:(s,c)=>c.how==='sum'?'Adding the two totals counts the people in both groups twice.':'Only the overlap leaves out everyone who had just one of the two risks.',
 years:(s,c)=>c.measure==='deaths'?'Counting deaths, dirty air has 5 against 6, whatever ages the people were.':'With only older people harmed, each death costs about the same years, so the order holds.',
};
export const figures={lens:{lens:'smoke',both:2,show:['lens']}};
export const button='Apply the lens';
export const settings=s=>shown([
 choices('lens','Lens',{smoke:'Smoking',bp:'Blood pressure'}),
 choices('how','Count',{sum:'Add totals',once:'Each once',both:'Overlap only'}),
 choices('measure','Measure',{deaths:'Deaths',years:'Years lost'}),
 choices('harms','Dirty air hits',{old:'Older only',children:'Children too'}),
],s);
const spot=i=>[-3.6+(i%4)*2.4,-2.6+Math.floor(i/4)*2.3];
export function timeline(g,c){
 if(c.task==='years')return years(g,c);
 const {smoke,bp}=groups(c.both),ok=c.task?c.how==='once':true;
 const ps=Array.from({length:12},(_,i)=>{const [x,z]=spot(i);return g.disc(x,.15,z,.55,.5,C.steel)});
 const note=g.label('12 deaths',0,0,5);
 const light=(list,col,a,dy)=>list.filter(i=>i<12).forEach(i=>{const [x,z]=spot(i);const m=g.disc(x+dy,.7,z,.3,.2,col);if(a)g.hop(m)});
 if(!c.task)return steps({},ok,'Each disc is one death. A lens marks those tied to a risk.',[
  a=>{light(c.lens==='smoke'?smoke:bp,c.lens==='smoke'?C.brown:C.purple,a,0);note.set((c.lens==='smoke'?smoke:bp).length+' marked');return c.lens==='smoke'?'These deaths might not have happened without smoking.':'These deaths might not have happened with normal blood pressure.'},
  a=>{ps.forEach((p,i)=>{if(smoke.includes(i)&&bp.includes(i)){p.m.color.set(C.gold);if(a)g.hop(p)}});return 'Gold discs light up under both lenses. Each is still one death.'},
 ],1300);
 return steps({},ok,'Brown marks smoking, purple blood pressure. Some deaths carry both.',[
  a=>{light(smoke,C.brown,a,-.3);light(bp,C.purple,a,.3);return 'Both lenses are applied to the same twelve deaths.'},
  a=>{ps.forEach((p,i)=>{const s=smoke.includes(i),b=bp.includes(i);if(c.how==='both'?s&&b:s||b){p.m.color.set(C.blue);if(a)g.hop(p)}});note.set(counted(c.how,c.both)+' counted');
   return c.how==='sum'?'The total counts some people twice, so it is more than the discs lit.':ok?'Every affected person is counted once.':'Only people with both risks are counted.'},
 ],1300);
}
function years(g,c){
 const v=pollution(c),ok=v[0]>v[1];
 for(const x of [-2.8,2.8])g.slab(x,.6,2.1,5.7,C.floor,.08);
 g.label('Dirty air',-2.8,0,4.7);g.label('Blood pressure',2.8,0,4.7);
 const note=g.label(c.measure==='years'?'Years lost':'Deaths',0,0,-4.9);
 const column=(x,n,col,a)=>{for(let i=0;i<n;i++){const b=g.slab(x+(i%2)*.9-.45,3-Math.floor(i/2)*1.15,.8,.95,col,.4);if(a)g.hop(b)}};
 return steps({},ok,'Two columns stand for the two risks. Watch which is taller.',[
  a=>{column(2.8,v[1],C.purple,a);return 'Blood pressure builds its column.'},
  a=>{column(-2.8,v[0],C.brown,a);note.set(v[0]+' against '+v[1]);return ok?'Early deaths of children add many years, so dirty air comes first.':'Dirty air stays behind blood pressure in this view.'},
 ],1300);
}
