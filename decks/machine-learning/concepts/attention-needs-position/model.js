import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
const sets={dog:[['dog','bites','man'],['man','bites','dog']],cat:[['cat','sees','bird'],['bird','sees','cat']]};
export function run({set,pick}){
 const tags=pick==='tags'||pick==='on',sharp=pick==='sharp';
 let a=[.5,.3,.2],b=a;
 if(sharp){a=b=[.66,.24,.1]}
 if(tags){a=[.3,.55,.15];b=[.25,.2,.55]}
 return {tags,mixes:[a,b],same:a.every((v,i)=>v===b[i])};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['pick'],set:r()<.5?'dog':'cat',pick:'copies'}),
  q:s=>'Make the two sentences give '+sets[s.set][0][0]+' a different mix.',
  solved:(s,c)=>!run(c).same,
  answer:s=>({pick:'tags'}),
  why:s=>'A position tag makes each word differ by where it sits, so the links can change.',
  real:'Transformers add position encodings or use position-dependent attention.'},
 break:{
  make:r=>({task:'break',show:['pick'],set:r()<.5?'dog':'cat',pick:'on'}),
  q:s=>'Make both orders give the same result.',
  solved:(s,c)=>run(c).same,
  answer:s=>({pick:'off'}),
  why:s=>'Without tags, attention sees the same set of words in both sentences.',
  real:'Without order information, attention treats a sentence like a bag of words.'}
};
export const figures={demo:{show:['pick'],set:'dog',pick:'off'}};
export const button='Read both sentences';
export const settings=s=>shown([choices('pick','Position tags',s.task==='fix'?{copies:'Read it twice',tags:'Add tags',sharp:'Sharper weights'}:{off:'Off',on:'On'})],s);
export function timeline(g,c){
 const t=run(c),words=sets[c.set],col={[words[0][0]]:C.purple,[words[0][1]]:C.cyan,[words[0][2]]:C.pink};
 const x=i=>-3+i*3,rowZ=[-3.2,2.6];
 const arcs=[],bars=[];
 const toks=words.map((s,r)=>s.map((w,i)=>{const o=g.slab(x(i),rowZ[r],1.7,.8,col[w],.3);g.label(w,x(i),.3,rowZ[r]+1,'');return o}));
 const arc=(r,from,to,wt)=>{const z=rowZ[r],self=from===to;
  const ax=x(from),bx=x(to)+(self?.9:0),h=self?.9:1.1+Math.abs(to-from)*.35,m=g.mat(col[words[r][to]]);
  let prev=[ax,.3,z];
  for(let n=1;n<=14;n++){const u=n/14,p=[ax+(bx-ax)*u,.3+Math.sin(Math.PI*u)*h,z];
   const dx=p[0]-prev[0],dy=p[1]-prev[1],o=g.box(g.group(),Math.hypot(dx,dy)+.05,.05+wt*.28,.05+wt*.28,.02,m,0,0,0);
   o.position.set((p[0]+prev[0])/2,(p[1]+prev[1])/2,z);o.rotation.z=Math.atan2(dy,dx);prev=p}
 };
 const bar=(r,mix,a)=>{let left=-2.4;mix.forEach((w,k)=>{const name=words[0][k],len=w*4.8,o=g.slab(left+len/2,rowZ[r]+2,len-.06,.55,col[name],.34);left+=len;bars.push(o)})};
 const look=r=>words[r].indexOf(words[0][0]);
 const links=r=>words[r].forEach((w,j)=>arc(r,look(r),j,t.mixes[r][words[0].indexOf(w)]));
 g.label(words[0][0]+' takes:',-3.7,0,rowZ[0]+2);
 g.label(words[0][0]+' takes:',-3.7,0,rowZ[1]+2);
 return steps(t,c.task?tasks[c.task].solved(c,c):!t.same,'No mask here. Where does '+words[0][0]+' look in each order?',[
  a=>{if(t.tags)words.forEach((s,r)=>s.forEach((w,i)=>g.label(String(i+1),x(i),1,rowZ[r],'pill')));
   return t.tags?'Every word carries its place number.':'Words carry only their own meaning, not their place.'},
  a=>{links(0);links(1);return 'Thicker lines mean '+words[0][0]+' takes more from that word.'},
  a=>{bar(0,t.mixes[0],a);bar(1,t.mixes[1],a);
   return t.same?'Both bars match exactly. This attention mix has no order signal.':'The two bars differ. The order now changes what the word becomes.'}
 ],1100);
}
export const miss={
 fix:(s,c)=>'This changes nothing about where words sit. Both sentences still give the same mix.',
 break:(s,c)=>'With tags on, each word carries its place, so the two sentences give different mixes.'
};
