// Three people add one coin each to an order with room for four. def: what one version check covers.
// 'line': each line by itself | 'order': one order with its lines | 'all': every order. full: the order two of them edit.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {padlock,cross} from '../../../../cards/parts.js';
export const MAX=4;
export function save({def}){
 const over=def==='line',blocked=def==='all';
 return {over,blocked,full:over?MAX+1:MAX,other:blocked?2:3};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const X=name=>name==='A'?'order A':'order B';
export const tasks={
 fix:{
  make:r=>({task:'fix',full:pick(r,['A','B']),def:pick(r,['line','all']),show:['def']}),
  q:s=>'Ann and Ben each add a coin to '+X(s.full)+', Cara to the other order. An order holds at most '+MAX+'. Choose what one check covers so that:',
  goals:[
   {t:'no order goes over its limit',ok:c=>!save(c).over},
   {t:'Cara is not refused because of the other order',ok:c=>!save(c).blocked}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'order'}),
  why:()=>'The limit is a rule about one whole order, so one check must cover exactly one order. A line is too small to see the total, and all orders together is more than the rule needs.',
  real:'Ask which data one rule reads. That is what has to change under one version check or lock.'},
 break:{
  make:r=>({task:'break',full:pick(r,['A','B']),want:pick(r,['over','blocked']),def:'order',show:['def']}),
  q:s=>'Ann and Ben edit '+X(s.full)+', Cara the other order. '+(s.want==='over'?'Make an order end up over its limit.':'Make Cara’s save fail because of somebody else’s order.'),
  solved:(s,c)=>save(c)[s.want],
  answer:s=>({def:s.want==='over'?'line':'all'}),
  why:s=>s.want==='over'?'With a check per line, Ann and Ben change different lines, so neither check sees the other. Both pass and the total goes over.'
   :'One check for all orders changes its version on every save. Cara read an older version, so her save fails although her order is untouched.',
  real:'Too small a boundary breaks rules. Too large a boundary makes unrelated edits fail.'},
};
export const figures={shop:{def:'line',full:'A',show:['def']}};
export const button='Save all three';
export const settings=s=>shown([choices('def','One check covers',{line:'Each line',order:'One order',all:'All orders'})],s);

// Two trays with four places each. A blue frame with a lock shows what one check covers.
export function timeline(g,c){
 const r=save(c),dir=c.full==='B'?-1:1,AX=-2.2*dir,BX=2.2*dir,Z=-1.7;
 const spot=(x,i)=>[x+(i%2?.72:-.72),.34,Z+(i<2?-.72:.72)];
 const tray=x=>{g.slab(x,Z,3.3,3.3,C.pale,.16);for(let i=0;i<MAX;i++){const [a,,b]=spot(x,i);g.disc(a,.16,b,.56,.04,C.white)}};
 const coin=(x,y,z,col=C.gold)=>g.disc(x,y,z,.5,.24,col);
 tray(AX);tray(BX);
 g.label('Order '+c.full+' · max '+MAX,AX,0,Z-3.1);
 g.label('Order '+(c.full==='A'?'B':'A')+' · max '+MAX,BX,0,Z-3.1);
 for(let i=0;i<3;i++)coin(...spot(AX,i));
 for(let i=0;i<2;i++)coin(...spot(BX,i));
 const frame=(x,z,w,d)=>{
  for(const k of [-1,1]){g.slab(x,z+k*d/2,w+.14,.14,C.blue,.34);g.slab(x+k*w/2,z,.14,d,C.blue,.34)}
  padlock(g,x,.3,z+d/2,C.blue);
 };
 if(c.def==='order'){frame(AX,Z,3.6,3.6);frame(BX,Z,3.6,3.6)}
 else if(c.def==='all')frame(0,Z,8.2,3.8);
 else{for(const [x,n] of [[AX,3],[BX,2]])for(let i=0;i<n;i++){const [a,,b]=spot(x,i),l=padlock(g,a,.3,b+.55,C.blue);l.scale.setScalar(.65)}}
 const homes=[[AX-1.15,4.1],[AX+1.15,4.1],[BX,4.1]],names=['Ann','Ben','Cara'];
 const people=homes.map(([x,z],i)=>g.person(x,z,[C.purple,C.cyan,C.pink][i]));
 homes.forEach(([x],i)=>g.label(names[i],x,0,5.6));
 const held=homes.map(([x,z])=>coin(x,2.1,z));
 const drop=(i,to,a)=>place(g,held[i],...to,a);
 const lock=c.def==='line'?'its own line':c.def==='order'?'its own order':'all orders';
 const ok=c.task?tasks[c.task].solved(c,c):!r.over&&!r.blocked;
 return steps(r,ok,'Each of the three brings one coin. An order may hold at most '+MAX+' coins.',[
  a=>{
   if(a)people.forEach(p=>g.hop(p));
   return 'All three read first and see room. Each save then checks that '+lock+' did not change.';
  },
  a=>{
   drop(0,spot(AX,3),a);
   return 'Ann saves first. Her coin takes the last place in '+X(c.full)+'.';
  },
  a=>{
   if(r.over){
    drop(1,[AX,.34,Z+2.45],a);held[1].m.color.set(C.red);if(a)g.shake(held[1]);
    return 'Ben only checks his own new line. It passes, and '+X(c.full)+' now holds '+r.full+' coins.';
   }
   people[1].m.color.set(C.gold);cross(g,homes[1][0],2.9,homes[1][1],1,C.red);if(a)g.shake(people[1]);
   return 'Ben is refused: '+(c.def==='all'?'something':'the order')+' changed since he read it. He reads again and sees it is full.';
  },
  a=>{
   if(r.blocked){
    people[2].m.color.set(C.red);cross(g,BX,2.9,homes[2][1],1,C.red);if(a)g.shake(people[2]);
    return 'Cara is refused too. Ann’s save changed the one version, although Cara edits another order.';
   }
   drop(2,spot(BX,2),a);people[2].m.color.set(C.green);
   return r.over?'Cara saves. But '+X(c.full)+' is over its limit: no check looked at the whole order.'
    :'Cara saves at once. Each order kept its limit, and only Ben had to look again.';
  },
 ],1100);
}
export const miss={
 fix:(s,c)=>{const r=save(c);
  return r.over?'A check per line cannot see the total. Ann and Ben both passed, and the order went over its limit of '+MAX+'.'
   :r.blocked?'The limit held, but Cara was refused although nothing in her order changed. The check covers far more than the rule needs.':'';
 },
 break:(s,c)=>{const r=save(c);
  if(s.want==='over')return 'The check covered '+(c.def==='all'?'all orders':'the whole order')+', so Ben’s save was refused. No order went over its limit.';
  return r.over?'With a check per line, nobody is refused at all. Cara saved, and an order went over its limit instead.'
   :'With one check per order, Ann’s save does not touch Cara’s order. Cara was not refused.';
 },
};
