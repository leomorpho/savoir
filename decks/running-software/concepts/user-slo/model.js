// The server answers, the reply passes a proxy, the user reads it. good: what the dashboard counts as good.
// fault: the server's total is 'wrong', the proxy loses the reply ('lost'), or 'none'.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,flag,brick} from '../../../../cards/parts.js';
export function sim({fault,good}){
 const served=fault==='none';
 const red=good==='total'?fault==='wrong':good==='reply'?fault==='lost':false;
 return {served,red,blind:!served&&!red};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const what={wrong:'The server adds up wrong totals.',lost:'The proxy loses replies.'};
export const tasks={
 fix:{
  make(r){const fault=pick(r,['wrong','lost']);
   return {task:'fix',fault,good:pick(r,['cpu',fault==='wrong'?'reply':'total']),show:['good']}},
  q:s=>what[s.fault]+' Choose what counts as Good so that the dashboard turns red.',
  solved:(s,c)=>sim(c).red,
  answer:s=>({good:s.fault==='wrong'?'total':'reply'}),
  why:s=>s.fault==='wrong'?'<kbd>Right total</kbd> looks at the answer itself. A reply with a wrong total still arrives as a success, and the CPU stays low.'
   :'<kbd>Reply arrives</kbd> is measured where the user is. The server cannot see a reply that is lost after it left.',
  real:'Measure as close to the user as you can, and count an answer as good only if it is also right.'},
 break:{
  make(r){const good=pick(r,['total','reply']);return {task:'break',good,fault:'none',show:['fault']}},
  q:s=>'The dashboard counts '+(s.good==='total'?'right totals, checked at the server.':'replies that reach the user.')+' Cause a Fault it does not see.',
  solved:(s,c)=>sim(c).blind,
  answer:s=>({fault:s.good==='total'?'lost':'wrong'}),
  why:s=>s.good==='total'?'With <kbd>Lost reply</kbd> the total was right when it left the server. The check sits before the place that fails.'
   :'With <kbd>Wrong total</kbd> a reply still arrives, so it is counted as good. Arriving does not mean being right.',
  real:'For every indicator, ask which failure would leave it green. That failure needs a second indicator.'},
};
export const figures={seen:{fault:'wrong',good:'cpu',show:['good']}};
export const button='Send the orders';
export const settings=s=>shown([
 choices('good','Good',{cpu:'CPU is low',reply:'Reply arrives',total:'Right total'}),
 choices('fault','Fault',{none:'Nothing',wrong:'Wrong total',lost:'Lost reply'})
],s);
// From back to front: server, proxy, user. The dashboard flag stands where it measures.
export function timeline(g,c){
 const r=sim(c),SRV=-4,PROXY=-.4,USER=4.4;
 const atUser=c.good==='reply',z=atUser?USER:SRV;
 g.label('Server',-3,0,SRV);g.label('Proxy',-3,0,PROXY);g.label('User',-3,0,USER);
 g.rack(0,SRV,C.sky,{w:2});
 brick(g,-1.7,.6,PROXY,.3,1.2,.3,C.steel);brick(g,1.7,.6,PROXY,.3,1.2,.3,C.steel);
 const bar=brick(g,0,.1,PROXY,3.1,.14,.5,C.steel);
 const user=g.person(0,USER+.8,C.cyan);
 const dash=flag(g,2.5,z,C.white);dash.scale.setScalar(1.5);
 g.label('Dashboard',3,0,z+1.3);
 const col=c.fault==='wrong'?C.red:C.green;
 let replies=[];
 const ok=c.task?tasks[c.task].solved(c,c):r.red||r.served;
 const first=(c.task==='break'?'Three orders are sent.':c.fault==='wrong'?'The server is making mistakes.':c.fault==='lost'?'The proxy is losing replies.':'Three orders are sent.')+' Watch the dashboard flag.';
 return steps(r,ok,first,[
  a=>{
   replies=[-1,0,1].map(k=>page(g,k*1.05,.8,SRV+1.3,col,{w:.8,h:1.1,ink:C.dark}));
   if(a)replies.forEach(p=>g.hop(p));
   return c.fault==='wrong'?'The server answers three orders, each with a wrong total.':'The server answers three orders correctly.';
  },
  a=>{
   if(c.fault==='lost'){
    bar.m.color.set(C.red);
    replies.forEach((p,i)=>{p.m.color.set(C.mute);place(g,p,(i-1)*1.05,.3,PROXY+.5,a);p.rotation.x=-1.1});
    if(a)g.shake(bar);user.m.color.set(C.red);
    return 'The proxy loses them. Nothing reaches the user.';
   }
   replies.forEach((p,i)=>place(g,p,(i-1)*1.05,.8,USER-1.1,a));
   user.m.color.set(r.served?C.green:C.red);
   return r.served?'They reach the user, and they are right.':'They arrive as successful replies, but the totals are wrong.';
  },
  a=>{
   dash.m.color.set(r.red?C.red:C.green);if(a)g.hop(dash);
   if(r.served)return 'The flag is green, and the user really is served.';
   if(c.good==='cpu')return 'The CPU is low, so the flag is green. The user is not served.';
   if(c.good==='total')return r.red?'The server’s check finds the wrong totals. The flag turns red.':'The totals left the server right, so the flag is green.';
   return r.red?'No reply reaches the user, so the flag turns red.':'A reply arrived, so the flag is green. Nobody checked the total.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>c.good==='cpu'?'A low CPU describes the machine, not the reply. It stays low while users get bad answers or none.'
  :c.good==='total'&&c.fault==='lost'?'That check runs at the server, before the proxy. It never learns that the reply was lost.'
  :c.good==='reply'&&c.fault==='wrong'?'A reply did arrive, so it was counted as good. Nobody looked at whether the total was right.':'',
 break:(s,c)=>c.fault==='none'?'Nothing was broken, so the user got right replies and the green flag told the truth.'
  :s.good==='total'?'The server check saw the wrong totals, so the flag turned red. This dashboard does catch that fault.'
  :'No reply reached the user, so this dashboard counted a failure and turned red.',
};
