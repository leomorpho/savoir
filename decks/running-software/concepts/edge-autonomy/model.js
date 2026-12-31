// A door lock has lost its link to the office. It only has the access list it saved before.
// rule: how long the saved list counts: 'ever', 'hour' or 'never'. who: 'left' (access cancelled at the office after the link broke) or 'staff'. after: minutes offline.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross,clock,padlock} from '../../../../cards/parts.js';
export function door(c){
 const {rule,who,after}={...c,...c.preset};
 const open=rule==='ever'||rule==='hour'&&after<=60;
 return {open,harm:who==='left'&&open,blocked:who==='staff'&&!open};
}
// who comes to the door in a setup, in order
export const visits=c=>c.task==='fix'?c.room==='stock'?[['staff',30],['left',120]]:[['left',30]]:[[c.who,c.after]];
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const room=pick(r,['stock','drugs']),preset={room};
   return {task:'fix',room,preset,rule:'ever',show:['rule']}},
  q:s=>s.room==='stock'?'The link breaks. A nurse must still get into the stock room after 30 minutes. A fired worker tries after 2 hours. Choose the offline rule.'
   :'The link breaks. A fired worker tries the drug cabinet 30 minutes later. Waiting for the link is acceptable for everyone. Choose the offline rule.',
  solved:(s,c)=>visits({task:'fix',room:s.room}).every(([who,after])=>{const r=door({rule:c.rule,who,after});return !r.harm&&!r.blocked}),
  answer:s=>({rule:s.room==='stock'?'hour':'never'}),
  why:s=>s.room==='stock'?'A one-hour limit lets the nurse in at 30 minutes and stops the fired worker at 2 hours. <kbd>For ever</kbd> lets both in.':'The cabinet must never open for someone who was fired, even minutes ago, so no saved entry may count offline.',
  real:'Write down how old a saved permission may be before the outage, and pick the limit from the harm a wrong yes could do.'},
 break:{
  make(r){const kind=pick(r,['in','out']);const preset={kind,who:kind==='in'?'left':'staff',after:kind==='in'?120:30};
   return {task:'break',...preset,preset,rule:kind==='in'?'never':'ever',show:['rule']}},
  q:s=>s.kind==='in'?'The link is gone. Choose a rule that opens the door for a fired worker 2 hours later.':'The link is gone. Choose a rule that keeps out a nurse with every right, 30 minutes later.',
  solved:(s,c)=>{const r=door({...c,...s.preset});return s.kind==='in'?r.harm:r.blocked},
  answer:s=>({rule:s.kind==='in'?'ever':'never'}),
  why:s=>s.kind==='in'?'With no time limit, the saved list counts <kbd>For ever</kbd>. The door never learns that the office cancelled the card.':'With <kbd>Never</kbd>, no saved entry counts, so even rightful staff wait for the link.',
  real:'Every offline rule trades safety against being usable while the link is down.'},
};
export const figures={cached:{rule:'ever',who:'left',after:120,show:['rule']}};
export const button='Cut the link';
export const settings=s=>shown([choices('rule','Saved list counts',{ever:'For ever',hour:'For 1 hour',never:'Never'})],s);
export function timeline(g,c){
 const k={...c,...c.preset},list=visits(k);
 const runs=list.map(([who,after])=>({who,after,...door({rule:c.rule,who,after})}));
 const r={open:runs.some(v=>v.open),harm:runs.some(v=>v.harm),blocked:runs.some(v=>v.blocked)};
 // the office far back, the door in the middle
 const OX=-2.6,OZ=-4.2,DZ=.2;
 g.slab(OX,OZ,2.6,2,C.pale,.3);
 page(g,OX,1.1,OZ,C.white,{w:1.2,h:1.4});
 g.label('Office list',OX,0,-7);
 const wire=g.link([OX,OZ+1],[0,DZ-1],C.sky,.2);
 for(const s of [-1.1,1.1])g.box(g.group(s,0,DZ),.35,2.4,.35,.06,g.mat(C.dark),0,1.2,0);
 const panel=g.group(-.92,0,DZ),wood=g.mat(C.wood);g.box(panel,1.85,2.1,.22,.05,wood,.92,1.05,0);   // hinged on the left post
 const swing=(to,a)=>{const from=panel.rotation.y;if(a)g.tween(420,q=>{panel.rotation.y=from+(to-from)*q});else panel.rotation.y=to};
 let lock=padlock(g,0,.9,DZ+.35,C.gold);
 g.label('Door',2.4,0,DZ);
 const watch=clock(g,-3.6,.4,{r:.7});
 const time=g.label('Link up',-3.4,0,2);
 const names={left:'Fired worker',staff:'Nurse'},at={left:[2.8,C.purple],staff:[-2.2,C.cyan]};
 const people=runs.map(v=>({v,p:g.person(at[v.who][0],4.4,at[v.who][1]),t:g.label(names[v.who],at[v.who][0],0,6)}));
 const late=m=>m>60?'2 hours':m+' minutes';
 const task=tasks[c.task];
 const ok=task?task.solved(c,c):!r.harm&&!r.blocked;
 return steps(r,ok,'The office and the door share a link. Watch what the door still knows after it breaks.',[
  a=>{g.remove(wire);const x=cross(g,OX/2-.2,.5,-2,1.2);if(a)g.hop(x);
   cross(g,OX-1.45,1.4,OZ,.9);
   return list.some(v=>v[0]==='left')?'The link breaks. The office cancels a fired worker’s card, but the door never hears it.':'The link breaks. The door only has the list it saved before.'},
  ...people.map(({v,p,t},i)=>a=>{
   time.set('Offline '+late(v.after));if(a)watch.turn(900,v.after>60?2:1);
   // shut the door again for the next visitor
   panel.rotation.y=0;if(!lock.parent)lock=padlock(g,0,.9,DZ+.35,C.gold);else lock.m.color.set(C.gold);
   people.slice(0,i).forEach(o=>{if(!o.v.open){o.p.position.set(at[o.v.who][0],0,4.4);o.t.at(at[o.v.who][0],0,6)}});
   const say=(names[v.who]==='Nurse'?'After ':'After ')+late(v.after)+', ';
   if(v.open){g.remove(lock);
    swing(1.75,a);
    place(g,p,v.who==='left'?.5:-.5,0,-1.9,a);t.at(v.who==='left'?2.8:-2.8,0,-1.9);
    return say+(v.who==='left'?'the fired worker gets in: the saved list still says yes.':'the nurse gets in with the saved list.')}
   place(g,p,v.who==='left'?.6:-.6,0,2.3,a);t.at(v.who==='left'?2.4:-2.4,0,3.4);
   lock.m.color.set(C.red);if(a)g.shake(lock);
   return say+(v.who==='left'?'the fired worker is turned away.':'the nurse, who has every right, is turned away.')}),
  a=>r.harm?'A fired worker walked in, because the door kept trusting its old list.'
   :r.blocked?'The door is safe but locked out staff who have every right.':runs.length>1?'The nurse got in and the fired worker stayed out.':runs[0].who==='left'?(c.rule==='never'?'The fired worker stayed out. But <kbd>Never</kbd> also shuts out everybody else while offline.':'The door stayed shut for the fired worker.'):'The nurse got in, as she should.',
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  if(s.room==='stock')return door({rule:c.rule,who:'left',after:120}).harm?'A saved list with no time limit still says yes after 2 hours, so the fired worker walks in.':c.rule==='never'?'The fired worker is kept out, but the nurse is kept out too, after only 30 minutes.':'';
  return door({rule:c.rule,who:'left',after:30}).harm?'After 30 minutes this saved list still says yes, so the fired worker opens the drug cabinet.':'';
 },
 break:(s,c)=>{const r=door({...c,...s.preset});
  return s.kind==='in'?(r.harm?'':'This rule stops trusting the saved list before 2 hours, so the fired worker stays out.'):(r.blocked?'':'The saved list still counts after 30 minutes, so the nurse gets in as usual.')},
};
