// The split brain model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
export const NAMES=['A','B','C','D','E'];
// n nodes in a row. cut: cable after node number cut (0: no cut; omitted: middle). lead: who led before.
export function split({n,cut=Math.floor(n/2),rule,lead}){
 const all=[...Array(n).keys()],at=cut<n?cut:0,groups=at?[all.slice(0,at),all.slice(at)]:[all];
 const sides=groups.map(nodes=>{
  const old=nodes.includes(lead),may=rule==='silence'||nodes.length*2>n;
  return {nodes,old,saves:may,leader:old?lead:may?nodes[0]:-1};
 });
 return {sides,saved:sides.filter(s=>s.saves).length,split:!!at};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',n:5,cut:0,rule:'silence',lead:pick(r,[0,1,3,4]),show:['rule','cut']}),
  q:s=>'There are five nodes and '+NAMES[s.lead]+' leads. Choose an election rule and a cable to cut so that:',
  goals:[
   {t:'the network is cut somewhere',ok:c=>split(c).split},
   {t:'the old leader can no longer save',ok:c=>split(c).sides.some(s=>s.old&&!s.saves)},
   {t:'changes are still saved, on one side only',ok:c=>split(c).saved===1}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({rule:'majority',cut:[1,2,0,3,4][s.lead]}),
  why:s=>'With the majority rule, only a side with 3 of the 5 may decide. Cut '+NAMES[s.lead]+' off with at most one other node: the rest elect a new leader, while '+NAMES[s.lead]+' still thinks it leads and cannot save.',
  real:'A cut-off leader often does not know it was replaced. Its writes hang, and reads it answers from its own copy can be out of date.'},
 stuck:{
  make:r=>({task:'stuck',n:pick(r,[4,5]),cut:pick(r,[0,1,3]),rule:'majority',lead:pick(r,[0,1,2,3]),show:['n','cut']}),
  q:s=>NAMES[s.lead]+' is the old leader. Election is set to Majority. Pick the group size and a cut that block saves on both sides.',
  solved:(s,c)=>split(c).saved===0,
  answer:()=>({n:4,cut:2}),
  why:()=>'With 4 nodes, a cut down the middle leaves 2 and 2, and 2 of 4 is not more than half. With 5 nodes one side always has 3. That is why groups usually have an odd size.',
  real:'Clusters that decide by majority are usually run with three or five members. A fourth member adds cost, but the group still survives only one failure.'},
};
export const figures={
 two:{n:5,cut:2,rule:'silence',lead:0,show:['rule']},
 halves:{n:4,rule:'majority',lead:0,show:['n']},
};
export const button='Start the nodes';
import {steps,choices,shown,numbers} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';
export const settings=s=>shown([
 choices('rule','Election',{majority:'Majority',silence:'Silence'}),
 numbers('n','Nodes',[4,5]),
 ['cut','Cut after',Array.from({length:s.show.includes('n')?4:s.n},(_,i)=>[i,i?NAMES[i-1]:'No cut'])]
],s);
export function timeline(g,c){
 const r=split(c),cut=r.sides[0].nodes.length,x=i=>(i-(c.n-1)/2)*2.14,links=[];
 const racks=Array.from({length:c.n},(_,i)=>{
  if(i)links[i]=g.link([x(i-1),-.7],[x(i),-.7],C.steel,.24);
  g.label(NAMES[i],x(i),0,.7,'id');
  return g.rack(x(i),-.7,i===c.lead?C.blue:C.mute,{w:1.25});
 });
 flag(g,x(c.lead)-.32,-2.75,C.blue);
 const task=tasks[c.task];
 const first=c.show.includes('cut')?'The flag marks '+NAMES[c.lead]+', the old leader. '+(c.task==='stuck'?'Saving takes a majority.':'Watch which side can still save.')
  :c.show.includes('n')?'The cut is in the middle. Which side, if any, has a majority?'
   :'The link between '+NAMES[cut-1]+' and '+NAMES[cut]+' breaks. The flag marks the old leader.';
 return steps(r,task?task.solved(c,c):r.saved===1,first,[
  ()=>{
   if(r.split){g.remove(links[cut]);g.label('×',x(cut)-1.07,0,-.7,'bad id')}
   return r.split?'The network splits into '+cut+' and '+(c.n-cut)+' nodes.':'All nodes can still communicate.';
  },
  a=>{
   for(const side of r.sides){
    if(!side.old&&side.saves)flag(g,x(side.leader)-.32,-2.75,C.purple);
    if(a&&side.saves)g.hop(racks[side.leader]);
   }
   return c.rule==='majority'?'Saving requires '+(Math.floor(c.n/2)+1)+' of the '+c.n+' nodes.':'A group that cannot hear the leader elects its own.';
  },
  ()=>{
   for(const side of r.sides){
    const mid=(x(side.nodes[0])+x(side.nodes.at(-1)))/2;
    g.slab(mid,2.3,side.nodes.length*2-.2,.9,side.saves?r.saved===2?C.red:C.green:C.mute);
    g.label(side.saves?'Saved':'Blocked',mid,0,3.8);
   }
   if(r.saved===0)return 'Neither side has a majority. Both stop.';
   if(r.saved===2)return 'Two leaders accept writes. They can save different changes.';
   if(!r.split)return 'The network is still joined. '+NAMES[c.lead]+' can save.';
   return r.sides.some(side=>side.old&&side.saves)?'Only the old leader’s side can save. It has a majority.':'The side with a majority elects a leader and saves. The old leader is blocked.';
  }
 ],1100);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 fix:(s,c)=>{
  const r=split(c);
  if(!r.split)return 'No cable was cut, so the old leader still reaches everyone and goes on saving. It has to be cut off from most of the group.';
  return c.rule==='silence'?'Under this election rule even a tiny group may decide, so the old leader goes on saving while the other side saves too.':'';
 },
 stuck:(s,c)=>{
  const r=split(c);
  if(!r.split)return 'No cable was cut, so all '+c.n+' nodes still reach each other and can save together.';
  const big=Math.max(...r.sides.map(x=>x.nodes.length));
  return 'This cut leaves '+r.sides.map(x=>x.nodes.length).join(' and ')+' nodes. '+big+' of '+c.n+' is more than half, so that side can still save.';
 },
};
