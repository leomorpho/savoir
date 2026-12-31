// A protected page behind two wrappers, a cache and an access check. def: which one is outside.
// 'cache' | 'guard' (the access check) | 'none': the access check with no cache at all.
// then: who comes after the first member, 'S' the stranger or 'M' the member again. first: who comes first.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,page,cross,padlock} from '../../../../cards/parts.js';
export function visits({def,then='S',first='M'}){
 const last=then==='S'?'M':'S',order=first==='S'?['S','M','M']:['M',then,last];
 let stored=false,leaked=false,fetches=0;
 const list=order.map(who=>{
  const hit=def!=='none'&&stored&&(def==='cache'||who==='M');
  const refused=who==='S'&&!(hit&&def==='cache');
  if(!hit&&!refused){fetches++;stored=def!=='none'}
  if(hit&&who==='S')leaked=true;
  return {who,hit,refused};
 });
 return {list,leaked,fetches,reused:list.some(v=>v.hit&&v.who==='M')};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',doc:pick(r,['Salaries','Medical file']),then:pick(r,['S','M']),def:pick(r,['cache','none']),show:['def']}),
  q:s=>'A '+(s.doc==='Salaries'?'salary list':'medical file')+' is read by a member, then by '+(s.then==='S'?'a stranger and the member again':'the member again and a stranger')+'. Arrange the wrappers so that:',
  goals:[
   {t:'the stranger never receives the page',ok:c=>!visits(c).leaked},
   {t:'the member’s second visit is answered by the cache',ok:c=>visits(c).reused}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:()=>({def:'guard'}),
  why:()=>'With the access check outside, it runs on every request, and only callers who pass it reach the cache. The cache still saves the database work.',
  real:'Read the wrappers from the outside in. Ask of each one whether it can answer without calling the next.'},
 break:{
  make:r=>({task:'break',doc:pick(r,['Salaries','Medical file']),def:'guard',first:'S',show:['def','first']}),
  q:s=>'A stranger may not see the '+(s.doc==='Salaries'?'salary list':'medical file')+'. Make the stranger receive it anyway.',
  solved:(s,c)=>visits(c).leaked,
  answer:()=>({def:'cache',first:'M'}),
  why:()=>'The outer cache answers as soon as it holds the page, without calling the access check. It holds the page only after a member has asked for it.',
  real:'A test with an empty cache passes. The leak shows only on a cache hit.'},
};
export const figures={page:{def:'cache',then:'S',doc:'Salaries',show:['def']}};
export const button='Send the visitors';
export const settings=s=>shown([
 choices('def','Outside',{cache:'Cache',guard:'Access check',none:'Check, no cache'}),
 choices('first','First visitor',{M:'Member',S:'Stranger'})
],s);

// From front to back: the visitor, the outer wrapper, the inner one, the database.
export function timeline(g,c){
 const r=visits(c),OUT=1.2,IN=-1.6,DB=-4.6,cacheZ=c.def==='guard'?IN:OUT,guardZ=c.def==='cache'?IN:OUT;
 database(g,0,DB,C.sky,{r:1.1});
 g.label('Database',-3.6,0,DB);
 // the cache is a shelf, the access check a gate with a guard and a lock
 let shelf;
 if(c.def!=='none'){
  shelf=g.slab(0,cacheZ,3.4,1.1,C.pale,.45);
  g.label('Cache',-3.6,0,cacheZ);
 }
 for(const x of [-1.9,1.9])g.slab(x,guardZ,.35,.6,C.dark,1.2);
 g.slab(0,guardZ,3.6,.18,C.blue,.18);
 padlock(g,1.9,1.2,guardZ,C.blue);
 g.person(2.9,guardZ,C.steel);
 g.label('Access check',-3.6,0,guardZ);
 const sheet=(x,y,z,a,from)=>{const s=page(g,...(from||[x,y,z]),C.white,{w:1,h:1.2,ink:C.dark});if(from)place(g,s,x,y,z,a);return s};
 let copy,here,extra=[];
 const who=g.label('',-2,0,4.4);
 const visit=i=>a=>{
  const v=r.list[i],stranger=v.who==='S';
  if(here)g.remove(here);
  extra.forEach(o=>g.remove(o));extra=[];
  here=g.person(0,4.4,stranger?C.brown:C.purple);
  who.set(stranger?'Stranger':'Member');
  if(a)g.hop(here);
  const name=stranger?'The stranger':'The member';
  if(v.refused){
   extra.push(cross(g,0,.9,guardZ+.3,1.3));
   return name+' is stopped at the access check and gets nothing.';
  }
  extra.push(sheet(1.1,.8,4.4,a,[0,1.1,v.hit?cacheZ:DB]));
  if(v.hit){
   if(shelf&&a)g.hop(copy);
   if(stranger){here.m.color.set(C.red);if(a)g.shake(here);return 'The cache answers at once. The access check behind it never runs: the stranger has the page.'}
   return name+' passes the check and the cache answers. The database rests.';
  }
  if(c.def==='none')return name+' passes the check, and the database does the work again.';
  if(!copy)copy=sheet(0,1.05,cacheZ,a,[0,1.1,DB]);
  return name+' passes the check. The database answers, and a copy stays in the cache.';
 };
 const ok=c.task?tasks[c.task].solved(c,c):!r.leaked&&r.reused;
 return steps(r,ok,'Only members may see this page. Watch how far each visitor gets.',[visit(0),visit(1),visit(2),
  a=>r.leaked?'A cache outside the check gives a stored page to anybody who asks for it.'
   :c.def==='none'?'Safe, but every member request reaches the database.'
   :c.def==='guard'?(r.reused?'The check runs for everyone, and the cache still saves a database trip.':'The check runs for everyone, so no stranger gets to the cache.')
   :'No leak this time: the stranger came while the cache was still empty.',
 ],1100);
}
export const miss={
 fix:(s,c)=>{const r=visits(c);
  if(r.leaked)return 'The cache was outside, so on a hit it answered before the access check could run. The stranger got the page.';
  return !r.reused?(c.def==='none'?'Nobody got in wrongly, but with no cache the database did the same work again for the member.':'The member’s second visit did not come from the cache.'):'';
 },
 break:(s,c)=>{const r=visits(c);
  if(r.leaked)return '';
  return c.def==='cache'?'The stranger came first, when the cache was still empty, so the request went on to the access check and stopped there.'
   :'The access check stood outside, so it ran on every request and stopped the stranger before the cache.';
 },
};
