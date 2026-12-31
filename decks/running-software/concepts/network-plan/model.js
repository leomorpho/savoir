// Address space is capacity: a task needs a free seat on a machine and a free address.
// Starting new tasks: add: 'none' | 'machine' | 'range' on top of 2 machines and `small` addresses; want: how many tasks.
// Updating (roll): 4 old tasks run. stop: old ones stop 'first' one by one, or 'after' all new ones run.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
export const SEATS=4,BIG=10,OLD=4;
export function sim({roll,add,want,small,stop,range,machines}){
 if(roll){
  const addrs=range==='large'?BIG:small,seats=machines*SEATS;
  const up=stop==='first'?OLD:Math.min(OLD,seats-OLD,addrs-OLD);
  return {addrs,seats,up,done:up===OLD,serving:stop==='first'?OLD-1:OLD,machines};
 }
 const m=add==='machine'?3:2,addrs=add==='range'?BIG:small,seats=m*SEATS,up=Math.min(want,seats,addrs);
 return {addrs,seats,up,done:up===want,waiting:want-up,empty:seats-up,machines:m};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>{
 const k={...c,...s.preset};
 if(k.roll)Object.assign(k,{stop:c.fix==='first'?'first':'after',range:c.fix==='range'?'large':'small',machines:c.fix==='machine'?3:2});
 return k;
};
export const tasks={
 fix:{
  make(r){const dip=r()<.5,preset={roll:true,small:6,dip};
   return {...preset,preset,task:'fix',fix:'machine',show:['fix']}},
  q:s=>'An update replaces 4 tasks, on a subnet with 6 addresses. '+(s.dip?'The subnet cannot grow, and 3 tasks can serve for a while.':'All 4 must keep serving.')+' Choose the Change that finishes the update.',
  solved:(s,c)=>{const r=sim(at(s,c));return r.done&&r.serving>=(s.preset.dip?3:4)&&!(s.preset.dip&&c.fix==='range')},
  answer:s=>({fix:s.preset.dip?'first':'range'}),
  why:s=>s.preset.dip?'Stopping an old task first gives its address back, so 6 are enough.'
   :'With all 4 still serving, 8 tasks exist at the peak. Only a larger subnet gives 8 addresses.',
  real:'Plan addresses for the busiest moment, such as an update, and not only for today.'},
 break:{
  make(r){const small=pick(r,[4,5]),preset={small,want:6};
   return {...preset,preset,task:'break',add:'none',show:['add']}},
  q:s=>'6 tasks want to start on 2 machines of 4 seats, with '+s.small+' addresses. Add something that does not let one more task start.',
  solved:(s,c)=>c.add!=='none'&&sim(at(s,c)).up===s.preset.small,
  answer:()=>({add:'machine'}),
  why:s=>'A machine brings seats, not addresses. The subnet still has only '+s.small+'.',
  real:'A scheduler can report free CPU while new tasks stay pending for lack of an address.'},
};
export const figures={full:{add:'none',want:6,small:4,show:['add']}};
export const button='Start the tasks';
export const settings=s=>shown([
 choices('add','Add',{none:'Nothing',machine:'A machine',range:'Addresses'}),
 choices('fix','Change',{first:'Stop old tasks first',range:'A larger subnet',machine:'A third machine'}),
],s);

// From back to front: the free addresses, the machines with their seats, the tasks waiting to start.
export function timeline(g,c){
 c=c.task?at(c,c):c;
 const roll=!!c.roll,r=sim(c),total=r.addrs;
 g.label('Addresses',-3.6,0,-5.6);
 const tagHome=i=>[-1.2+(i%5)*1.25,-6.2+Math.floor(i/5)*1.3];
 g.slab(1.3,-5.55,6.6,2.6,C.mist,.14);
 const tags=Array.from({length:total},(_,i)=>g.disc(tagHome(i)[0],.15,tagHome(i)[1],.45,.2,C.cyan));
 const mx=m=>(m-1)*2.95,seat=i=>[mx(Math.floor(i/4))+(i%2-.5)*1.2,i%4<2?-1.4:1.6];
 // the third machine is only there when somebody adds it
 for(let m=0;m<r.machines;m++){
  g.slab(mx(m),.35,2.7,5.3,C.pale,.14);
  for(let i=0;i<4;i++)g.disc(seat(m*4+i)[0],.12,seat(m*4+i)[1],.48,.06,C.white);
 }
 g.label('Machines',-3.5,0,3.8);
 const note=g.label('New tasks',-3.5,0,6.1);
 const task=(col,x,z)=>g.person(x,z,col);
 const taken=[];   // which tag each seated task holds
 const free=tags.map((_,i)=>i);
 const sit=(p,s,a)=>{
  const [x,z]=seat(s),i=free.shift();
  place(g,p,x,.14,z,a);place(g,tags[i],x,.18,z+.85,a);tags[i].scale.setScalar(.65);p.tag=i;p.seat=s;
 };
 // a stopped task is gone: its address flies back
 const leave=(p,a)=>{
  const i=p.tag;free.push(i);place(g,tags[i],tagHome(i)[0],.15,tagHome(i)[1],a);tags[i].scale.setScalar(1);g.remove(p);
 };
 const want=roll?OLD:c.want,home=i=>[.1+i%3*1.6,i<3?5.2:7];
 const old=roll?Array.from({length:OLD},(_,i)=>task(C.purple,0,0)):[];
 old.forEach((p,i)=>sit(p,i,false));
 const fresh=Array.from({length:want},(_,i)=>task(C.blue,...home(i)));
 const ok=c.task?tasks[c.task].solved(c,c):r.done;
 const seats=roll?SEATS*r.machines-OLD:r.seats;
 if(!roll){
  const rest=fresh.slice(r.up);
  return steps(r,ok,c.want+' new tasks want to start. Each needs a seat on a machine and an address of its own.',[
   a=>{
    if(c.add==='machine')return 'A third machine brings seats, but no addresses.';
    if(c.add==='range')return 'The subnet grows to '+BIG+' addresses.';
    return 'There are 8 seats and '+total+' addresses.';
   },
   a=>{fresh.slice(0,r.up).forEach((p,i)=>sit(p,i,a));return r.done?'Each task takes a seat and an address.':'Tasks take seats until the addresses run out.'},
   a=>{
    if(r.done)return 'Every task has both, and '+(free.length?free.length+' address'+(free.length>1?'es are':' is')+' still free.':'no address is left.');
    rest.forEach(p=>{p.m.color.set(C.gold);if(a)g.shake(p)});note.set('No address','bad');
    return rest.length+' task'+(rest.length>1?'s wait':' waits')+' beside '+r.empty+' empty seats.';
   },
   a=>{
    if(!r.done){rest.forEach(p=>p.m.color.set(C.red));return c.add==='machine'?'The new machine sits empty. Seats were never short, addresses were.':'Free CPU does not start a task. It also needs a free address.'}
    fresh.forEach(p=>p.m.color.set(C.green));note.set('All running','green');
    return 'All '+c.want+' tasks run, with addresses to spare.';
   },
  ],1400);
 }
 const first='4 new tasks must replace 4 old ones (purple).';
 const events=c.stop==='first'?[
  a=>{leave(old[0],a);note.set('3 serving');return 'An old task stops and gives its address back.'},
  a=>{sit(fresh[0],0,a);note.set('4 serving');return 'A new task takes that seat and address.'},
  a=>{old.slice(1).forEach((p,i)=>{leave(p,a);sit(fresh[i+1],i+1,a)});return 'The others follow one at a time.'},
  a=>{fresh.forEach(p=>p.m.color.set(C.green));note.set('Updated','green');
   return 'Updated with '+total+' addresses. At times only 3 served.'},
 ]:[
  a=>{fresh.slice(0,r.up).forEach((p,i)=>sit(p,OLD+i,a));note.set('4 serving');return 'The old tasks serve while new ones take addresses.'},
  a=>{
   if(!r.done){fresh.slice(r.up).forEach(p=>{p.m.color.set(C.gold);if(a)g.shake(p)});return (OLD-r.up)+' new tasks wait: no address is left.'}
   return 'All 4 new tasks run. For a moment 8 tasks hold 8 addresses.';
  },
  a=>{
   if(!r.done){note.set('Stuck','bad');return 'Old tasks only stop once all new ones run, so neither side can move.'}
   old.forEach(p=>leave(p,a));
   return 'Now the old tasks stop and give their addresses back.';
  },
  a=>{
   if(!r.done){fresh.slice(r.up).forEach(p=>p.m.color.set(C.red));return 'Stuck: the peak needed 8 addresses, not '+total+'.'}
   fresh.forEach(p=>p.m.color.set(C.green));note.set('Updated','green');
   return 'The update is done and 4 tasks served the whole time.';
  },
 ];
 return steps(r,ok,first,events,1400);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.fix==='machine')return 'A third machine brings seats that were never short. No new address appears, so the update stays stuck.';
  if(c.fix==='range')return 'A larger subnet would work, but this round says the subnet cannot grow.';
  return 'Stopping old tasks first leaves only 3 serving, and all 4 are needed.';
 },
 break:(s,c)=>c.add==='range'?'More addresses let every task start. The question asks for an addition that starts no more.':'Nothing was added. The question asks you to add something that still does not help.',
};
