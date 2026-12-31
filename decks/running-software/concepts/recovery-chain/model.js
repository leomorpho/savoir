// The secrets vault has to be rebuilt, and that needs a spare key. key: where it is kept, in the 'vault' itself, behind the 'login', or in 'storage'.
// fail: what is down besides the vault: 'login', 'storage' or the 'site' (the website).
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {padlock,cross,brick} from '../../../../cards/parts.js';
export function sim({key,fail}){
 const got=key!=='vault'&&key!==fail;
 return {got};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const down={login:'the company login',storage:'the team’s storage'};
export const tasks={
 fix:{
  make(r){const fail=pick(r,['login','storage']);return {task:'fix',fail,key:pick(r,['vault',fail]),show:['key']}},
  q:s=>'The secrets vault is lost, and '+down[s.fail]+' is down too. Choose where the spare Key is kept so that you can rebuild the vault.',
  solved:(s,c)=>sim(c).got,
  answer:s=>({key:s.fail==='login'?'storage':'login'}),
  why:s=>'The key must not depend on anything that is down: not on the vault, and here not on '+(s.fail==='login'?'the login. <kbd>Storage</kbd>':'the storage. <kbd>Behind login</kbd>')+' still works.',
  real:'For each recovery step, ask what it needs, then check that each of those things survives the same incident.'},
 break:{
  make(r){const key=pick(r,['login','storage']);return {task:'break',key,fail:'site',show:['fail']}},
  q:s=>'The spare key is kept '+(s.key==='login'?'behind the company login.':'in the team’s storage.')+' The vault is lost. Choose what is Also down to make recovery stuck.',
  solved:(s,c)=>!sim(c).got,
  answer:s=>({fail:s.key}),
  why:s=>'The key is only as reachable as the place that keeps it. When the <kbd>'+(s.key==='login'?'Login':'Storage')+'</kbd> is down as well, the plan cannot start.',
  real:'An emergency path that was never tried with its neighbours switched off may not work on the day.'},
};
export const figures={keep:{key:'login',fail:'login',show:['key']}};
export const button='Start the recovery';
export const settings=s=>shown([
 choices('key','Key',{vault:'In the vault',login:'Behind login',storage:'Storage'}),
 choices('fail','Also down',{site:'Website',login:'Login',storage:'Storage'})
],s);
export function timeline(g,c){
 const r=sim(c);
 const spot={vault:[0,-1.4],login:[-3,1.6],storage:[3,1.6]};
 g.label('Secrets vault',0,0,-7.6);g.label('Login',-3,0,3.5);g.label('Storage',3,0,3.5);
 // the vault, a doorway with a closed door, and a shed
 const vault=brick(g,0,1,-3.4,2.6,2,1.8,C.steel),lock=padlock(g,0,.6,-2.4,C.dark);lock.scale.setScalar(1.3);
 const door=brick(g,-3,.9,-.2,1.2,1.8,.3,C.sky);
 for(const x of [-3.8,-2.2])brick(g,x,1,-.2,.3,2,.5,C.steel);
 const shed=brick(g,3,.7,-.2,1.9,1.4,1.2,C.wood),roof=brick(g,3,1.55,-.2,2.3,.3,1.6,C.brown);
 const k=g.group(spot[c.key][0],c.key==='vault'?2.3:.15,c.key==='vault'?-3:spot[c.key][1]);k.m=g.mat(C.gold);
 g.box(k,1.1,.2,.22,.05,k.m,.3,0,0);g.box(k,.55,.2,.6,.1,k.m,-.5,0,0);g.box(k,.16,.2,.36,.03,k.m,.7,0,.24);
 const me=g.person(0,5,C.cyan),crosses=[];
 const ok=c.task?tasks[c.task].solved(c,c):r.got;
 return steps(r,ok,'To rebuild the secrets vault you need its spare key. Watch whether you can get it.',[
  a=>{
   vault.m.color.set(C.down);crosses.push(cross(g,0,2.2,-3,1.8));
   if(c.fail==='login'){door.m.color.set(C.down);cross(g,-3,2.4,-.1,1.4)}
   if(c.fail==='storage'){shed.m.color.set(C.down);roof.m.color.set(C.down);cross(g,3,2.2,-.2,1.4)}
   if(a)g.shake(vault);
   return c.fail==='login'?'The vault is lost, and the login is down too.':c.fail==='storage'?'The vault is lost, and the storage is down too.':'The vault is lost, and the website with it.';
  },
  a=>{
   const [x,z]=spot[c.key];place(g,me,x+(c.key==='vault'?0:x<0?1.3:-1.3),0,z+(c.key==='vault'?.5:.1),a);
   return c.key==='vault'?'You go to the vault, where the spare key is kept.':c.key==='login'?'You go to fetch the key from behind the login.':'You go to fetch the key from storage.';
  },
  a=>{
   if(!r.got){
    me.m.color.set(C.red);k.m.color.set(C.red);if(a)g.shake(me);
    return c.key==='vault'?'The key is inside the broken vault. It cannot be opened without that key.':c.key==='login'?'Nobody can sign in, so the key stays behind the door.':'The storage is down, so the key inside cannot be read.';
   }
   me.m.color.set(C.green);k.position.y=.2;place(g,k,-.2,.2,-1.3,a);place(g,me,1.1,0,-1.2,a);
   return 'The key is within reach. You carry it to the vault.';
  },
  a=>{
   if(!r.got)return 'The recovery is stuck. The written plan cannot even start.';
   vault.m.color.set(C.green);for(const o of crosses)g.remove(o);if(a)g.hop(vault);
   return 'The vault is rebuilt, and the rest of the recovery can go on.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>sim(c).got?'':c.key==='vault'?'The key was kept inside the very thing you have to rebuild. That is a circle with no way in.'
  :'That place is down in the same incident, so the key kept there cannot be reached when it is needed.',
 break:(s,c)=>sim(c).got?'That failure does not touch the place where the key is kept, so you got the key and rebuilt the vault.':'',
};
