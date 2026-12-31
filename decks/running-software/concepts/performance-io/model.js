// A program writes a sheet: memory, then the drive's cache, then the disk. The drive's cache loses its contents without power.
// write: when the program is told OK, after a 'plain' write, a 'direct' write or a write and 'sync'. event: 'none', 'crash' of the program or 'power' cut.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,page,cross,brick} from '../../../../cards/parts.js';
export const WAIT={plain:1,direct:2,sync:3};
export function sim({write,event}){
 return {wait:WAIT[write],safe:event!=='power'||write==='sync'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const solved=c=>c.need==='keep'?sim(c).safe:c.write==='plain';
export const tasks={
 fix:{
  make(r){const need=pick(r,['keep','fast']);return {task:'fix',need,event:'power',write:need==='keep'?pick(r,['plain','direct']):pick(r,['direct','sync']),show:['write']}},
  q:s=>(s.need==='keep'?'A payment record must survive a power cut after the OK.':'A small preview picture can be made again at any time, and its OK should come as soon as possible.')+' A power cut follows, and the drive’s cache needs power. Choose the Write.',
  solved:(s,c)=>solved(c),
  answer:s=>({write:s.need==='keep'?'sync':'plain'}),
  why:s=>s.need==='keep'?'Only <kbd>Write + sync</kbd> waits until the data is on the disk. A direct write can still be in the drive’s cache.'
   :'A <kbd>Plain write</kbd> returns from memory. Losing the preview costs little, so waiting for the drive buys nothing.',
  real:'Decide for each kind of data what an OK has to promise, and pay the wait only where it is needed.'},
 break:{
  make(r){const write=pick(r,['plain','direct']);return {task:'break',write,event:'none',show:['event']}},
  q:s=>'A program got OK for a '+(s.write==='plain'?'plain write.':'direct write, and the drive’s cache needs power.')+' Choose what happens After OK so that the data is lost.',
  solved:(s,c)=>!sim(c).safe,
  answer:()=>({event:'power'}),
  why:s=>'A <kbd>Power cut</kbd> wipes '+(s.write==='plain'?'memory':'the drive’s cache')+'. A crash of the program alone does not take back data it has already handed over.',
  real:'Test durability by cutting power, not only by killing the program.'},
};
export const figures={cut:{write:'plain',event:'power',show:['write']}};
export const button='Write the data';
export const settings=s=>shown([
 choices('write','Write',{plain:'Plain write',direct:'Direct write',sync:'Write + sync'}),
 choices('event','After OK',{none:'Nothing',power:'Power cut',crash:'Program crashes'})
],s);
export function timeline(g,c){
 const r=sim(c);
 const z={program:5,memory:1.8,cache:-1.4,disk:-4.7},stop={plain:'memory',direct:'cache',sync:'disk'}[c.write];
 g.label('Wait',2.9,0,6.6);g.label('Memory',-3,0,z.memory);g.label('Drive cache',-3,0,z.cache);g.label('Disk',-3,0,z.disk);
 const mem=g.slab(0,z.memory,3,1.9,C.lilac,.25),cache=g.slab(0,z.cache,3,1.9,C.pale,.25);
 const disk=database(g,0,z.disk,C.steel,{r:1.4,step:.2});
 const me=g.person(0,z.program,C.cyan);
 const sheet=page(g,1,1,z.program,C.gold,{w:1.1,h:1.2,ink:C.dark});
 const top={memory:.9,cache:.9,disk:1.2};
 const to=(where,a)=>place(g,sheet,0,top[where],z[where],a);
 const ok=c.task?tasks[c.task].solved(c,c):r.safe;
 return steps(r,ok,'The program wants its data saved. Watch where the data is when it hears OK.',[
  a=>{
   to(stop,a);me.m.color.set(C.green);for(let k=0;k<r.wait;k++){const t=brick(g,2.1+k*.8,.25,z.program,.65,.5,.8,C.gold);if(a)g.hop(t)}
   if(a)g.hop(me);
   return c.write==='plain'?'OK comes back as soon as the data is in memory.':c.write==='direct'?'A direct write skips memory. OK comes when the drive has the data in its cache.'
    :'Sync waits until the data is on the disk itself. OK comes last.';
  },
  a=>{
   if(c.event==='power'){
    [mem,cache].forEach(o=>o.m.color.set(C.down));cross(g,2.4,.8,-1.4,1.3);cross(g,2.4,.8,1.8,1.3);
    if(!r.safe){sheet.m.color.set(C.red);sheet.rotation.x=-1.4;sheet.position.y=.4}
    if(a){g.shake(mem);g.shake(cache)}
    return 'The power is cut. Memory and the drive’s cache are wiped.';
   }
   if(c.event==='crash'){me.m.color.set(C.red);cross(g,0,2.3,z.program,1.1);if(a)g.shake(me);return 'The program crashes. What it handed over stays where it was.'}
   return 'Nothing goes wrong.';
  },
  a=>{
   if(c.need==='fast'&&c.write==='plain'&&!r.safe)return 'The OK came soonest. The preview is lost in the cut, and can simply be made again.';
   if(!r.safe)return 'The program was told OK, but the data is gone.';
   to('disk',a);disk.m.color.set(C.green);
   if(c.write==='sync')return 'The data is on the disk already and survives.';
   return (c.write==='plain'?'The system':'The drive')+' writes it to the disk a moment later. The data is safe.';
  },
 ],1300);
}
export const miss={
 fix:(s,c)=>solved(c)?'':s.need==='fast'?'The preview can be made again, so waiting for the drive bought no useful safety and made the OK come later.'
  :c.write==='plain'?'The OK only meant the data had reached memory, and a power cut wipes memory.':'Skipping memory is not the same as reaching the disk. The data was still in the drive’s cache.',
 break:(s,c)=>sim(c).safe?(c.event==='crash'?'Only the program died. The data was already handed over and was still written to disk.':'Nothing failed, so the data reached the disk a moment later.'):'',
};
