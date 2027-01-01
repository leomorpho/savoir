import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';

// This allocator returns a completely empty page and keeps every partially used one.
export function run({other}){
 const live=other==='alias',neighbor=other==='neighbor';
 return {live,neighbor,returned:!live&&!neighbor};
}
export const tasks={
 fix:{
  make(r){const keep=r()<.5;return {task:'fix',keep,other:'alias',show:['other']}},
  q:s=>'After collection the target must be gone, and the allocator must '+(s.keep?'keep the page for another object.':'return its empty page to the system.')+' What else should remain?',
  solved:(s,c)=>!run(c).live&&run(c).returned!==s.keep,
  answer:s=>({other:s.keep?'neighbor':'none'}),
  why:s=>s.keep?'Another object keeps the page busy without keeping the target alive.':'With no other reference or object, collection leaves an empty page to return.',
  real:'Count live objects separately from memory held by the process.'},
 break:{
  make:r=>({task:'break',owner:r()<.5?'Cache':'Queue',other:r()<.5?'none':'neighbor',show:['other']}),
  q:s=>'The local name disappears. Keep the very same target available through the '+s.owner.toLowerCase()+'.',
  solved:(s,c)=>run(c).live,
  answer:()=>({other:'alias'}),
  why:()=>'A second strong reference still reaches the same object.',
  real:'A single saved reference can keep an entire graph alive.'},
};
export const figures={demo:{other:'neighbor',show:['other']}};
export const button='Delete the name';
export const settings=s=>shown([choices('other','What else exists?',{
 alias:(s.owner||'Cache')+' reference',neighbor:'A different object',none:'Nothing else'
})],s);
export function timeline(g,c){
 const r=run(c),shelf=g.slab(0,1.5,6,3,C.pale),target=g.ball(-1,.95,1.5,C.purple,.7);
 const name=page(g,-2.5,1,-3.8,C.white),link=g.link([-2.5,-3.8],[-1,.4],C.steel);
 const tag=g.label('Name',-4,0,-3.8),status=g.label('Process page',0,0,4.2);
 if(r.live){page(g,2.5,1,-3.8,C.white);g.label(c.owner||'Cache',4,0,-3.8);g.link([2.5,-3.8],[-1,.4],C.cyan)}
 if(r.neighbor)g.ball(1,.95,1.5,C.cyan,.7);
 g.label('System',-3.9,0,6.3);
 return steps(r,c.task?tasks[c.task].solved(c,c):r.returned,
 'Watch the purple object and its page. Here only empty pages go back to the system.',[
  a=>{g.remove(name);g.remove(link);tag.set('');if(a)g.hop(target);
   return r.live?'One link disappears. The other still reaches the purple object.':'The purple object loses its last reference.'},
  a=>{if(r.live){if(a)g.shake(target);return 'The collector leaves the reachable object alone.'}
   g.remove(target);return r.neighbor?'Collection frees one slot. The other object still needs its slot.':'Collection leaves the entire page empty.'},
  a=>{if(r.returned){place(g,shelf,.8,0,6.1,a);status.at(0,0,3.4);status.set('Returned');return 'The allocator hands the empty page back to the system.'}
   status.set('Page kept');return r.live?'The reference keeps both the object and its storage alive.':'The target is gone. The other object keeps the page here.'},
 ],1300);
}
export const miss={
 fix:(s,c)=>run(c).live?'A second reference still holds the target, so the collector cannot free its slot.':
  s.keep?'Nothing occupies the page after collection, so this allocator returns it.':'A second object still needs its slot, so the page cannot go back.',
 break:()=> 'No second reference reaches the target. Keeping a page of storage would not keep the object alive.',
};
