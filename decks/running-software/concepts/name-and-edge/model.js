// A name moves to a new server. Who still goes to the old one?
// life: how long a client may keep the answer, 'short' (1 minute) or 'long' (1 day). close: the old server closes long connections.
// before (the fix round): what is done before the old server goes off: 'wait' a day | 'close' the connections | 'both'.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {clock,page,brick,cross} from '../../../../cards/parts.js';
export function sim({life,close,before}){
 const waited=before==='wait'||before==='both',closed=before?before!=='wait':close;
 const expired=life==='short'||waited;
 const cached=expired?'new':'old',connected=closed&&expired?'new':'old';
 return {waited,closed,expired,cached,connected,old:[cached,connected].filter(v=>v==='old').length};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>({...c,...s.preset});
export const tasks={
 fix:{
  make(r){const life=pick(r,['long','short']),preset={life};
   return {...preset,preset,task:'fix',before:'wait',show:['before']}},
  q:s=>'A name moved to a new server ten minutes ago. Answers may be kept for '+(s.life==='long'?'1 day':'1 minute')+'. One client is still connected to the old server. What should happen before it is switched off?',
  goals:[
   {t:'no client is cut off',ok:c=>sim({...c,...c.preset}).old===0},
   {t:'you do not wait longer than needed',ok:c=>{const k={...c,...c.preset};return !sim(k).waited||k.life==='long'}}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(at(s,c))),
  answer:s=>({before:s.life==='long'?'both':'close'}),
  why:s=>s.life==='long'?'Kept answers live for a day, so wait that long. A connection asks for no name, so it must also be closed.'
   :'The kept answers ran out minutes ago, so waiting adds nothing. Only closing the connection makes that client ask again.',
  real:'Keep the old server running, watch its traffic fall, then close what is left.'},
 break:{
  make(r){const want=pick(r,['short','close']),preset=want==='short'?{want,life:'short'}:{want,close:true};
   return {...preset,preset,task:'break',...(want==='short'?{close:true}:{life:'short'}),show:want==='short'?['close']:['life']}},
  q:s=>s.want==='short'?'Answers may be kept for only 1 minute. Still leave a client on the old server an hour after the move.'
   :'The old server closes its connections. Still leave the connected client on it an hour after the move.',
  solved:(s,c)=>{const r=sim(at(s,c));return s.want==='short'?r.old>0:r.connected==='old'},
  answer:s=>s.want==='short'?{close:false}:{life:'long'},
  why:s=>s.want==='short'?'An open connection never asks for the name again, however short the lifetime is.'
   :'The closed client reconnects with the answer it may keep for a day, so it lands on the old server again.',
  real:'A kept answer and an open connection are separate. Each has to run out or be closed.'},
};
export const figures={move:{life:'long',close:false,show:['life']}};
export const button='Move the name';
export const settings=s=>shown([
 choices('life','Lifetime',{long:'1 day',short:'1 minute'}),
 toggle('close','Connections','Stay open','Are closed'),
 choices('before','Before switching off',{wait:'Wait a day',close:'Close connections',both:'Wait, then close'}),
],s);

// Two servers at the back with the name's arrow between them, two clients in front.
export function timeline(g,c){
 c={...c,...c.preset};
 const r=sim(c),SX={old:-2.8,new:2.8},fix=!!c.before;
 const oldRack=g.rack(SX.old,-4.6,C.blue,{w:2.5,n:1});g.rack(SX.new,-4.6,C.cyan,{w:2.5,n:1});
 g.label('Old',SX.old,0,-8,'id');g.label('New',SX.new,0,-8,'id');
 brick(g,0,.8,-3.6,.18,1.6,.18,C.dark);
 const arrow=g.group(0,1.7,-3.6);arrow.m=g.mat(C.blue);
 g.box(arrow,1.3,.45,.2,.05,arrow.m,-.65,0,0);g.box(arrow,.5,.5,.2,.05,arrow.m,-1.3,0,0).rotation.z=Math.PI/4;
 const watch=clock(g,0,1.8,{r:.75});
 // each name stays under its client
 const person=(x,col,name)=>{const p=g.person(x,4.8,col);p.tag=g.label(name,x,0,6.7);return p};
 const connected=person(-2.3,C.brown,'Connected'),cached=person(2.3,C.purple,'Cached');
 // the answer it keeps, in the colour of the server it names
 const note=page(g,0,0,0,C.blue,{w:.65,h:.75,ink:C.dark});cached.add(note);note.position.set(.55,.75,.34);
 const wire=g.link([-2.4,4.3],[SX.old-.3,-3.8],C.blue,.24);
 const go=(p,where,side,a)=>{p.tag.at(SX[where]+side*(side<0?1.4:1.1),0,0);place(g,p,SX[where]+side*.6,0,-1.7,a)};
 const ok=c.task?tasks[c.task].solved(c,c):!r.old;
 const first='The name moves. Answers may be kept for '+(c.life==='long'?'1 day.':'1 minute.');
 return steps(r,ok,first,[
  a=>{
   arrow.m.color.set(C.cyan);if(a)g.tween(500,q=>arrow.rotation.y=q*Math.PI);else arrow.rotation.y=Math.PI;
   return 'The name now points to the new server. Nobody is told.';
  },
  a=>{
   watch.turn(a?800:0,r.waited?3:1);
   if(r.closed)g.remove(wire);
   if(r.cached==='new')note.m.color.set(C.cyan);
   go(cached,r.cached,1,a);
   // an open connection keeps its client where it is
   if(r.closed)go(connected,r.connected,-1,a);
   const when=r.waited?'A day later':fix?'Right away':'An hour later';
   if(!r.expired)return when+', the kept answer still names the old server.';
   return r.closed?when+', the closed client asks again.':when+', the open connection still asks nothing.';
  },
  a=>{
   const who=[[cached,r.cached],[connected,r.connected]];
   if(fix){oldRack.down();cross(g,SX.old,2,-4.4,1.5);wire.m.color.set(C.red)}
   who.forEach(([p,where])=>{p.m.color.set(where==='new'?C.green:fix?C.red:C.gold);if(where==='old'&&a)g.shake(p)});
   if(!r.old)return 'Both are on the new server.';
   return (r.old>1?'Both clients are':'One client is')+(fix?' cut off with the old server.':' still on the old server.');
  },
 ],1600);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const k=at(s,c),r=sim(k);
  if(!r.old)return 'Nobody is cut off, but the kept answers had run out long ago. The day of waiting bought nothing.';
  if(k.before==='wait')return 'The open connection never asked for the name again, so it was still on the old server when that went off.';
  return 'The answers may be kept for a day. The clients reconnected to the old address, which was then switched off.';
 },
 break:(s,c)=>s.want==='short'?'Closing the connections made that client ask again, and the short lifetime gave it the new address.'
  :'The kept answer had run out, so the closed client asked again and learned the new address.',
};
