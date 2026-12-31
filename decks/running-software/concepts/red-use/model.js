// RED and USE: requests are slow. Where do they wait, and is the CPU the reason?
// n: requests arriving at once. work: what each mostly needs ('disk' reads or 'cpu' sums).
// cores, lanes: how many the CPU and the disk can serve at once. The other station is quick.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,numbers,place} from '../../../../cards/steps.js';
import {database,page} from '../../../../cards/parts.js';
export function sim({n,work,cores,lanes}){
 const cap=work==='cpu'?cores:lanes,late=Math.max(0,n-cap);
 return {cap,late,busy:work==='cpu'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>{
 const k={...c,...s.preset};
 if(k.task==='fix')Object.assign(k,{cores:c.add==='cores'?5:2,lanes:c.add==='lanes'?5:2});
 return k;
};
export const tasks={
 fix:{
  make(r){const work=pick(r,['disk','cpu']),preset={work,n:5};
   return {...preset,preset,task:'fix',add:'time',cores:2,lanes:2,show:['add']}},
  q:s=>'Five requests arrive at once and some are slow. Run it, see where they wait, and choose what to add so that none has to.',
  solved:(s,c)=>sim(at(s,c)).late===0,
  answer:s=>({add:s.preset.work==='cpu'?'cores':'lanes'}),
  why:s=>s.preset.work==='cpu'?'Here the line forms at the CPU, so only more cores shorten it.'
   :'Here the line forms at the disk while the CPU is idle, so only more disk lanes shorten it.',
  real:'A service can be slow on an idle CPU: it may wait for a disk, a lock or a free connection. Look for the line.'},
 break:{
  make(r){const want=pick(r,['idle','busy']),preset={want,cores:2,lanes:2,...(want==='idle'?{n:5}:{work:'cpu'})};
   return {...preset,preset,task:'break',...(want==='idle'?{work:'cpu'}:{n:5}),show:want==='idle'?['work']:['n']}},
  q:s=>s.want==='idle'?'Five requests arrive. Choose their work so that they wait while the CPU stays mostly idle.':'Each request does long sums. Choose how many arrive, so that both CPU cores are busy and nobody waits.',
  solved:(s,c)=>{const r=sim(at(s,c));return s.want==='idle'?r.late>0&&!r.busy:r.busy&&r.late===0},
  answer:s=>s.want==='idle'?{work:'disk'}:{n:2},
  why:s=>s.want==='idle'?'Reading work fills the two disk lanes and three requests wait. The CPU has little to do.'
   :'Two long sums keep both cores working all the time, yet nobody has to line up.',
  real:'A busy chart alone is not a fault, and a calm one is not health. Check whether work is waiting.'},
};
export const figures={rush:{n:5,work:'disk',cores:2,lanes:2,show:['n']}};
export const button='Send the requests';
export const settings=s=>shown([
 numbers('n','Requests',[2,5]),
 choices('work','Work',{disk:'Reads',cpu:'Sums'}),
 choices('add','Add',{time:'A longer timeout',cores:'CPU cores',lanes:'Disk lanes'}),
],s);

// From front to back: the requests, the CPU cores, the disk lanes, the disk.
export function timeline(g,c){
 // the round fixes some values, the learner's own setting stays
 if(c.task==='fix')c=at(c,c);
 else if(c.task==='break')c={...c,...c.preset};
 const r=sim(c),{n,work,cores,lanes}=c,MID=.8,L=-3.75,CPU=1.2,DISK=-4,DONE=5.6;
 const x=(i,count)=>MID+(i-(count-1)/2)*1.38;
 const cpuTag=g.label('CPU',L,0,CPU),diskTag=g.label('Disk',L,0,DISK);
 const result=g.label('Requests',L,0,DONE);
 database(g,MID,-5.9,C.sky,{r:1.3,step:.34});
 // a core is a chip with pins. Its middle lights up while it works
 const pins=g.mat(C.dark);
 const chips=Array.from({length:cores},(_,i)=>{
  const o=g.slab(x(i,cores),CPU,.92,1.2,C.pale,.3);
  for(const side of [-.56,.56])for(const z of [-.36,0,.36])g.box(o,.22,.08,.13,.02,pins,side,.1,z);
  return o;
 });
 const slots=Array.from({length:lanes},(_,i)=>g.slab(x(i,lanes),DISK,1.15,1.25,C.pale,.16));
 const people=Array.from({length:n},(_,i)=>{
  const p=g.person(x(i,n),DONE,C.blue),s=page(g,0,0,0,C.white,{w:.5,h:.62,ink:C.dark});
  p.add(s);s.position.set(.42,.7,.34);return p;
 });
 const go=(i,px,y,z,a)=>place(g,people[i],px,y,z,a);
 const paint=(list,col)=>list.forEach(o=>o.m.color.set(col));
 const cap=r.cap,rest=n-cap,waiting=people.slice(cap);
 // where the ones without a place stand: a line in front of the full station
 const line=(z,a)=>waiting.forEach((p,i)=>go(cap+i,x(i,rest),0,z,a));
 const first=(c.task?'Watch where the requests have to stand and wait.':'Each request needs the CPU, then the disk. Watch where they wait.');
 const ok=c.task?tasks[c.task].solved(c,c):r.late===0;
 const atCpu=work==='cpu';
 return steps(r,ok,first,[
  a=>{
   people.forEach((p,i)=>{if(!atCpu||i<cap)go(i,x(i,cores>=n||atCpu?cores:n),atCpu||i<cores?.3:0,CPU,a)});
   paint(chips.slice(0,Math.min(n,cores)),C.blue);
   if(atCpu){
    cpuTag.set('CPU full');
    if(r.late){line(3.3,a);paint(waiting,C.gold);}
    return r.late?'Long sums fill the cores, so '+rest+' requests wait.':'Long sums, and every request gets a core.';
   }
   return 'Each request needs the CPU only for a moment.';
  },
  a=>{
   for(let i=0;i<Math.min(n,cap);i++)go(i,x(i,lanes),.16,DISK,a);
   if(atCpu){
    for(let i=cap;i<Math.min(n,cap*2);i++)go(i,x(i-cap,cores),.3,CPU,a);
    diskTag.set('Disk quick');
    return 'The disk answers at once.';
   }
   paint(chips,C.pale);cpuTag.set('CPU idle');
   diskTag.set(r.late?'Disk full':'Disk');
   if(r.late){line(-1,a);paint(waiting,C.gold);}
   return r.late?'The disk reads '+lanes+' at a time, so '+rest+' requests wait.':'Every request gets a disk lane.';
  },
  a=>{
   paint(chips,C.pale);
   for(let i=0;i<Math.min(n,cap);i++){go(i,x(i,n),0,DONE,a);people[i].m.color.set(C.green)}
   waiting.forEach((p,i)=>{if(atCpu||i<lanes)go(cap+i,x(i,lanes),.16,DISK,a);else go(cap+i,x(i-lanes,rest-lanes),0,-1,a)});
   return r.late?'The first are done. The others only now get a turn.':'Every request comes straight back.';
  },
  a=>{
   waiting.forEach((p,i)=>{go(cap+i,x(cap+i,n),0,DONE,a);p.m.color.set(C.red)});
   people.slice(0,cap).forEach(p=>p.m.color.set(C.green));
   result.set(r.late?r.late+' slow':'All fast',r.late?'bad':'green');
   if(!r.late)return r.busy?'The CPU was busy and every request was fast.':'Every request was fast.';
   return atCpu?r.late+' requests were slow, waiting for a CPU core.':r.late+' requests were slow with an idle CPU. They waited for the disk.';
  },
 ],1400);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  if(c.add==='time')return 'A longer timeout only lets requests wait longer. The line stays as long as it was.';
  return c.add==='cores'?'The CPU was idle, so extra cores only sit there. The line is at the disk.':'The line is for the CPU. Extra disk lanes sit empty and change nothing.';
 },
 break:(s,c)=>s.want==='idle'?'With long sums the CPU is busy, not idle. The line has to form somewhere else.':'Five requests for two cores means three of them wait in line.',
};
