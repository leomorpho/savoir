import {C} from '../../../../cards/stage.js';
import {steps,options,place,shown} from '../../../../cards/steps.js';
import {database} from '../../../../cards/parts.js';
export function simulate(c){const down=c.mode===0&&!!c.v&&c.a===2,has=c.a!==0&&!down,gate=c.b===1,available=c.b!==2&&!down,monotonic=has||gate;return {has,gate,available,monotonic,note:down&&c.b!==2?'No answer: that follower is down':c.b===2?'Read still waiting for every copy':!monotonic?'Read returned the old value':c.a===0?'Gate held until the copy landed':'Read returned the new value'}}
export const tasks={
 repair:{
  make:r=>({task:'repair',mode:0,v:Math.floor(r()*2),a:0,b:0,show:['a','b']}),
  q:s=>'Get your saved version right away and have the reader check it. '+(s.v?'The caught-up follower is down.':'Keep the read off the leader if a follower can answer right away.'),
  solved(s,c){const r=simulate({...c,mode:s.mode,v:s.v});return r.gate&&r.available&&c.a===(s.v?1:2)},
  answer:s=>({a:s.v?1:2,b:1}),
  why:s=>(s.v?'Only the leader has your change and is up.':'The caught-up follower already has your change, so the leader can skip the read.')+' <kbd>Minimum version</kbd> checks that the copy has reached your save.',
  real:'Use the saved version as a lower limit for the read. Send it to a copy that can meet that limit.'
 },
 adapt:{
  make:r=>({task:'adapt',mode:1,v:Math.floor(r()*2),a:1,b:0,show:['a','b']}),
  q:s=>'Your '+(s.v?'checkout':'profile')+' change was confirmed, and every copy is up. Make the read return the old version.',
  solved(s,c){const r=simulate({...c,mode:s.mode,v:s.v});return r.available&&!r.monotonic},
  answer:()=>({a:0,b:0}),
  why:()=>'The lagging follower is up but still has the old version. With <kbd>Check</kbd> set to <kbd>None</kbd>, it can send that back.',
  real:'A follower can be healthy and still take time to get the latest write.'
 }
};
export const figures={
 flow:{a:0,b:0,v:0,mode:0,show:['a']},
 check:{a:0,b:0,v:0,mode:0,show:['b']}
};
export const button='Run';
export const settings=s=>shown([
 options('a','Read from',['Lagging','Leader','Caught up']),options('b','Check',['None','Minimum version','Every copy'])
],s);
export function timeline(g,c){
 const r=simulate(c),now=c.v?9:5,old=now-1,down=c.mode===0&&!!c.v,X=[-3.8,0,3.8],Z=-2.6,HOME=[0,3],at=[X[c.a]*.72,-.1+.3],events=[];
 X.forEach((x,i)=>{if(i!==1)g.link([0,Z],[x,Z],C.steel,.24);g.link([x,Z],HOME,i===c.a?C.blue:C.steel,i===c.a?.24:.1)});
 const dbs=X.map((x,i)=>database(g,x,Z,i===2&&down?C.off:i===1?C.blue:C.sky));
 ['Lagging','Leader',down?'Down':'Caught up'].forEach((t,i)=>g.label(t,X[i],0,-5.4));
 const versions=X.map((x,i)=>g.label(i===2&&down?'':'v'+old,x+(i===2?1.45:-1.45),0,Z+.95,'id'));
 const reader=g.person(...HOME,C.purple),said=g.label('You',1.9,0,3);
 events.push(a=>{versions[1].set('v'+now);if(!down)versions[2].set('v'+now);if(a)g.hop(dbs[1]);return 'You save v'+now+', and the leader confirms it. One follower does not have it yet.'});
 events.push(a=>{place(g,reader,at[0],0,at[1],a);return 'You read from '+['the lagging follower','the leader','the follower that caught up'][c.a]+'.'});
 const dead=down&&c.a===2;
 if(!dead&&c.b===1)events.push(a=>{if(a)g.hop(dbs[c.a]);return r.has?'It has at least v'+now+', so it may answer.':'It only has v'+old+', so the read waits for v'+now+'.'});
 if(!dead&&c.b===2)events.push(()=>'The read waits until every copy has v'+now+'. '+(down?'One follower is down.':'One follower is far behind.'));
 const good=r.available&&r.monotonic;
 events.push(a=>{
  if(!r.available){
   reader.m.color.set(C.red);said.set(dead?'No answer':'Waiting','bad');
   return dead?'That follower is down for repair. No answer comes.'
    :down?'One follower is down. The read is still waiting for every copy.':'The read is still waiting for the lagging follower.';
  }
  if(r.gate&&!r.has)versions[c.a].set('v'+now);
  place(g,reader,HOME[0],0,HOME[1],a);reader.m.color.set(good?C.green:C.red);said.set('Reads v'+(good?now:old),good?'':'bad');
  if(!good)return 'You get v'+old+'. Your own change seems to be gone.';
  if(!r.has)return 'The copy caught up. You get v'+now+' after a wait.';
  if(c.task==='repair'&&!r.gate)return 'You get v'+now+'. The read skipped the version check.';
  if(c.task==='repair'&&!c.v&&c.a===1)return 'The leader gives you v'+now+'. The caught-up follower could have answered.';
  return 'You get v'+now+', the version you saved.';
 });
 const first=c.task==='repair'?(down?'The caught-up follower is down.':'One follower is caught up and the other is behind.')+' Can you get your saved version right away?'
  :c.task==='adapt'?'All copies are up, but one still has the old version. Can it send that back?'
   :c.show.includes('a')?'All copies are up, and the reader accepts any version. Which copies have your change?'
    :'The reader always asks the lagging follower. Can Check keep it from returning the old version?';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):good,first,events,1300);
}
// What went wrong with one wrong setup, for the box on the back. Empty: the last sentence of the run says it.
export const miss={
 repair:(s,c)=>{
  const r=simulate({...c,mode:s.mode,v:s.v});
  if(!r.available)return '';
  if(c.a===0)return r.gate?'The version check blocked the old copy, but the lagging follower made you wait. You wanted your version right away.'
   :'The lagging follower did not have your save yet, and nothing checked the version, so it handed you the old one.';
  return !s.v&&c.a===1&&c.b===0?'No version check was made, and the leader did the work although the caught-up follower already had your change.':'';
 },
 adapt:(s,c)=>{
  const r=simulate({...c,mode:s.mode,v:s.v});
  if(!r.available)return '';
  if(c.a===0)return 'The version check made the lagging copy wait until it had your save, so the old version never came back.';
  return 'This copy already had your save, so it returned the new version. Only a copy that is behind can return the old one.';
 },
};
