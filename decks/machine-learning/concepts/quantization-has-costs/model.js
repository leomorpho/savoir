// One scale has a fixed number of levels from 0 to the largest value. Every value snaps to the nearest level.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';

export const small=[1,2.5,4,5.5,7];
export function run(c){
 const {big,levels,scale}={...c,...c.preset};
 const top=big==='huge'?63:9,max=scale==='own'?9:top,n=levels==='many'?64:8,step=max/(n-1);
 const snapped=small.map(v=>Math.round(v/step)*step),kept=new Set(snapped.map(v=>v.toFixed(3))).size;
 return {top,max,n,step,snapped,kept,merged:kept<small.length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 keep:{
  make(r){const preset={big:'huge'};return {...preset,preset,task:'keep',levels:'few',scale:'shared',start:pick(r,[0,1]),show:['levels','scale']}},
  q:()=>'One value is huge. Keep all five small values different, without using more levels.',
  solved:(s,c)=>c.levels==='few'&&!run(c).merged,
  answer:()=>({levels:'few',scale:'own'}),
  why:()=>'A scale of its own for the huge value lets the other levels stay close together, where the small values are.',
  real:'Finer scales and outlier handling cost something too: more scales to store and apply.'},
 merge:{
  make(r){const big=pick(r,['ordinary','huge']),levels=big==='huge'?'many':pick(r,['few','many']),preset={scale:'shared'};
   return {...preset,preset,task:'merge',big,levels,show:['big','levels']}},
  q:()=>'All values share one scale. Make at least two different small values become the same number.',
  solved:(s,c)=>run(c).merged,
  answer:()=>({big:'huge',levels:'few'}),
  why:()=>'The scale has to reach the huge value. Few levels spread that far leave only wide steps for the small values.',
  real:'Check the real values a model produces, not only their usual size.'},
};
export const miss={
 keep:(s,c)=>c.levels==='many'?'More levels keep them apart, but that uses more bits. The task was to keep the number of levels.'
  :'The huge value still stretches the shared scale, so the levels stand far apart and small values merge.',
 merge:(s,c)=>c.big==='ordinary'?'With no huge value the scale is short, the levels stand close, and every small value keeps its own.'
  :'Many levels still stand close enough, even over the long scale, so every small value keeps its own.',
};
export const figures={outlier:{big:'ordinary',levels:'few',scale:'shared',show:['big']}};
export const button='Snap to the levels';
export const settings=s=>shown([
 choices('big','Largest value',{ordinary:'Ordinary',huge:'Huge'}),
 choices('levels','Levels',{few:'8',many:'64'}),
 choices('scale','Scale',{shared:'Shared',own:'Own for huge'}),
],s);

// A ruler seen from above. Upright lines are the levels. Each value has its own lane, so two that snap to one line stand in one column.
export function timeline(g,c){
 c={...c,...c.preset};
 const r=run(c),L=-3.9,W=7.8,at=v=>L+W*v/r.max;
 const bar=(x,z,w,d,col,y=.04,h=.08)=>{const o=g.group(x,y,z);o.m=g.mat(col);g.box(o,w,h,d,.03,o.m,0,0,0);return o};
 const lane=i=>-4.2+i*1.3;
 small.forEach((v,i)=>bar(0,lane(i),W+.4,.04,C.grey,.02,.04));
 const own=c.scale==='own'&&r.top>9,start=v=>L+W*v/9,levels=[];
 g.label('0',L,0,-5.9);
 const end=g.label('9',L+W,0,-5.9);
 g.label('Levels',0,0,-5.9);
 const balls=small.map((v,i)=>{
  const ghost=g.disc(start(v),0,lane(i),.3,.1,C.pale);
  const b=g.ball(start(v),.42,lane(i),C.purple,.34);
  b.ghost=ghost;
  return b;
 });
 const gold=own?L+W/2:L+W;
 if(own){bar(L+W/2,5.3,1.9,1.5,C.pale);g.label('Its own scale',L+W/2,0,6.8)}
 g.ball(gold,.5,own?5.3:4.6,C.gold,.46);
 g.label('Largest value',own?-2.6:gold-1,0,own?5.3:6);
 const ok=c.task?tasks[c.task].solved(c,c):!r.merged;
 return steps(r,ok,'Five different small values on a ruler. Watch where the upright levels appear.',[
  a=>{
   end.set(String(r.max));
   balls.forEach((b,i)=>{place(g,b,at(small[i]),.42,lane(i),a);place(g,b.ghost,at(small[i]),0,lane(i),a)});
   for(let i=0;i<r.n;i++){const l=bar(at(i*r.step),-.1,r.n>8?.035:.14,9.4,r.n>8?C.grey:C.steel);levels.push(l);if(a)g.hop(l)}
   return own?'The huge value gets its own scale. The other scale only has to reach 9.'
    :r.top>9?'The scale must now reach 63. The small values are squeezed together, and the '+r.n+' levels spread out.'
    :'The shared scale runs from 0 to 9, the largest value. Its '+r.n+' levels are spread evenly.';
  },
  a=>{
   balls.forEach((b,i)=>place(g,b,at(r.snapped[i]),.42,lane(i),a));
   return 'Each value snaps to its nearest level. The pale dot shows where it started.';
  },
  a=>{
   balls.forEach((b,i)=>{const same=r.snapped.filter(v=>Math.abs(v-r.snapped[i])<1e-6).length>1;b.m.color.set(same?C.red:C.green);if(a&&same)g.shake(b)});
   return r.merged?'Red values in one column are now the same number. Only '+r.kept+' of the five remain different.'
    :'All five are still different. The levels stand close enough together.';
  },
 ],1300);
}
