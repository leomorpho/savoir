// A database with three old orders and one from today, and one other copy of it. copy: a live 'replica' or a nightly 'backup' locked with a key.
// event: the machine 'dies', a bad 'delete', or it dies and the backup key is lost with it ('dieskey').
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,page,padlock,cross,brick} from '../../../../cards/parts.js';
export function sim({copy,event}){
 const back=copy==='replica'?(event==='delete'?0:4):(event==='dieskey'?0:3);
 return {back,old:back>=3,all:back===4};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const happens={delete:'An operator will delete the orders by mistake.',dies:'The database machine will be destroyed.',dieskey:'The database machine will be destroyed, and the backup key with it.'};
const solved=c=>c.event==='delete'?sim(c).old:sim(c).all;
export const tasks={
 fix:{
  make(r){const event=pick(r,['delete','dies','dieskey']);return {task:'fix',event,copy:event==='delete'?'replica':'backup',show:['copy']}},
  q:s=>happens[s.event]+' Choose the Copy so that '+(s.event==='delete'?'the three old orders can be recovered.':'no order is lost, not even today’s.'),
  solved:(s,c)=>solved(c),
  answer:s=>({copy:s.event==='delete'?'backup':'replica'}),
  why:s=>s.event==='delete'?'A <kbd>Nightly backup</kbd> still holds the earlier state. A replica copies the delete along with everything else.'
   :'A <kbd>Live replica</kbd> has every order up to the failure and needs no backup key. A nightly backup lacks today’s.',
  real:'Most systems need both: a replica to carry on after a machine fails, and protected backups to go back in time.'},
 break:{
  make(r){const copy=pick(r,['replica','backup']);return {task:'break',copy,event:'dies',show:['event']}},
  q:s=>'The only other copy is a '+(s.copy==='replica'?'live replica.':'nightly backup locked with a key.')+' Choose the Event that makes the old orders impossible to get back.',
  solved:(s,c)=>!sim(c).old,
  answer:s=>({event:s.copy==='replica'?'delete':'dieskey'}),
  why:s=>s.copy==='replica'?'After a <kbd>Bad delete</kbd> the replica is as empty as the database. It protects against a lost machine, not a wrong change.'
   :'With <kbd>Dies, key lost</kbd> the backup still exists but nobody can read it. Its key has to survive separately.',
  real:'Keep backups and their keys where one accident, or one stolen account, cannot reach both.'},
};
export const figures={deleted:{copy:'replica',event:'delete',show:['copy']}};
export const button='Play the accident';
export const settings=s=>shown([
 choices('copy','Copy',{replica:'Live replica',backup:'Nightly backup'}),
 choices('event','Event',{dies:'Machine dies',delete:'Bad delete',dieskey:'Dies, key lost'})
],s);
export function timeline(g,c){
 const r=sim(c),L=-2.4,R=2.4,rep=c.copy==='replica';
 g.label('Database',L,0,3.8);g.label(rep?'Replica':'Backup',R,0,3.8);
 const db=database(g,L,-3,C.sky,{r:1.3,step:.4});
 let other,lock,key;
 if(rep)other=database(g,R,-3,C.lilac,{r:1.3,step:.4});
 else{
  other=brick(g,R,.8,-3,2.4,1.6,1.5,C.steel);lock=padlock(g,R,.5,-2.1,C.gold);lock.scale.setScalar(1.2);
  key=g.group(.3,.1,5.6);key.m=g.mat(C.gold);
  g.box(key,1.3,.2,.22,.05,key.m,.3,0,0);g.box(key,.55,.2,.6,.1,key.m,-.6,0,0);g.box(key,.16,.2,.36,.03,key.m,.8,0,.24);
  g.label('Key',-1.4,0,5.6);
 }
 // where the orders stand: three old ones in a row, today's in front of them
 const at=(side,i)=>i<3?[side+(i-1)*1.05,.6,.1]:[side,.6,2.2];
 const sheet=(side,i)=>page(g,...at(side,i),i<3?C.white:C.cyan,{w:.85,h:1.15,ink:C.dark});
 const main=[0,1,2].map(i=>sheet(L,i)),copies=[];let broken;
 const send=(i,a)=>{const s=sheet(L,i);place(g,s,...at(R,i),a);copies.push(s)};
 const drop=(list,a)=>list.forEach((s,i)=>{place(g,s,s.position.x,.1,s.position.z,a);s.rotation.x=-1.4;s.m.color.set(C.red)});
 const ok=c.task?tasks[c.task].solved(c,c):r.old;
 return steps(r,ok,'The database holds three old orders. Watch which orders you can get back.',[
  a=>{[0,1,2].forEach(i=>send(i,a));return rep?'A live replica receives every change at once.':'Last night, a backup was taken and locked with a key.'},
  a=>{
   main.push(sheet(L,3));if(a)g.hop(main[3]);
   if(rep)send(3,a);
   return rep?'Today’s order arrives, and the replica gets it too.':'Today’s order arrives after the backup was taken.';
  },
  a=>{
   drop(main,a);
   if(c.event!=='delete'){db.m.color.set(C.down);broken=cross(g,L,1.6,-2.8,1.8);if(a)g.shake(db)}
   if(c.event==='delete'&&rep)drop(copies,a);
   if(c.event==='dieskey'&&key){key.m.color.set(C.red);key.rotation.y=.9;cross(g,.3,.7,5.6,1.3)}
   if(c.event==='delete')return rep?'The orders are deleted. The replica copies the delete at once.':'The orders are deleted. Last night’s backup is not touched.';
   if(c.event==='dies')return 'The database machine is destroyed.';
   return rep?'The machine is destroyed, and a backup key with it. The replica needs no such key.':'The machine is destroyed, and the key is lost with it.';
  },
  a=>{
   if(r.back){
    for(let i=0;i<r.back;i++){const s=sheet(R,i);s.m.color.set(C.green);place(g,s,...at(L,i),a)}
    main.slice(0,r.back).forEach(g.remove);db.m.color.set(C.sky);
    if(broken)g.remove(broken);
   }else if(lock)lock.m.color.set(C.red);
   if(rep)return r.back?'The replica has every order, today’s too.':'The replica is just as empty. No order can be recovered.';
   return r.back?'The backup restores the three old orders. Today’s order is lost.':'Without the key, the backup cannot be read. Nothing comes back.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>solved(c)?'':c.copy==='replica'?'A replica repeats every change within moments, the delete included. It holds no earlier state to go back to.'
  :c.event==='dieskey'?'The backup cannot be opened without its key, so none of the orders in it can be read.':'The backup is from last night, so today’s order is not in it. A live replica had that order.',
 break:(s,c)=>!sim(c).old?'':c.copy==='replica'?(c.event==='dies'?'The replica is another machine, so it still had every order when the database machine died.':'The replica does not use the backup key, so losing it changes nothing. It still had every order.')
  :c.event==='delete'?'The delete only reached the live database. Last night’s backup still held the old orders.':'The backup was stored elsewhere and its key was safe, so the old orders came back.',
};
