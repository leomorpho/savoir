// Two stores: writes moved to the new one, then a bug sends the app back to the old one.
// back: does the old store still get a copy of each new write? flip: switch back 'now', or stop writes and let copies arrive first.
// n: orders written since the cutover.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,brick} from '../../../../cards/parts.js';
export function roll({back,flip,n}){
 const missing=back==='off'?n:flip==='now'?1:0;
 return {n,missing,safe:!missing};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const WORD=['no','one','two','three'];
export const tasks={
 fix:{
  make(r){const [back,flip]=pick(r,[['off','now'],['off','drain'],['on','now']]);return {task:'fix',n:pick(r,[2,3]),back,flip,show:['back','flip']}},
  q:s=>'The app has written '+WORD[s.n]+' orders to the new store. A bug means reads must go back to the old one. Set it up so that:',
  goals:[{t:'after the switch, every accepted order is still there',ok:c=>roll(c).safe}],
  solved:(s,c)=>roll(c).safe,
  answer:()=>({back:'on',flip:'drain'}),
  why:()=>'<kbd>Copy back</kbd> sends each new order to the old store. <kbd>Drain first</kbd> stops writes until the last copy has arrived. Either one alone loses orders.',
  real:'A rollback is safe only while the old store still gets every accepted write, and only after the last one has arrived.'},
 break:{
  make(r){const want=r()<.5?'one':'all';return {task:'break',want,n:pick(r,[2,3]),back:want==='one'?'off':'on',flip:'drain',show:['back','flip']}},
  q:s=>'The app has written '+WORD[s.n]+' orders to the new store. Now it switches back. Make '+(s.want==='one'?'exactly one of them':'all of them')+' disappear.',
  solved:(s,c)=>roll(c).missing===(s.want==='one'?1:s.n),
  answer:s=>s.want==='one'?{back:'on',flip:'now'}:{back:'off'},
  why:s=>s.want==='one'?'With <kbd>Copy back</kbd> on, the older copies arrive. Switching <kbd>At once</kbd> leaves only the last one still on the way.'
   :'With <kbd>Copy back</kbd> off, the old store never gets any new order, whenever the app switches.',
  real:'Copies sent in the background run a little behind. Switching before they arrive hides the newest writes.'},
};
export const figures={back:{n:2,back:'off',flip:'drain',show:['back']}};
export const button='Roll back';
export const settings=s=>shown([
 choices('back','Copy back',{off:'Off',on:'On'}),
 choices('flip','Switch back',{now:'At once',drain:'Drain first'})
],s);
export function timeline(g,c){
 const r=roll(c),{n}=r,copy=c.back==='on',now=c.flip==='now',SIDE=2.45;
 g.label('Old store',-SIDE,0,-6.4);
 g.label('New store',SIDE,0,-6.4);
 for(const x of [-SIDE,SIDE]){database(g,x,-3.9,C.sky,{r:1.1,step:.3});g.slab(x,.3,3.2,5,C.pale,.14)}
 if(copy){g.link([-.9,-3.9],[.9,-3.9],C.blue,.55);g.label('Copies',0,0,-5)}
 const at=(x,i)=>[x+(i%2?.72:-.72),.14,-1.3+Math.floor(i/2)*1.55];
 const parcel=(x,y,z,col)=>brick(g,x,y+.36,z,1.05,.72,.95,col);
 const lift=([x,y,z])=>[x,y+.36,z];
 for(const i of [0,1]){parcel(...at(-SIDE,i),C.wood);parcel(...at(SIDE,i),C.wood)}
 const app=g.person(SIDE,5.2,C.purple),tag=g.label('App',SIDE+1.3,0,5.2);
 const fresh=[],copies=[];
 const first=copy?'The app now uses the new store, and copies go back to the old one.':'The app now uses the new store. The old store gets nothing back.';
 return steps(r,c.task?tasks[c.task].solved(c,c):r.safe,first,[
  a=>{
   for(let k=0;k<n;k++){
    const to=lift(at(SIDE,k+2)),o=parcel(SIDE,3,5,C.cyan);place(g,o,...to,a);fresh.push(o);
    if(!copy)continue;
    const late=now&&k===n-1,d=parcel(...at(SIDE,k+2),C.cyan);
    place(g,d,...(late?[0,.5,-1.3+Math.floor((k+2)/2)*1.55]:lift(at(-SIDE,k+2))),a);copies.push(d);
   }
   if(!copy)return WORD[n][0].toUpperCase()+WORD[n].slice(1)+' new orders are saved in the new store only.';
   return WORD[n][0].toUpperCase()+WORD[n].slice(1)+' new orders are saved. '+(now?'The last copy is still on the way.':'Each one is copied back.');
  },
  a=>{
   place(g,app,-SIDE,0,5.2,a);tag.at(-SIDE+1.3,0,5.2);
   if(!now)return 'A bug appears. Writes stop'+(copy?' until copies arrive':'')+', then the app switches back.';
   return 'A bug appears, and the app switches back at once.';
  },
  ()=>{
   copies.slice(0,n-r.missing).forEach(o=>o.m.color.set(C.green));
   if(r.safe){app.m.color.set(C.green);return 'The old store has every order. Nothing was lost.'}
   app.m.color.set(C.red);
   fresh.slice(n-r.missing).forEach(o=>o.m.color.set(C.red));
   return copy?'The last order is missing: the app switched before its copy arrived.'
    :'The new orders are missing. They only exist in the new store.';
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>c.back==='off'?(c.flip==='drain'?'Writes stopped, but nothing was copying the new orders back. Waiting cannot fill the old store.'
   :'The old store never got the new orders, so switching reads back hides them all.')
  :'Copies go back, but the last one was still on the way when the app switched to the old store.',
 break:(s,c)=>{
  const r=roll(c);
  if(s.want==='one')return r.missing?'Every new order vanished, not just one. With no copy back, the old store got none of them.'
   :'Writes stopped and the last copy arrived before the switch, so the old store had every order.';
  return r.missing?'Only the last order was still on the way. The earlier copies had already reached the old store.'
   :'Every copy reached the old store before the switch, so no order disappeared at all.';
 },
};
