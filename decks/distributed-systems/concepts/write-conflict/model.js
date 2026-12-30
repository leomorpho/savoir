// The conflicting writes model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,toggle,place} from '../../../../cards/steps.js';
export const NAMES=['A','B'];
// merge: latest | both | item. same: both change the milk. skew: whose clock is 10 minutes ahead (-1: nobody). first: who edits first
export function combine({merge,same,skew,first}){
 const stamp=[0,1].map(i=>(i===first?0:5)+(skew===i?10:0)),winner=stamp[0]>stamp[1]?0:1;
 return {stamp,winner,lost:merge==='latest'?[1-winner]:[],asks:merge==='both'?'cart':merge==='item'&&same?'milk':''};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',first:pick(r,[0,1]),skew:-1,same:false,merge:pick(r,['latest','both']),show:['merge']}),
  q:s=>'The clocks agree. Region '+NAMES[s.first]+' edits its item first. Region '+NAMES[1-s.first]+' edits a different item. Choose a Merge rule so that:',
  goals:[
   {t:'no change is silently thrown away, whatever the clocks say',ok:c=>[-1,0,1].every(skew=>[false,true].every(same=>!combine({...c,skew,same}).lost.length))},
   {t:'two different items both arrive without a question',ok:c=>{const r=combine({...c,same:false});return !r.lost.length&&!r.asks}}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({merge:'item'}),
  why:()=>'<kbd>Latest wins</kbd> throws a whole cart away. <kbd>Keep both</kbd> asks even when the changes do not touch. <kbd>Item by item</kbd> combines different items and asks only when both regions change the same one.',
  real:'Carts, shared documents and databases that accept writes in several regions all face this. Decide which changes can be combined safely before you pick a rule.'},
 lose:{
  make:r=>({task:'lose',first:pick(r,[0,1]),skew:-1,same:false,merge:pick(r,['both','item']),show:['merge','skew']}),
  q:s=>'The regions edit different items. Region '+NAMES[s.first]+' goes first. Make the later edit disappear without an error.',
  solved:(s,c)=>combine(c).lost.includes(1-s.first),
  answer:s=>({merge:'latest',skew:s.first}),
  why:s=>'With <kbd>Merge rule</kbd> set to <kbd>Latest wins</kbd> and <kbd>Fast clock</kbd> set to <kbd>Region '+NAMES[s.first]+'</kbd>, the first edit gets the later stamp. The other edit is thrown away.',
  real:'Several databases offer latest-wins by time stamp. A machine with a fast clock then wins arguments it should lose, and no error is raised.'},
};
export const figures={
 latest:{merge:'latest',same:false,skew:-1,first:0,show:['skew']},
 same:{merge:'item',same:true,skew:-1,first:0,show:['merge']},
};
export const button='Edit, then reconnect';
export const settings=s=>shown([
 choices('merge','Merge rule',{latest:'Latest wins',both:'Keep both',item:'Item by item'}),
 toggle('same','Edits','Two items','Same item'),
 ['skew','Fast clock',[[-1,'None'],[0,'Region A'],[1,'Region B']]]
],s);
const time=m=>'12:'+String(m).padStart(2,'0');
export function timeline(g,c){
 if(c.task)c={...c,same:false,skew:c.task==='fix'?-1:c.skew};
 const r=combine(c),x=i=>i?2.75:-2.75,top=-2.6,low=2.9,w=r.winner,l=1-w;
 const region=i=>'<b class="'+'ab'[i]+'">'+NAMES[i]+'</b>',events=[];
 for(const i of [0,1])g.slab(x(i),top,4.3,2.1,i?C.lilac:C.pale);
 const names=[0,1].map(i=>g.label(NAMES[i],x(i),0,-.75,i?'id b':'id a'));
 g.slab(0,low,7.4,2.1,C.mist);g.label('Merged cart',0,0,4.8);
 // every thing in a cart is one object, so it can be carried down or thrown out
 const milk=(px,z)=>{const o=g.group(px,.22,z),m=o.m=g.mat(C.white);g.box(o,.4,.66,.4,.07,m,0,.33,0);g.box(o,.2,.13,.2,.03,g.mat(C.blue),0,.72,0);o.scale.setScalar(1.3);return o};
 const bread=(px,z)=>{const o=g.group(px,.22,z),m=o.m=g.mat(C.gold);g.box(o,.95,.42,.55,.18,m,0,.21,0);o.scale.setScalar(1.3);return o};
 const eggs=(px,z)=>{const o=g.group(px,.22,z),m=o.m=g.mat(C.white);for(const d of [-.36,0,.36]){const e=g.ball(d,.2,0,C.white,.2);e.children[0].material=m;o.add(e)}o.scale.setScalar(1.3);return o};
 const carts=[0,1].map(i=>[milk(x(i)-1.3,top)]);
 const carry=(list,dx,animate)=>list.forEach(o=>place(g,o,o.position.x+dx,.22,low,animate));
 for(const i of [c.first,1-c.first])events.push(a=>{
  const cart=carts[i],n=i?2:1;
  if(c.same)for(let k=1;k<=n;k++)cart.push(milk(x(i)-1.3+k*.62,top));
  else cart.push((i?eggs:bread)(x(i)+.9,top));
  if(a)g.hop(cart.at(-1));
  names[i].set(NAMES[i]+' · '+time(r.stamp[i]));
  return 'Region '+region(i)+(c.same?' changes the milk to '+(n+1):' adds '+(i?'eggs':'bread'))+'. Its '+(c.skew===i?'fast clock':'clock')+' stamps '+time(r.stamp[i])+'.';
 });
 events.push(()=>{g.link([-.55,top],[.55,top],C.steel,.24);return 'The regions reconnect and compare their carts.'});
 if(c.merge==='latest'){
  events.push(a=>{carry(carts[w],-x(w),a);return 'The newest stamp is '+time(r.stamp[w])+', so the cart from '+region(w)+' wins.'});
  events.push(a=>{
   for(const o of carts[l]){o.m.color.set(C.red);if(a)g.shake(o)}
   if(l!==c.first)return 'The later edit, from '+region(l)+', is dropped without an error. The fast clock gave the first edit the higher stamp.';
   return 'The first edit, from '+region(l)+', is dropped without an error.';
  });
 }else if(c.merge==='both'){
  events.push(a=>{for(const i of [0,1])carry(carts[i],(i?1.85:-1.85)-x(i),a);return 'Both carts are kept, side by side.'});
  events.push(()=>'Nothing is lost, but someone must choose between two carts.');
 }else if(c.same){
  events.push(a=>{for(const i of [0,1])carry(carts[i],(i?1.85:-1.85)-x(i),a);return 'Both regions changed the same item.'});
  events.push(()=>'Both edits are kept. Someone must pick 2 or 3 bottles of milk.');
 }else{
  events.push(a=>{carry(carts[0],-x(0)-.6,a);return 'The milk is the same in both carts. The bread is new.'});
  events.push(a=>{carry(carts[1].slice(1),1.2-x(1),a);return 'The eggs are added too. Both changes survive, and nobody is asked.'});
 }
 const edits=c.same?'Both regions change the amount of milk.':'A adds bread and B adds eggs.';
 const first=edits+' '+(c.show.includes('skew')?(c.show.includes('merge')?'They edit while cut off.':'Latest wins keeps one whole cart.'):'The clocks agree.');
 const ok=c.task==='fix'?tasks.fix.solved(c,c):!r.lost.length&&c.task!=='lose';
 return steps(r,ok,first,events,1000);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 lose:(s,c)=>{
  if(c.merge==='both')return 'Both carts were kept and someone is asked to choose. Nothing disappeared, and it was not silent.';
  if(c.merge==='item')return 'The two different items were combined, so the later edit stayed whatever the clocks said.';
  return c.skew<0?'With the clocks in agreement, the later edit got the later time and won. The earlier edit was lost instead.'
   :'The fast clock is in the region that edited later, so its time is later still. The earlier edit was lost instead.';
 },
};
