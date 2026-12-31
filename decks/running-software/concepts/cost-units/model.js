// A bill follows what is charged: rent, each file moved, packing, and reading back.
// files: 8 'tiny' files or 2 'big' ones, the same data. plan: 'stay' on the hot shelf | 'cold' move each | 'pack' into one, then move.
// reads: the files are read back often.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {brick} from '../../../../cards/parts.js';
export const COUNT={tiny:8,big:2},HOT=6,COLD=2,PACK=2,READ=4;   // coins a month, or once
export function sim({files,plan,reads}){
 const moved=plan==='stay'?0:plan==='pack'?1:COUNT[files];
 const packing=plan==='pack'?PACK:0,rent=plan==='stay'?HOT:COLD,back=reads&&plan!=='stay'?READ:0;
 return {moved,packing,rent,back,bill:moved+packing+rent+back};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const at=(s,c)=>({...c,...s.preset});
const best=k=>['stay','cold','pack'].reduce((a,p)=>sim({...k,plan:p}).bill<sim({...k,plan:a}).bill?p:a,'stay');
const CASES={tiny:{files:'tiny',reads:false},big:{files:'big',reads:false},read:{files:'big',reads:true}};
export const tasks={
 fix:{
  make(r){const kind=pick(r,['tiny','big','read']),preset={...CASES[kind],kind};
   return {...preset,preset,task:'fix',plan:kind==='big'?'stay':'cold',show:['plan']}},
  q:s=>({tiny:'8 tiny log files are kept but never read.',big:'2 big video files are kept but never read.',read:'2 big files are read back again and again.'})[s.kind]+' Cold rent is low, but moving, reading back and packing cost coins. Get the lowest bill.',
  solved:(s,c)=>{const k=at(s,c);return k.plan===best(k)},
  answer:s=>({plan:best(s.preset)}),
  why:s=>s.kind==='tiny'?'The fee is charged per file. Packing the eight into one pays it once, which beats both moving each and staying.'
   :s.kind==='big'?'Two files mean only two fees, so moving them saves rent. Packing would cost more than it saves.'
   :'Reading from the cold shelf is charged each time. Files that are used often are cheapest where they are.',
  real:'Before a storage change, count the files, the moves and the reads, not only the bytes.'},
 break:{
  make(r){const want=pick(r,['files','reads']),preset={want,plan:'cold'};
   return {...preset,preset,task:'break',files:'big',reads:false,show:[want]}},
  q:s=>'Each file is moved to the cold shelf, where rent is a third. '+(s.want==='files'?'Nobody reads them. Make the new bill larger than the old one.':'There are 2 big files. Make the new bill larger than the old one.'),
  solved:(s,c)=>sim(at(s,c)).bill>HOT,
  answer:s=>s.want==='files'?{files:'tiny'}:{reads:true},
  why:s=>s.want==='files'?'Eight tiny files pay eight move fees. Those cost more than the rent they save.'
   :'Every read from the cold shelf is charged. The fees outweigh the rent saved.',
  real:'A lower price for one unit says nothing about the total until you count the other units.'},
};
export const figures={fees:{files:'tiny',plan:'cold',reads:false,show:['files']}};
export const button='Move the files';
export const settings=s=>shown([
 choices('plan','Files',{stay:'Stay hot',cold:'Move cold',pack:'Pack, move'}),
 choices('files','Files are',{big:'2 big',tiny:'8 tiny'}),
 toggle('reads','Read back','Never','Often'),
],s);

// The cold shelf at the back, the hot shelf before it, the two bills in front.
export function timeline(g,c){
 c={...c,...c.preset};
 const r=sim(c),n=COUNT[c.files],HZ=-1.1,CZ=-5.2,BILL=4.2;
 g.slab(.6,CZ,6.6,3,C.sky,.3);g.slab(.6,HZ,6.6,3,C.blush,.3);
 g.label('Cold',-3.9,0,CZ);g.label('Hot',-3.9,0,HZ);
 g.label('Old bill',-2,0,6.6);const now=g.label('New bill',2,0,6.6);
 const coin=(x,i)=>g.disc(x,i*.27,BILL,.72,.19,C.gold);
 for(let i=0;i<HOT;i++)coin(-2,i);
 let paid=0;
 const pay=(count,a)=>{for(let i=0;i<count;i++){const o=coin(2,paid++);if(a){const y=o.position.y;o.position.y=y+1.4;g.move(o,[2,y,BILL],300+i*60)}}};
 const spot=(i,z)=>n>2?[-1.5+i%4*1.4,z-.6+Math.floor(i/4)*1.3]:[-.7+i*2.6,z];
 const size=n>2?[.85,.6,.85]:[1.9,1.2,1.5];
 const parcels=Array.from({length:n},(_,i)=>{const [x,z]=spot(i,HZ);return brick(g,x,.3+size[1]/2,z,...size,C.wood)});
 const lift=.3+size[1]/2;
 const ok=c.task?tasks[c.task].solved(c,c):r.bill<=HOT;
 const events=[
  a=>{
   if(c.plan==='stay')return 'The files stay on the hot shelf, and nothing is charged for moving.';
   if(c.plan==='pack'){
    parcels.forEach(p=>g.remove(p));
    const box=brick(g,.6,1,HZ,2.4,1.4,1.8,C.wood);place(g,box,.6,1,CZ,a);
    pay(r.packing+r.moved,a);
    return 'Packing costs '+PACK+' coins. Moving the one pack costs 1.';
   }
   parcels.forEach((p,i)=>{const [x,z]=spot(i,CZ);place(g,p,x,lift,z,a)});
   pay(r.moved,a);
   return 'Each moved file costs 1 coin: '+n+' coins.';
  },
  a=>{
   pay(r.rent,a);
   return c.plan==='stay'?'A month of hot rent costs '+HOT+' coins.':'A month of cold rent costs only '+COLD+' coins.';
  },
 ];
 if(c.reads)events.push(a=>{
  if(c.plan==='stay')return 'Reading from the hot shelf adds nothing here.';
  pay(r.back,a);return 'Reading the files back adds '+READ+' coins.';
 });
 events.push(()=>{
  now.set('New bill',r.bill>HOT?'bad':r.bill<HOT?'green':'');
  return r.bill>HOT?'The new bill is higher, although the rent is lower.':r.bill<HOT?'The new bill is lower than the old one.':'The bill is the same as before.';
 });
 return steps(r,ok,n+(n>2?' tiny':' big')+' files. The old bill was '+HOT+' coins a month.',events,1500);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{
  const k=at(s,c),r=sim(k);
  if(k.plan==='stay')return 'Hot rent is the highest rent. Moving these files, in the right way, costs less than leaving them.';
  if(s.kind==='read')return 'Every read from the cold shelf is charged, so files used often cost more once moved.';
  if(k.plan==='cold')return 'Each of the eight tiny files pays its own move fee, and the fees outweigh the rent saved.';
  return 'Packing costs '+PACK+' coins and saves only one move fee here, so two big files are cheaper moved as they are.';
 },
 break:(s,c)=>s.want==='files'?'Two big files pay only two move fees, so the new bill is lower than the old one.':'Nobody reads the files back, so there are no read fees and the new bill is lower.',
};
