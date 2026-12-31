// Copies of a service in zone A, all asking one login service. add: 'copies' in the same zone, a second 'zone', or a second 'login'.
// fail: 'one' copy, the whole of 'zone' A, or the first 'login' service.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {padlock,cross} from '../../../../cards/parts.js';
export function sim({add,fail}){
 const zones=add==='zone'?['A','A','B','B']:add==='copies'?['A','A','A','A']:['A','A'];
 const login=fail!=='login'||add==='login';
 const alive=zones.filter((z,i)=>!(fail==='zone'&&z==='A')&&!(fail==='one'&&i===0));
 return {login,alive:alive.length,served:login&&alive.length>0};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const gone={zone:'Zone A will lose power.',login:'The login service will fail.'};
export const tasks={
 fix:{
  make(r){const fail=pick(r,['zone','login']);return {task:'fix',fail,add:pick(r,['copies',fail==='zone'?'login':'zone']),show:['add']}},
  q:s=>'Both copies of a service run in zone A and use one login service. '+gone[s.fail]+' Choose what to Add so that users are still served.',
  solved:(s,c)=>sim(c).served,
  answer:s=>({add:s.fail==='zone'?'zone':'login'}),
  why:s=>s.fail==='zone'?'Only copies in <kbd>Zone B</kbd> survive a power cut in zone A. More copies in A, or a second login, leave nothing to serve with.'
   :'Every copy needs the login. Only a <kbd>Second login</kbd> removes that shared part. Copies in any number or zone still ask the failed one.',
  real:'List what all your copies share: a zone, a login, a database, a release. Each shared thing can stop them all.'},
 break:{
  make(r){const add=pick(r,['zone','login']);return {task:'break',add,fail:'one',show:['fail']}},
  q:s=>'A service runs '+(s.add==='zone'?'in two zones with one login service.':'in zone A with two login services.')+' Choose the Failure that leaves no user served.',
  solved:(s,c)=>!sim(c).served,
  answer:s=>({fail:s.add==='zone'?'login':'zone'}),
  why:s=>s.add==='zone'?'Both zones ask the same <kbd>Login</kbd>. When it fails, the healthy copies cannot let anybody in.'
   :'Two logins do not help when both copies sit in zone A. A <kbd>Zone A</kbd> power cut takes them both.',
  real:'A design covers the failures you separated it for, and no others.'},
};
export const figures={shared:{add:'copies',fail:'login',show:['add']}};
export const button='Make it fail';
export const settings=s=>shown([
 choices('add','Add',{copies:'More copies',zone:'Zone B',login:'Second login'}),
 choices('fail','Failure',{one:'One copy',zone:'Zone A',login:'Login'})
],s);
export function timeline(g,c){
 const r=sim(c);
 g.slab(-2.25,.9,3.9,5.6,C.pale);g.slab(2.25,.9,3.9,5.6,C.lilac);
 g.label('Zone A',-2.9,0,4.6);g.label('Zone B',2.9,0,4.6);g.label('Login',-2.2,0,-4.6);
 const logins=[0];if(c.add==='login')logins.push(2.2);
 const spots=[[-3.2,-.7,'A'],[-1.3,-.7,'A']];
 const extra=c.add==='zone'?[[1.3,-.7,'B'],[3.2,-.7,'B']]:c.add==='copies'?[[-3.2,2.3,'A'],[-1.3,2.3,'A']]:[];
 const lock=x=>{const l=padlock(g,x,.2,-4.6,C.gold);l.scale.setScalar(1.8);return l};
 const wire=(s,x)=>g.link([s[0],s[1]-.6],[x,-4.2],C.steel,.1);
 const make=s=>g.rack(s[0],s[1],C.sky,{w:1.4,n:1});
 const locks=[lock(0)],racks=spots.map(make);
 spots.forEach(s=>wire(s,0));
 const users=[-1,1].map(k=>g.person(k*.9,6,C.cyan));
 const ok=c.task?tasks[c.task].solved(c,c):r.served;
 const all=()=>[...spots,...(racks.length>2?extra:[])];
 return steps(r,ok,c.task==='break'?'Every copy asks a login service before it serves. Watch the users.':c.fail==='zone'?'Zone A is about to lose power. Watch the users.':'The login service is about to fail. Watch the users.',[
  a=>{
   extra.forEach(s=>{const rack=make(s);racks.push(rack);wire(s,0);if(a)g.hop(rack)});
   if(c.add==='login'){const l=lock(2.2);locks.push(l);spots.forEach(s=>wire(s,2.2));if(a)g.hop(l)}
   return c.add==='copies'?'Two more copies start, both in zone A.':c.add==='zone'?'Two copies also run in zone B.':'A second login service starts next to the first.';
  },
  a=>{
   const list=all(),down=i=>{racks[i].down();if(a)g.shake(racks[i])};
   if(c.fail==='login'){locks[0].m.color.set(C.red);cross(g,0,1.4,-4.4,1.3);if(a)g.shake(locks[0]);return 'The first login service fails.'}
   if(c.fail==='one'){down(0);cross(g,list[0][0],1.5,list[0][1],1.1);return 'One copy crashes.'}
   list.forEach((s,i)=>{if(s[2]==='A')down(i)});cross(g,-2.25,1.6,.4,2.4);
   return 'Zone A loses power, with every copy in it.';
  },
  a=>{
   if(!r.login)racks.forEach(o=>o.face.color.set(C.red));
   users.forEach(u=>{u.m.color.set(r.served?C.green:C.red);if(a)g[r.served?'hop':'shake'](u)});
   if(r.served)return c.fail==='login'?'The copies use the second login. Users are served.':c.fail==='zone'?'The copies in zone B still serve the users.':'The other copies take over. Users are served.';
   return r.login?'No copy is left running. Nobody is served.':'Every copy needs that login. None can serve, however many there are.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>sim(c).served?'':c.fail==='zone'?(c.add==='login'?'A second login does not help when both copies sit in zone A and the zone goes dark.':'The new copies went into zone A too, so the same power cut took all of them.')
  :(c.add==='zone'?'Zone B added healthy copies, but they ask the same login service, which was the thing that failed.':'More copies all ask the same login service. When it fails, none of them can let a user in.'),
 break:(s,c)=>c.fail==='one'?'The other copies took over from the crashed one. One copy is exactly what redundancy covers.'
  :s.add==='zone'?'Zone B kept serving, because it has its own copies and the login service is outside zone A.':'The second login took over. The copies in zone A were still running to use it.',
};
