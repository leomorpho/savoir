// Which files a one-day report has to open. 18 orders of three days sit in six files, and each file notes its date range.
// split: 'mixed' each file holds every day, 'customer' one file per customer (who buys every day), 'date' one day per file.
import {C} from '../../../../cards/stage.js';
export function scan(c){
 const day=c.day??1;
 const files=[0,1,2,3,4,5].map(i=>({days:c.split==='date'?[i%3]:[0,1,2]}));
 const opens=files.map(f=>f.days.includes(day)),n=opens.filter(Boolean).length;
 return {files,opens,n,every:n===6};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const DAYS=['Monday','Tuesday','Wednesday'];
export const tasks={
 fix:{
  make(r){return {task:'fix',day:pick(r,[0,1,2]),split:pick(r,['mixed','customer']),show:['split']}},
  q:s=>'A report asks for all orders of '+DAYS[s.day]+'. Every file notes its date range. Split the orders so that the report opens few files.',
  solved:(s,c)=>scan(c).n<=2,
  answer:()=>({split:'date'}),
  why:()=>'With <kbd>Split</kbd> at <kbd>By date</kbd>, each file holds one day, so its date range rules it in or out without opening it.',
  real:'Files or partitions grouped by the usual filter let a query engine skip most of them.'},
 break:{
  make(r){return {task:'break',day:pick(r,[0,1,2]),split:'date',show:['split']}},
  q:s=>'Keep the orders grouped in some way, and still make the '+DAYS[s.day]+' report open every file.',
  solved:(s,c)=>c.split==='customer',
  answer:()=>({split:'customer'}),
  why:()=>'With <kbd>Split</kbd> at <kbd>By buyer</kbd>, each file is neatly grouped, but every buyer ordered on every day, so no date range rules a file out.',
  real:'Grouping helps only the filter it was made for. A layout for lookups by customer does nothing for a filter by date.'},
};
export const figures={group:{split:'mixed',day:1,show:['split']}};
export const button='Run the query';
import {steps,choices,shown} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('split','Split',{mixed:'Mixed',customer:'By buyer',date:'By date'})],s);

// Back: six files of three orders, coloured by day. Front: the reader, and the files it opens.
export function timeline(g,c){
 const r=scan(c),day=c.day??1,COL=[C.purple,C.cyan,C.pink],BUYER=[C.brown,C.steel,C.wood,C.night,C.blush,C.dark];
 ['Mon','Tue','Wed'].forEach((name,i)=>{
  g.slab(-3.3+i*2.7,-6.6,.6,.6,COL[i],.25);g.label(name,-2.4+i*2.7,.2,-6.6);
 });
 const boxes=r.files.map((f,i)=>{
  const o=g.group(-2.8+(i%3)*2.8,0,-4+Math.floor(i/3)*2.7),floor=g.mat(C.grey);
  g.box(o,1.9,.3,1.3,.1,floor,0,.15,0);o.floor=floor;
  o.sheets=[0,1,2].map(k=>{
   const d=c.split==='date'?f.days[0]:k,s=page(g,(k-1)*.56,.75,-.1,COL[d],{w:.46,h:.8,ink:C.dark});o.add(s);s.day=d;return s;
  });
  if(c.split==='customer'){const who=g.person(-1.3,.2,BUYER[i]);who.scale.setScalar(.55);o.add(who)}
  return o;
 });
 const reader=g.person(-3.6,4.6,C.blue);
 g.label(DAYS[day]+' report',-2.4,0,7.3);
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.n<=2,'The report wants '+DAYS[day]+'’s orders. Watch which files it opens.',[
  a=>{
   boxes.forEach((o,i)=>{if(!r.opens[i]){o.floor.color.set(C.off);if(a)g.shake(o)}});
   return r.every?'Every file spans all three days, so none can be ruled out.':'The date ranges rule out four files. They stay shut.';
  },
  a=>{
   boxes.filter((o,i)=>r.opens[i]).forEach((o,i)=>{
    const to=[-1.2+(i%2)*2.8,0,1.5+Math.floor(i/2)*1.8];
    if(a)g.move(o,to,420,.7);else o.position.set(...to);
    o.sheets.forEach(s=>{if(s.day!==day)s.m.color.set(C.grey)});
   });
   return r.every?'All six are opened. The grey orders were read for nothing.':'Only two files are opened.';
  },
  a=>{
   reader.m.color.set(r.n<=2?C.green:C.red);if(a)g.shake(reader);
   if(r.n<=2)return 'Grouped by date, the report skips what it does not need.';
   return c.split==='customer'?'Grouping by buyer does not help a report about one day.':'Mixed files make a one-day report read everything.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>({mixed:'Every file holds all three days, so its date range covers the whole period and rules nothing out.',
  customer:'Each buyer ordered on every day, so every file spans all three days and the report must open them all.'})[c.split]||'',
 break:(s,c)=>c.split==='date'?'With one day per file, the date ranges skip four files. Think of a grouping that puts every day in each file.'
  :'Every file is opened, but these orders are not grouped at all. The question asks for some grouping.',
};
