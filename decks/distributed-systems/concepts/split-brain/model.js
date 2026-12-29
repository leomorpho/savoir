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
export function result(r,s,opts,span){
 if(!r)return span('dim','Tap a cable, the rule or the group size');
 if(!r.done)return span('','Listening for each other');
 const [good,text]=r.saved===2?[0,'✗ Split brain: two leaders save']:!r.saved?[0,'✗ Nobody can save']:[1,r.split?'✓ Only one side saves':'✓ One leader saves all'];
 return span(good?'good':'bad',text);
}
export function board(g,ui,s,{onChange=()=>{},open=false}={}){
 const cfg={n:s.n,cut:s.cut,rule:s.rule,lead:s.lead},fixed=k=>!open&&(s.fixed||[]).includes(k);
 const X=i=>-4.3+i*2.15,GAP=i=>X(i)-1.075,NZ=-1.2,WZ=.55,TZ=2,PALE='#aebfe8',OFF='#8c94a3';
 const racks=NAMES.map((_,i)=>g.rack(X(i),NZ,PALE,{w:1.35}));
 const names=NAMES.map((name,i)=>g.label(name,X(i),.35,.05,'num'));
 const cables=[1,2,3,4].map(i=>g.link([X(i-1),WZ],[X(i),WZ],C.dark,.16));
 const walls=[1,2,3,4].map(i=>{const w=g.group(GAP(i),0,-.3);g.box(w,.16,1.5,3,.05,g.mat(C.dark),0,.75,0);return w});
 const cuts=[1,2,3,4].map(i=>g.label('',GAP(i),0,WZ+.15,''));
 const crowns=[0,1].map(()=>g.label('',0,0,0,'none')),sides=[0,1].map(()=>g.label('',0,0,0,'none'));
 const users=[g.person(-4.6,3.3,'#8a94a6'),g.person(4.6,3.3,'#8a94a6')];users.forEach(u=>u.scale.setScalar(.65));
 const rulePill=g.label('',-1.6,0,3.85,''),sizePill=g.label('',1.9,0,3.85,'');
 let id=0,made=[];
 function paint(){
  racks.forEach((r,i)=>{const on=i<cfg.n;r.scale.y=on?1:.15;r.face.color.set(on?PALE:OFF);r.lamp(on?'ok':'off');names[i].set(NAMES[i],on?'num':'num none')});
  [1,2,3,4].forEach(i=>{const on=i<cfg.n,cut=cfg.cut===i;cables[i-1].visible=on&&!cut;walls[i-1].visible=cut;
   cuts[i-1].set(cut?'cut':'✂',on?'pill btn'+(cut?' blue':''):'none')});
  rulePill.set('Rule<i>'+(cfg.rule==='silence'?'silence: take over':'need a majority')+'</i>','pill '+(fixed('rule')?'':'btn blue'));
  sizePill.set(cfg.n+' nodes<i>'+(cfg.n===5?'A to E':'E is off')+'</i>','pill '+(fixed('n')?'':'btn'));
 }
 function clear(){
  id++;made.forEach(g.remove);made=[];ui.out(null);crowns.forEach(l=>l.set('','none'));sides.forEach(l=>l.set('','none'));
  if(cfg.lead<cfg.n){crowns[0].set('leader','pill');crowns[0].at(X(cfg.lead),2.35,NZ)}
 }
 function set(c){for(const k of ['n','cut','rule'])if(k in c)cfg[k]=c[k];paint();clear()}
 async function run(){
  clear();
  const me=id,r=split(cfg),live=()=>me===id;
  const fly=async(from,to,c,ms,arc=1)=>{const b=g.ball(...from,c,.2);made.push(b);await g.move(b,to,ms,arc);g.remove(b)};
  const top=i=>[X(i),1.9,NZ];
  ui.out({});
  // the old leader says it is alive; whatever meets the cut is lost
  await Promise.all(racks.slice(0,cfg.n).map((_,i)=>{
   if(i===cfg.lead)return;
   const c=r.split&&(i<cfg.cut)!==(cfg.lead<cfg.cut);
   return fly(top(cfg.lead),c?[GAP(cfg.cut),1.6,NZ]:top(i),C.white,c?450:650,1.2);
  }));
  if(!live())return;
  const where=side=>side.nodes.reduce((a,i)=>a+X(i),0)/side.nodes.length;
  const say=(k,line)=>{const side=r.sides[k];sides[k].set('hears '+side.nodes.length+' of '+cfg.n+'<i>'+line+'</i>','pill');sides[k].at(where(side),.9,-5)};
  r.sides.forEach((_,k)=>say(k,'&nbsp;'));
  await g.wait(800);if(!live())return;
  r.sides.forEach((side,k)=>{
   crowns[k].set(side.leader<0?'':side.old&&!side.saves?'old leader':'leader',side.leader<0?'none':'pill');
   if(side.leader>=0){crowns[k].at(X(side.leader),2.35,NZ);g.hop(racks[side.leader])}
  });
  await g.wait(700);if(!live())return;
  // two customers ask for different things
  const values=['tea','jam'],tiles=[];
  for(const [u,value] of values.entries()){
   const k=r.split?u:0,side=r.sides[k],home=users[u].position;
   if(r.split&&cfg.cut>0&&side.leader<0){say(k,value+' refused');g.shake(users[u]);await g.wait(300);continue}
   await fly([home.x,1.3,home.z],top(side.leader),C.white,450);if(!live())return;
   const mine=side.nodes.map(i=>{
    const t=g.group(X(i),.02+(r.split?0:u*.24),TZ),m=g.mat(C.white);g.box(t,.95,.2,.75,.07,m,0,.1,0);t.m=m;made.push(t);return t});
   tiles.push(...mine);
   side.nodes.forEach(i=>{if(i!==side.leader)fly(top(side.leader),[X(i),.4,TZ],C.white,400,.6)});
   await g.wait(450);if(!live())return;
   if(side.saves){mine.forEach(t=>t.m.color.set(C.green))}
   if(r.split)say(k,value+(side.saves?' saved':' waits'));
   await g.wait(400);if(!live())return;
  }
  if(r.saved===2){tiles.forEach(t=>{g.tint(t.m,C.red);g.shake(t)});await g.wait(500);if(!live())return}
  ui.out({done:true,saved:r.saved,split:r.split});
 }
 const change=thing=>{paint();clear();onChange({...cfg});if(thing)g.hop(thing)};
 [1,2,3,4].forEach(i=>g.button(GAP(i),.2,WZ+.7,2.05,2.3,'Cable '+NAMES[i-1]+' to '+NAMES[i],()=>{
  if(i>=cfg.n)return;cfg.cut=cfg.cut===i?0:i;change();
 }));
 if(!fixed('rule'))g.button(-1.6,.2,3.85,3.2,1.6,'Rule',()=>{cfg.rule=cfg.rule==='silence'?'majority':'silence';change()});
 if(!fixed('n'))g.button(1.9,.2,3.85,2.6,1.6,'Number of nodes',()=>{
  if(cfg.n===5&&cfg.lead===4)return;
  cfg.n=cfg.n===5?4:5;if(cfg.cut>=cfg.n)cfg.cut=0;change(racks[4]);
 });
 set({});
 return {set,run};
}
