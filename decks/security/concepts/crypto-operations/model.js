import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';

export function read({mode}){
 const old=mode!=='new',fresh=mode!=='old';
 return {old,fresh,all:old&&fresh};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',mode:r()<.5?'new':'old',first:r()<.5?'old':'new',show:['mode']}),
  q:s=>'The '+(s.first==='old'?'archive':'latest batch')+' arrives first. Keep both it and the next batch readable without rewriting any records.',
  solved:(s,c)=>read(c).all,
  answer:()=>({mode:'both'}),
  why:()=>'Both formats are in use. Dropping either one makes part of the data unreadable.',
  real:'Include old backups and records written during an upgrade in release tests.'},
 break:{
  make:r=>({task:'break',mode:'both',first:r()<.5?'old':'new',show:['mode']}),
  q:s=>'Reproduce a failed rollout. Make '+(s.first==='old'?'the archive pass but new records fail.':'new records pass but the archive fail.'),
  solved:(s,c)=>{const r=read(c);return s.first==='old'?r.old&&!r.fresh:r.fresh&&!r.old},
  answer:s=>({mode:s.first}),
  why:s=>s.first==='old'?'The old reader handles the archive but cannot decode the new writes.':'Removing support for older records strands the archive.',
  real:'A test with only one generation of data misses this failure.'}
};
export const figures={example:{mode:'old',first:'old',show:['mode']}};
export const button='Read both pages';
export const settings=s=>shown([choices('mode','Reader supports',{old:'Old only',both:'Both formats',new:'New only'})],s);
// A stored record: a version tag (round or square) and four jumbled pieces of content.
// The reader decodes it only if it has a socket of the tag's shape: then the tag seats and the pieces fall into order.
export function timeline(g,c){
 const r=read(c),X=[-2.3,2.3],ok=[r.old,r.fresh],col=[C.lilac,C.cyan];
 g.slab(0,.1,8.2,2.5,C.mist);
 const tag=(i,x,y,z,color,big=0)=>i?brick(g,x,y,z,1+big,.24,1+big,color):g.disc(x,y-.12,z,.56+big*.55,.24,color);
 const recs=X.map((x,i)=>{
  if(ok[i])tag(i,x,.27,.1,C.dark,.4);
  const bits=[[-.75,-.35,.6],[.05,.3,-.5],[.7,-.45,.9],[-.15,-.75,-.9]].map(([dx,dz,turn])=>{
   const o=brick(g,x+dx,.3,-4+dz,.62,.22,.34,C.steel);o.rotation.y=turn;return o});
  g.label(i?'New record':'Old record',x,0,-6.1);
  return {head:tag(i,x,.55,-2.2,col[i]),bits};
 });
 g.label('Reader sockets',0,0,1.9);
 g.label('Readable',0,0,6.6);
 const send=i=>a=>{
  const {head,bits}=recs[i],x=X[i];
  if(ok[i]){
   place(g,head,x,i?.42:.3,.1,a);
   bits.forEach((o,j)=>{o.rotation.y=0;o.m.color.set(C.green);place(g,o,x,.3,3.5+j*.55,a);o.scale.x=[2.8,2.2,2.6,1.6][j]});
   return 'The reader has a socket for this '+(i?'square':'round')+' tag, so it can put the content in order.';
  }
  place(g,head,x,.55,-1,a);cross(g,x,.5,.1,1.3);if(a)g.shake(head);
  return 'No socket fits the '+(i?'new':'old')+' tag. The content stays jumbled.';
 };
 const first=Number(c.first==='new');
 return steps(r,c.task?tasks[c.task].solved(c,c):r.all,'Each record has a version tag and jumbled content. Watch which tags find a socket.',[
  send(first),send(1-first),
  ()=>r.all?'Both versions are readable throughout the overlap.':r.old?'The archive opens, but this reader cannot read new writes.':'New data opens, but this reader has lost the archive.',
 ],1350);
}
const reason=(s,c)=>read(c).all?'Both pages passed, so the rollout did not strand either generation.':read(c).old?'The reader understands only the old format, so new records fail.':'Only fresh records pass. The reader no longer understands the archive.';
export const miss={fix:reason,break:reason};
