// The split brain model. Pure rules first (check.js tries every setting), then the board.
import {C} from '../../../../cards/stage.js';
export const NAMES=['A','B','C','D','E'];
// n nodes in a row, the cable cut after node number cut (0: not cut). lead: who led before. rule: silence | majority
export function split({n,cut,rule,lead}){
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
  make:r=>({n:5,cut:0,rule:'silence',lead:pick(r,[0,1,3,4]),fixed:['n']}),
  q:s=>'Five nodes, '+NAMES[s.lead]+' leads. Set it up so that:',
  goals:[
   {t:'the network is cut somewhere',ok:c=>split(c).split},
   {t:'the old leader can no longer save',ok:c=>split(c).sides.some(s=>s.old&&!s.saves)},
   {t:'changes are still saved, on one side only',ok:c=>split(c).saved===1}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({rule:'majority',cut:[1,2,0,3,4][s.lead]}),
  why:s=>'With the majority rule, only a side with 3 of the 5 may decide. Cut '+NAMES[s.lead]+' off with at most one other node: the rest elect a new leader, while '+NAMES[s.lead]+' still thinks it leads and cannot save.',
  real:'A cut-off leader often does not know it was replaced. Its writes hang, and reads it answers from its own copy can be out of date.'},
 stuck:{
  make:r=>({n:5,cut:pick(r,[0,1,3]),rule:'majority',lead:pick(r,[0,1,2,3]),fixed:['rule']}),
  q:()=>'The majority rule is on. Find a group size and one break where nobody can save.',
  solved:(s,c)=>split(c).saved===0,
  answer:()=>({n:4,cut:2}),
  why:()=>'With 4 nodes, a cut down the middle leaves 2 and 2, and 2 of 4 is not more than half. With 5 nodes one side always has 3. That is why groups usually have an odd size.',
  real:'Clusters that decide by majority are usually run with three or five members. A fourth member adds cost, but the group still survives only one failure.'},
};
export const figures={
 two:{n:5,cut:2,rule:'silence',lead:0},
 halves:{n:4,cut:2,rule:'majority',lead:0},
};
export const button='Start the nodes';
import {steps,choices,editable,numbers} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';
export const settings=(s,o)=>editable([
 choices('rule','Election',{majority:'Majority',silence:'Silence'}),
 numbers('n','Nodes',[4,5]),
 ['cut','Cut after',Array.from({length:s.n},(_,i)=>[i,i?NAMES[i-1]:'No cut'])]
],s.fixed,o);
export function timeline(g,c){
 const r=split(c),x=i=>(i-(c.n-1)/2)*2.14,links=[];
 const racks=Array.from({length:c.n},(_,i)=>{
  if(i)links[i]=g.link([x(i-1),-.7],[x(i),-.7],C.steel,.24);
  g.label(NAMES[i],x(i),0,.7,'id');
  return g.rack(x(i),-.7,i===c.lead?C.blue:C.mute,{w:1.25});
 });
 flag(g,x(c.lead)-.32,-2.75,C.blue);
 return steps(r,r.saved===1,'The flag marks the original leader. Who can still save after a cut?',[
  ()=>{
   if(r.split){g.remove(links[c.cut]);g.label('×',x(c.cut)-1.07,0,-.7,'bad id')}
   return r.split?'The network splits into '+c.cut+' and '+(c.n-c.cut)+' nodes.':'All nodes can still communicate.';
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
   return ['Neither side has a majority. Both stop.','Only one group can save.','Two leaders accept writes. Their histories can diverge.'][r.saved];
  }
 ],1100);
}
