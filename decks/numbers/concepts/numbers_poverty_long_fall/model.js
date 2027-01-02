// A world total split into one large country and everywhere else, then a crowd counted two ways.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Illustrative counts over five periods.
const LARGE=[9,6,3,1,0],REST=[6,7,8,6,6];
export const series=({without})=>REST.map((v,i)=>without?v:v+LARGE[i]);
// Poor people out of a population of 20 or 40.
export function head({grows,share}){
 const pop=grows?40:20,rate=[.1,.2,.3][share];
 return {pop,count:Math.round(pop*rate),was:4};
}
export const tasks={
 test:{
  make(r){const want=pick(r,['test','world']);return {task:'test',want,without:want==='world',show:['without']}},
  q:s=>s.want==='test'?'A speaker says poverty fell everywhere from the start. Show the view that tests this.':'A speaker wants the world total as a whole, every country included. Show it.',
  solved:(s,c)=>c.without===(c.want==='test'),
  answer:s=>({without:s.want==='test'}),
  why:s=>s.want==='test'?'Taking the large country out shows that the count elsewhere rose for a while.':'The world total includes every country, and one large one drives much of its fall.',
  real:'A claim about everywhere has to survive looking inside the total.'},
 share:{
  make(r){const want=pick(r,['more','same']);return {task:'share',want,grows:false,share:1,show:['grows','share']}},
  q:s=>'Today 4 of 20 people are poor. '+(s.want==='more'?'Make more people poor while the share stays the same.':'Make the share fall while the count of poor people stays the same.'),
  solved:(s,c)=>c.grows&&c.share===(c.want==='more'?1:0),
  answer:s=>({grows:true,share:s.want==='more'?1:0}),
  why:s=>s.want==='more'?'The same share of twice as many people is twice as many poor people.':'Half the share of twice as many people leaves the count where it was.',
  real:'Ask whether a claim uses a share or a number.'},
};
export const figures={
 world:{without:false,show:['without']},
 crowd:{grows:false,share:1,show:['grows']},
};
export const button='Move through time';
export const settings=s=>shown([
 toggle('without','Countries','All','Without China'),
 toggle('grows','Population','Same','Doubles'),
 options('share','Poor share',['10%','20%','30%']),
],s);
export function timeline(g,c){return c.without!=null?chart(g,c):crowd(g,c)}
function chart(g,c){
 const r=series(c);
 g.slab(0,0,10.4,2.2,C.floor,.1);
 const cols=r.map((v,i)=>{
  const o=g.group(-4+i*2,.1,0),H=.27;
  g.box(o,1.3,REST[i]*H,1.2,.04,g.mat(C.gold),0,REST[i]*H/2,0);
  if(!c.without&&LARGE[i])g.box(o,1.3,LARGE[i]*H,1.2,.04,g.mat(C.blue),0,REST[i]*H+LARGE[i]*H/2,0);
  o.visible=false;return o;
 });
 g.label('Early',-4,0,2.4);g.label('Later',4,0,2.4);
 const note=g.label(c.without?'Other places':'World total',0,0,-4.6);
 const show=(a,i)=>{cols[i].visible=true;if(a)g.tween(450,q=>cols[i].scale.y=.05+.95*q)};
 return steps(r,c.task?tasks[c.task].solved(c,c):true,'Each column counts extremely poor people in one period.',[
  ...r.map((v,i)=>a=>{show(a,i);return ['The first period.','A little later.','Later still, around 2000 in this story.','After that.','The most recent period.'][i]}),
  ()=>{note.set(c.without?'Rose, then fell':'A steady fall',c.without?'bad':'green');return c.without?'Without China, the count rose for a while before falling.':'The total falls throughout, driven much by one country.'},
 ],800);
}
function crowd(g,c){
 const r=head(c);
 g.slab(0,0,10.4,6,C.mist,.08);
 const dots=Array.from({length:40},(_,i)=>{const o=g.disc(-4.4+(i%10)*.98,.1,-2.1+Math.floor(i/10)*1.4,.33,.5,C.steel);o.visible=i<20;return o});
 // Red discs are the poor.
 for(let i=0;i<4;i++)dots[i].m.color.set(C.red);
 const count=g.label('Poor 4 of 20',0,0,-4.7),note=g.label('',0,0,4.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):true,'Each disc is a person. Red ones are below the line.',[
  a=>{dots.forEach((o,i)=>{o.visible=i<r.pop;if(a&&i>=20&&o.visible)g.hop(o)});return c.grows?'The population doubles.':'The population stays as it was.'},
  a=>{dots.forEach((o,i)=>o.m.color.set(i<r.count?C.red:C.steel));if(a)dots.slice(0,r.count).forEach(o=>g.hop(o));count.set('Poor '+r.count+' of '+r.pop);return 'Now count those below the line again.'},
  ()=>{note.set(r.count>4?'More poor people':r.count<4?'Fewer poor people':'Same count',r.count>4?'bad':'');return r.count>4?'The number of poor people rose.':r.count<4?'The number of poor people fell.':'The number of poor people did not move.'},
 ],950);
}
export const miss={
 test:(s,c)=>c.without?'This view leaves a country out, so it is not the world total that was asked for.':'The world total includes China, so it cannot show whether other places fell too.',
 share:(s,c)=>{const r=head(c);return !c.grows?'The population did not grow, so this is not the case the question describes.':'This gives '+r.count+' poor of '+r.pop+'. Check both the share and the count asked for.'},
};
