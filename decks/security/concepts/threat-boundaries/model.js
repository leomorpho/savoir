// Two gates in front of the records. Each gate trusts one source, and the thief takes over one source.
// g1, g2, steal: 'login' the login server | 'phone' a key kept on a phone.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,page} from '../../../../cards/parts.js';
export function reach({g1,g2,steal}){
 const open=[g1===steal,g1===steal&&g2===steal];
 return {opened:open.filter(Boolean).length,through:open[1]};
}
const NAME={login:'the login server',phone:'the phone key'};
const other=k=>k==='login'?'phone':'login';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  // the thief goes after what gate 1 trusts: the worst case for this round
  make(r){const g1=pick(r,['login','phone']);return {task:'fix',g1,g2:g1,steal:g1,preset:{g1,steal:g1},show:['g2']}},
  q:s=>'Gate 1 trusts '+NAME[s.g1]+'. Choose what gate 2 trusts so that:',
  goals:[{t:'taking over one of the two sources never opens both gates',ok:c=>['login','phone'].every(steal=>!reach({...c,...c.preset,steal}).through)}],
  solved:(s,c)=>tasks.fix.goals[0].ok(c),
  answer:s=>({g2:other(s.g1)}),
  why:s=>'Gate 2 must trust '+NAME[other(s.g1)]+'. Then a thief who controls '+NAME[s.g1]+' opens one gate and is stopped by the other.',
  real:'Before counting two checks as two layers, trace each one back to what it trusts. Shared sources make them one layer.'},
 break:{
  make(r){const g1=pick(r,['login','phone']);return {task:'break',g1,g2:other(g1),steal:other(g1),preset:{g1},show:['g2','steal']}},
  q:s=>'Gate 1 trusts '+NAME[s.g1]+'. The thief can take over only one source. Get the thief to the records.',
  solved:(s,c)=>reach({...c,...c.preset}).through,
  answer:s=>({g2:s.g1,steal:s.g1}),
  why:s=>'Make gate 2 trust '+NAME[s.g1]+' too, and take over that source. One failure then opens both gates.',
  real:'A second check adds little when the same stolen account, server or key satisfies it.'},
};
export const figures={gates:{g1:'login',g2:'login',steal:'login',show:['g2']}};
export const button='Attack the gates';
export const settings=s=>shown([
 choices('g2','Gate 2 trusts',{login:'Login server',phone:'Phone key'}),
 choices('steal','Thief takes over',{login:'Login server',phone:'Phone key'})
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=reach(c),GZ=[2.3,-1.7],SX={login:-3.5,phone:3.5},SZ=.3;
 g.label('Login server',SX.login,0,SZ+1.7);g.label('Phone key',SX.phone,0,SZ+1.7);
 const tag=g.label('Thief',-1.4,.3,5.4);g.label('Records',2,.3,-4.6);
 const server=g.rack(SX.login,SZ,C.sky,{w:1.4});
 const phone=brick(g,SX.phone,.85,SZ,1,1.7,.3,C.sky);
 g.box(phone,.74,1.2,.06,.03,g.mat(C.white),0,.1,.17);
 g.box(phone,.34,.34,.08,.14,g.mat(C.dark),-.1,.2,.21);g.box(phone,.34,.1,.08,.03,g.mat(C.dark),.18,.2,.21);
 const wires=[c.g1,c.g2].map((k,i)=>{
  const side=k==='login'?-1:1;
  return {k,o:g.link([SX[k]-side*.7,SZ+(i?-.6:.4)],[side*1.55,GZ[i]],C.steel,.18)};
 });
 const doors=GZ.map((z,i)=>{
  for(const d of [-1.45,1.45])brick(g,d,.8,z,.32,1.6,.32,C.dark);
  g.label(String(i+1),-1.45,2.05,z,'id');
  const door=g.group(0,0,z);door.m=g.mat(C.gold);g.box(door,2.56,1.25,.2,.06,door.m,0,.65,0);
  return door;
 });
 for(const [dx,dz] of [[-.3,0],[.3,.35]])page(g,dx,.75,-4.8+dz,C.white,{w:1.1,h:1.4,ink:C.dark});
 const thief=g.person(0,5.4,C.night);
 const open=(i,a)=>{
  doors[i].m.color.set(C.red);
  if(a)g.tween(400,q=>{doors[i].scale.y=1-.93*q});else doors[i].scale.y=.07;
 };
 const gate=(i,a)=>{
  const k=i?c.g2:c.g1;
  if(r.opened>i){
   open(i,a);place(g,thief,i?-.3:0,0,i?-3.9:.4,a);tag.at(i?-1.7:1.3,.3,i?-4.7:.4);
   return 'Gate '+(i+1)+' trusts '+NAME[k]+', so it opens for the thief.';
  }
  doors[i].m.color.set(C.green);if(a)g.shake(thief);
  return 'Gate '+(i+1)+' trusts '+NAME[k]+', which the thief does not control. It stays shut.';
 };
 const events=[
  a=>{
   const source=c.steal==='login'?server:phone;
   if(c.steal==='login'){g.tint(server.face,C.red,a?220:1);server.lamp('bad')}else{phone.m.color.set(C.red)}
   wires.filter(w=>w.k===c.steal).forEach(w=>w.o.m.color.set(C.red));
   if(a)g.shake(source);
   return 'The thief takes over '+NAME[c.steal]+'. Every gate that trusts it now says yes.';
  },
  a=>gate(0,a),
 ];
 if(r.opened)events.push(a=>gate(1,a));
 events.push(()=>{
  thief.m.color.set(r.through?C.red:C.night);
  if(r.through)return 'The thief reaches the records. Two gates, but one failure opened both.';
  return r.opened?'The thief is stopped between the gates. The second gate does not share the failure.':'The thief never passes gate 1, because gate 1 does not trust what was taken over.';
 });
 const ok=c.task?tasks[c.task].solved(c,c):!r.through;
 return steps(r,ok,'Two gates guard the records. Follow each gate’s wire to see what it trusts.',events,1300);
}
export const miss={
 fix:s=>'Both gates trust '+NAME[s.g1]+'. Whoever takes over that one source opens gate 1 and gate 2 together.',
 break:(s,c)=>{
  const k={...c,...s.preset},r=reach(k);
  return r.opened?'The thief passed gate 1, but gate 2 trusts '+NAME[k.g2]+', which was not taken over. The second layer held.'
   :'Gate 1 trusts '+NAME[k.g1]+', but the thief took over '+NAME[k.steal]+'. Not even the first gate opened.';
 },
};
