import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {brick,cross} from '../../../../cards/parts.js';

export function alerts({task,day,rule,feed,check}){
 if(task==='fix')return {real:1,benign:rule==='one'?3:rule==='time'?1:0,blind:false};
 if(task==='break')return {real:feed==='cut'?0:1,benign:0,blind:feed==='cut'&&check==='off',warned:feed==='cut'&&check==='on'};
 return {real:1,benign:day==='busy'?5:1,blind:false};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',hot:pick(r,[0,1,2,3]),rule:'one',preset:{},show:['rule']}),
  q:()=>'The queue is full of harmless alerts. Choose what the rule needs, so that the real incident and no harmless event raises an alert.',
  solved:(s,c)=>{const r=alerts(c);return r.real===1&&!r.benign},
  answer:()=>({rule:'account'}),
  why:()=>'Two odd events on one account have a reason to belong together. Two people in the same minute can be chance.',
  real:'Link events by a shared identity or resource and a plausible order, then test the rule on ordinary traffic.'},
 break:{
  make:r=>({task:'break',feed:'ok',check:pick(r,['on','off']),preset:{},show:['feed','check']}),
  q:()=>'An incident is happening. Set up a failure in which the team receives no alert and no warning at all.',
  solved:(s,c)=>alerts(c).blind,
  answer:()=>({feed:'cut',check:'off'}),
  why:()=>'With the feed cut, the detector has nothing to judge. Without a feed check, silence looks like a calm day.',
  real:'Alert on missing or late telemetry as its own condition.'},
};
export const figures={example:{day:'quiet',show:['day']}};
export const button='Run the detector';
export const settings=s=>shown([
 choices('day','Ordinary events',{quiet:'Few',busy:'Many'}),
 choices('rule','Alert needs',{one:'One odd event',time:'Two in one minute',account:'Two on one account'}),
 choices('feed','Event feed',{ok:'Working',cut:'Cut'}),
 choices('check','Feed check',{off:'Off',on:'On'})
],s);
export function timeline(g,c){
 c={...c,...c.preset};
 const r=alerts(c),ok=c.task?tasks[c.task].solved(c,c):r.benign<=r.real;
 const tray=g.slab(0,4.4,7.8,2.2,C.mist);
 g.label('Alerts',0,0,6.4);
 const slot=i=>[-3+i*1.2,.55,4.4];
 let n=0;
 const send=(o,a)=>place(g,o,...slot(n++),a);
 if(c.task==='fix'){
  const X=[-1.6,-.1,1.4,2.9],hot=c.hot,others=[0,1,2,3].filter(i=>i!==hot);
  const people=X.map((x,i)=>g.person(x,-4,i===hot?C.sky:C.lilac));
  g.label('Accounts',.6,0,-6.8);
  g.label('Minute 1',-3.4,0,-1.9);g.label('Minute 2',-3.4,0,.5);
  const dot=(i,z,col,dx=0)=>g.ball(X[i]+dx,.4,z,col,.38);
  const pair=[dot(others[0],-1.9,C.gold),dot(others[1],-1.9,C.gold)];
  const lone=dot(others[2],.5,C.gold);
  const bad=[dot(hot,.5,C.red,-.45),dot(hot,.5,C.red,.45)];
  return steps(r,ok,'Each ball is an odd event. The two red ones are a real attack on one account.',[
   a=>{
    if(c.rule==='one'){send(pair[0],a);send(pair[1],a);send(lone,a);return 'One odd event is enough, so every harmless oddity raises an alert.'}
    if(c.rule==='time'){send(pair[0],a);place(g,pair[1],slot(n-1)[0]+.72,.55,4.4,a);return 'Two people did something odd in the same minute. The rule links them by chance.'}
    if(a)pair.forEach(p=>g.shake(p));
    return 'No harmless account has two odd events, so none of them raises an alert.';
   },
   a=>{n=Math.max(n,c.rule==='one'?3:c.rule==='time'?1:0);send(bad[0],a);place(g,bad[1],slot(n-1)[0]+.72,.55,4.4,a);return 'The two red events belong to one account and reach the tray as an alert.'},
   ()=>r.benign?'The real alert sits among harmless ones. Somebody has to check them all.':'Only the real incident is in the tray.',
  ],1200);
 }
 const detector=g.rack(0,1.6,C.steel,{w:2.4,n:1});
 g.label('Detector',-2.9,0,1.6);
 if(c.task==='break'){
  g.person(0,-4.6,C.sky);g.label('System',2,0,-4.6);
  const line=g.link([0,-3.6],[0,.4],C.grey,.3);
  const events=[0,1,2].map(i=>g.ball(0,.4,-3.4+i*.01,i===1?C.red:C.steel,.38));
  return steps(r,ok,'The system sends events to the detector. The red one is a real incident.',[
   a=>{
    if(c.feed==='cut'){line.visible=false;g.link([0,-3.6],[0,-2.6],C.grey,.3);cross(g,0,.5,-1.7,1.2);events.forEach((e,i)=>place(g,e,-1+i,.4,-2.8,a));return 'The feed is cut. No event reaches the detector.'}
    events.forEach((e,i)=>place(g,e,-1+i,.4,-.3,a));return 'The events reach the detector, the red one among them.';
   },
   a=>{
    if(c.feed==='ok'){send(events[1],a);return 'The detector raises an alert for the incident.'}
    if(c.check==='on'){brick(g,-3,.3,4.4,.9,.7,.9,C.gold);if(a)g.shake(tray);return 'The feed check notices the silence and puts a warning in the tray.'}
    return 'The detector saw nothing, and nothing checks whether events still arrive.';
   },
   ()=>r.blind?'The tray is empty during a real incident. Silence was not safety.':r.warned?'The team knows it cannot see, and can go and look.':'The team has the alert and can investigate.',
  ],1200);
 }
 const rows=c.day==='busy'?5:1;
 g.label('Events',0,0,-6.8);
 const odd=[],real=[];
 for(let j=0;j<rows;j++)for(let i=0;i<7;i++){
  const hot=j===0&&i===5,gold=i===(j*2+1)%5;
  const b=g.ball(-3+i,.35,-5.4+j*.85,hot?C.red:gold?C.gold:C.steel,.32);
  if(hot)real.push(b);else if(gold)odd.push(b);
 }
 return steps(r,ok,'Red is a real incident. Gold events only look odd. Watch both reach the detector.',[
  a=>{send(real[0],a);return 'The detector catches the real incident.'},
  a=>{odd.forEach(o=>send(o,a));return r.benign>1?'It is rarely wrong, but there were many events: five false alarms.':'It is wrong once in a while: one false alarm on this quiet day.'},
  ()=>r.benign>1?'Most alerts are harmless, although the detector did not get any worse.':'Even here, an alert is only as likely to be real as not.',
 ],1200);
}
const reason=(s,c)=>{
 const k={...c,...s.preset},r=alerts(k);
 if(k.task==='break')return r.warned?'The feed is cut, but the feed check reports the silence, so the team is warned.':'The feed works, so the incident reaches the detector and the team gets an alert.';
 return k.rule==='one'?'Each odd event raises its own alert, so harmless oddities bury the real one.':'Two different people in one minute also match this rule. Time alone is not a link.';
};
export const miss={fix:reason,break:reason};
