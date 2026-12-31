// A feed for four followers. 'push' copies a new post into each follower's ready list; 'pull' builds the feed each time one opens the app.
// One copy and one build are one piece of work each. who: how often each follower opens the app today.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const OPENS={one:[1,0,0,0],all:[3,3,3,3],first:[3,0,0,0],half:[3,0,3,0],most:[3,3,0,3]};
const mixed=c=>c.show.includes('keen');
export function day(c){
 const opens=OPENS[c.who];
 const feeds=opens.map(n=>mixed(c)?(n?c.keen:c.quiet):c.feed);
 const copies=feeds.filter(f=>f==='push').length;
 const builds=opens.reduce((sum,n,i)=>sum+(feeds[i]==='pull'?n:0),0);
 const wasted=feeds.filter((f,i)=>f==='push'&&!opens[i]).length;
 return {opens,feeds,copies,builds,wasted,work:copies+builds};
}
export const least=who=>OPENS[who].reduce((sum,n)=>sum+Math.min(1,n),0);
const all=(c,feed)=>day({...c,feed,show:['feed']}).work;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const WORD=['','One','Two','Three','Four'];
export const tasks={
 fix:{
  make(r){const who=pick(r,['first','half','most']),[keen,quiet]=pick(r,[['push','push'],['pull','pull'],['pull','push']]);return {task:'fix',who,keen,quiet,show:['keen','quiet']}},
  q:s=>'An author with four followers posts. '+WORD[least(s.who)]+' of them will open the app three times today, the others not at all. Choose a feed for each group so that:',
  goals:[{t:'the system does as little work as possible today',ok:c=>day(c).work===least(c.who)}],
  solved:(s,c)=>day(c).work===least(c.who),
  answer:()=>({keen:'push',quiet:'pull'}),
  why:()=>'<kbd>Copy on post</kbd> pays off for people who open often: one copy serves every visit. For people who stay away, <kbd>Build on open</kbd> costs nothing.',
  real:'Many feeds copy posts ahead only for people who are likely to read them, and build the rest on request.'},
 break:{
  make(r){const want=r()<.5?'push':'pull';return {task:'break',want,who:want==='push'?'all':'one',feed:want==='push'?'pull':'push',show:['feed','who']}},
  q:s=>'An author with four followers posts. Make '+(s.want==='push'?'ready lists cost more work than building on open would.':'building on open cost more work than ready lists would.'),
  solved:(s,c)=>c.feed===s.want&&day(c).work>all(c,s.want==='push'?'pull':'push'),
  answer:s=>s.want==='push'?{feed:'push',who:'one'}:{feed:'pull',who:'all'},
  why:s=>s.want==='push'?'With <kbd>One, once</kbd>, four copies are made and three are never read. Building on open would have done one piece of work.'
   :'With <kbd>All, 3 times</kbd>, the same feed is built twelve times. Four copies made at post time would have served every visit.',
  real:'Neither way is faster for every feed. It depends on how many follow and how often they come back.'},
};
export const figures={
 quiet:{who:'one',feed:'push',show:['feed']},
 keen:{who:'all',feed:'push',show:['feed']},
};
export const button='Publish the post';
const FEED={push:'Copy on post',pull:'Build on open'};
export const settings=s=>shown([
 choices('feed','Feed',FEED),
 choices('who','Who opens',{one:'One, once',all:'All, 3 times'}),
 choices('keen','Frequent openers (blue)',FEED),
 choices('quiet','Others (grey)',FEED)
],s);
export function timeline(g,c){
 const r=day(c),X=[-3.3,-1.1,1.1,3.3],ME=-4.4,FANS=-.9;
 const keen=r.opens.filter(n=>n).length;
 g.label('Author',1.6,0,ME);
 g.label('Work done',0,0,6.9);
 g.person(0,ME,C.purple);
 const sheet=(x,y,z,col)=>page(g,x,y,z,col,{w:1,h:1.15,ink:C.dark});
 sheet(-1.5,.6,ME,C.white);
 const fans=X.map((x,i)=>g.person(x,FANS,r.opens[i]?C.blue:C.mute));
 r.feeds.forEach((f,i)=>{if(f==='push')g.slab(X[i],1.1,1.7,1.3,C.pale,.16)});
 g.slab(0,4.4,8.2,3.1,C.mist,.14);
 let coins=0;
 const work=a=>{
  const k=coins++,o=g.disc(0,1.2,ME,.48,.34,C.gold);
  place(g,o,-3.25+(k%6)*1.3,.14,3.7+Math.floor(k/6)*1.4,a);
 };
 const lists=[];
 const send=(i,a)=>{
  const s=sheet(-1.5,.6,ME,C.white);place(g,s,X[i],.75,1.1,a);work(a);
  if(lists[i])g.remove(lists[i]);
  lists[i]=s;
 };
 const open=(i,a)=>{fans[i].m.color.set(C.green);if(a)g.hop(fans[i]);if(r.feeds[i]==='pull')send(i,a);else if(a)g.hop(lists[i])};
 const who=c.who==='one'?'Only the blue follower opens the app, once.'
  :c.who==='all'?'All four followers open the app 3 times a day.'
  :'Blue followers open the app 3 times today. Grey ones do not.';
 const often=r.opens[r.opens.findIndex(n=>n)];
 const task=tasks[c.task],ok=task?task.solved(c,c):r.work<=Math.min(all(c,'push'),all(c,'pull'));
 const pushAll=r.feeds.every(f=>f==='push'),pullAll=r.feeds.every(f=>f==='pull');
 return steps(r,ok,who,[
  a=>{
   r.feeds.forEach((f,i)=>{if(f==='push')send(i,a)});
   return pushAll?'The post is copied into all four ready lists: four pieces of work.'
    :pullAll?'The post is saved once. No copies are made yet.':'The post is copied only into the lists that are kept ready.';
  },
  a=>{
   r.opens.forEach((n,i)=>{if(n)open(i,a)});
   if(!r.builds)return (keen>1?'The openers find':'The opener finds')+' the post ready. Nothing has to be built.';
   return r.copies?'A missing feed has to be built on the spot.':'No list is ready, so the feed is built on the spot.';
  },
  a=>{
   if(often<2){return 'Nobody else comes today.'}
   for(let again=1;again<often;again++)r.opens.forEach((n,i)=>{if(n)open(i,a&&again===often-1)});
   return r.opens.some((n,i)=>n&&r.feeds[i]==='pull')?'They come back twice. Each visit builds the feed all over again.':'They come back twice and read the same ready list.';
  },
  ()=>{
   r.feeds.forEach((f,i)=>{if(f==='push'&&!r.opens[i])lists[i].m.color.set(C.gold)});
   const n=r.work+(r.work===1?' piece':' pieces')+' of work. ';
   if(r.wasted)return n+r.wasted+(r.wasted===1?' copy was':' copies were')+' made for people who never came.';
   const again=r.builds>keen;
   return n+(again?'The same feed was built again and again.':r.builds?'Nothing was made that nobody read.':'One copy served every visit.');
  },
 ],1400);
}
export const miss={
 fix:(s,c)=>{
  const r=day(c),slow=r.opens.some((n,i)=>n&&r.feeds[i]==='pull');
  if(slow&&r.wasted)return 'It is the wrong way round: frequent openers had their feed built on every visit, and unread copies were made for the others.';
  if(slow)return 'The frequent openers had their feed built again on every visit. One copy at post time would have served all three.';
  return r.wasted?'Copies were made for followers who did not open the app today. Building on open would have cost nothing for them.':'';
 },
 break:(s,c)=>{
  if(c.feed!==s.want)return s.want==='push'?'No ready lists were made here: every feed was built only when a follower opened the app.'
   :'Nothing was built on open here: every follower already had a copy in a ready list.';
  return s.want==='push'?'All four came back three times, so each copy was read again and again. Building would have cost twelve.'
   :'Only one follower came, once. Building that one feed cost less than making four copies.';
 },
};
