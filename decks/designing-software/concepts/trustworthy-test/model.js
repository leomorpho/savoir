// Two changes wait at a test gate. Change 1 is good, but a known flaky test goes red on it. Change 2 has a real race that fails a test only sometimes.
// red: on a failure 'rerun' until green, or 'read' it. flaky: the flaky test keeps blocking ('keep') or is quarantined ('aside').
// covers: the race is caught by some 'other' test, or only by the flaky test itself ('same').
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {tile,brick} from '../../../../cards/parts.js';
export function gate({red,flaky,covers}){
 const read=red==='read',first=flaky==='keep',second=covers==='other'||flaky==='keep';
 return {first,second,held:first&&read,shipped:!(second&&read)};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const COVER={
 other:'Change 1 is good, but a known flaky test fails on it. Change 2 has a real race that another test catches only sometimes.',
 same:'Change 1 is good, but a known flaky test fails on it. That same test is the only one that can catch the real race in change 2.'};
export const tasks={
 fix:{
  make(r){const covers=pick(r,['other','same']),[red,flaky]=pick(r,[['rerun','keep'],['rerun','aside'],covers==='other'?['read','keep']:['read','aside']]);
   return {task:'fix',covers,red,flaky,show:['red','flaky']}},
  q:s=>COVER[s.covers]+' Set up the gate so that:',
  goals:[
   {t:'the race never reaches users',ok:c=>!gate(c).shipped},
   {t:'change 1 waits only if that is the price of catching the race',ok:c=>c.covers==='same'||!gate(c).held}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({red:'read',flaky:s.covers==='other'?'aside':'keep'}),
  why:s=>s.covers==='other'?'<kbd>Read it</kbd> catches the race. <kbd>Quarantined</kbd> takes the known false alarm out of the way, and another test still guards change 2.'
   :'This flaky test is the only guard against the race, so it stays at <kbd>Blocks</kbd>, and each failure is read. Change 1 waits until then.',
  real:'Quarantine is a temporary loss of coverage. Give it an owner and a repair date, and keep watching its results.'},
 break:{
  make(r){const want=r()<.5?'ship':'hold';return {task:'break',want,covers:'other',red:want==='ship'?'read':'rerun',flaky:pick(r,['keep','aside']),show:['red','flaky']}},
  q:s=>'Change 1 is good and a known flaky test fails on it. Change 2 has a real race that another test catches only sometimes. '+(s.want==='ship'?'Get the race to users.':'Make the good change 1 wait at the gate.'),
  solved:(s,c)=>s.want==='ship'?gate(c).shipped:gate(c).held,
  answer:s=>s.want==='ship'?{red:'rerun'}:{red:'read',flaky:'keep'},
  why:s=>s.want==='ship'?'With <kbd>Rerun</kbd>, the first green run is accepted. A race fails only sometimes, so a second try often passes.'
   :'With the flaky test at <kbd>Blocks</kbd> and <kbd>Read it</kbd>, a good change stops until somebody has looked at a false alarm.',
  real:'A gate that often cries wolf teaches people to rerun, and then real defects slip through with the noise.'},
};
export const figures={gate:{red:'rerun',flaky:'keep',covers:'other',show:['red']}};
export const button='Run the tests';
export const settings=s=>shown([
 choices('red','On a red test',{rerun:'Rerun',read:'Read it'}),
 choices('flaky','Flaky test',{keep:'Blocks',aside:'Quarantined'})
],s);
export function timeline(g,c){
 const r=gate(c),X=[-1.7,1.7],WAIT=3.5,USERS=-3.6;
 g.label('Users',0,0,-1.6);
 g.label('Test gate',-3.7,0,1.6);
 g.label('Changes',0,0,6.4);
 g.slab(0,USERS,8.4,3,C.mist,.14);
 const users=[-3,0,3].map(x=>g.person(x,-4.2,C.blue));
 // the barrier and its lamp
 for(const x of [-3.9,3.9])brick(g,x,.6,.4,.35,1.2,.35,C.dark);
 const arm=brick(g,0,1,.4,7.6,.24,.24,C.steel);
 const lamp=g.ball(-3.9,1.7,.4,C.white,.5);
 const boxes=[1,2].map(n=>{const o=tile(g,X[n-1],.5,WAIT,n,C.wood);o.scale.set(1.7,2.4,1.7);return o});
 const bug=g.ball(X[1],1.35,WAIT,C.red,.34),name=g.label('Race',X[1]+1.6,0,WAIT);
 const pass=(i,a)=>{
  place(g,boxes[i],X[i]*.9,.5,-2.6,a);
  if(i===1){place(g,bug,X[i]*.9,1.35,-2.6,a);name.at(X[i]*.9,0,-1.3)}
 };
 const test=(fails,a)=>{lamp.m.color.set(fails?C.red:C.green);if(a)g.hop(lamp)};
 const task=tasks[c.task],ok=task?task.solved(c,c):!r.shipped;
 const read=c.red==='read';
 const first='Change 1 is good. Change 2 hides a race that shows only now and then.';
 return steps(r,ok,first,[
  a=>{
   test(r.first,a);
   if(!r.first){pass(0,a);return 'The flaky test is set aside, so change 1 gets green and passes.'}
   if(read){boxes[0].m.color.set(C.gold);return 'Change 1 goes red. It waits while somebody reads the failure: a false alarm.'}
   return 'Change 1 goes red. Everybody knows that test, so it is run again.';
  },
  a=>{
   if(r.first&&!read){test(false,a);pass(0,a);return 'The second run is green, and change 1 passes. Rerunning seems to work.'}
   if(a)g.hop(boxes[0]);
   return r.first?'The alarm was false, but change 1 is still held at the gate.':'Now change 2 is tested.';
  },
  a=>{
   test(r.second,a);
   if(!r.second){pass(1,a);return 'Change 2 gets green: the only test that could catch its race is set aside.'}
   if(read)return 'Change 2 goes red. Somebody reads the failure and finds a real race.';
   return 'Change 2 goes red too. It is run again, just like before.';
  },
  a=>{
   if(r.shipped){
    if(r.second){test(false,a);pass(1,a)}
    users.forEach(p=>{p.m.color.set(C.red);if(a)g.shake(p)});
    return (r.second?'The rerun happens to pass. ':'')+'The race is now running for users, and it breaks.';
   }
   boxes[1].m.color.set(C.gold);bug.m.color.set(C.gold);
   return 'Change 2 is stopped before users see it. '+(r.held?'Change 1 had to wait for that.':'Change 1 went through.');
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  const r=gate(c);
  if(r.shipped)return r.second?'The race showed itself as a red test, but the gate ran it again until green and let it through to users.'
   :'The quarantined test was the only guard against the race. With it set aside, change 2 passed and broke for users.';
  return r.held&&c.covers==='other'?'The race was stopped, but good change 1 also waited on a known false alarm that could have been quarantined.':'';
 },
 break:(s,c)=>s.want==='ship'?'Somebody read the red result on change 2 and found the race, so it never reached users.'
  :c.flaky==='aside'?'The flaky test was quarantined, so change 1 got a green result and passed without waiting.'
  :'The gate simply ran the test again. Change 1 passed on the second run, so nobody made it wait.',
};
