// A job writes new files for two regions, one after the other, while a reader is reading the table.
// rule: 'folder' the reader takes the newest file of each region that it sees; 'delete' it follows the published list and
// old files go as soon as a new list is out; 'keep' it follows the list and old files stay for a while.
import {C} from '../../../../cards/stage.js';
export function read(c){
 const mixed=c.rule==='folder',gone=c.rule==='delete';
 return {mixed,gone,fine:c.rule==='keep'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const PAIRS={ew:['East','West'],ns:['North','South'],ab:['Shoes','Hats']};
const names=c=>PAIRS[c.pair||'ew'];
const told=s=>'A job replaces the '+names(s)[0]+' and '+names(s)[1]+' files, one after the other, while a report reads both.';
export const tasks={
 fix:{
  make(r){return {task:'fix',pair:pick(r,Object.keys(PAIRS)),rule:pick(r,['folder','delete']),show:['rule']}},
  q:s=>told(s)+' Choose the rule, so that the report reads two files of one version.',
  solved:(s,c)=>read(c).fine,
  answer:()=>({rule:'keep'}),
  why:()=>'With <kbd>Rule</kbd> at <kbd>List, keep</kbd>, the report follows one published set of files, and they stay until it is done.',
  real:'Table formats publish a new snapshot in one step and remove old files only after a retention period.'},
 break:{
  make(r){const aim=pick(r,['mix','gone']);return {task:'break',aim,pair:pick(r,Object.keys(PAIRS)),rule:'keep',show:['rule']}},
  q:s=>told(s)+(s.aim==='mix'?' Make the report add an old file to a new one.':' Make the report pick the right files and still fail to find one.'),
  solved:(s,c)=>s.aim==='mix'?read(c).mixed:read(c).gone,
  answer:s=>({rule:s.aim==='mix'?'folder':'delete'}),
  why:s=>s.aim==='mix'?'With <kbd>Rule</kbd> at <kbd>Folder</kbd>, the report takes whatever is newest, and halfway through the job only one region is new.'
   :'With <kbd>Rule</kbd> at <kbd>List, delete</kbd>, a file the report noted from the old list is removed before it is read.',
  real:'A saved list is only as good as the files it names. Keep both for as long as you promise to reproduce old results.'},
};
export const figures={mix:{pair:'ew',rule:'folder',show:['rule']}};
export const button='Start the update';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
export const settings=s=>shown([choices('rule','Rule',{folder:'Folder','delete':'List, delete',keep:'List, keep'})],s);

// Back: the old files. Behind the board in the middle: the new ones. The list board points at two files. Front: the reader.
export function timeline(g,c){
 const r=read(c),[A,B]=names(c),X=[-2.2,2.2],OLD=-5.4,NEW=-2.4,LIST=1.2,HAND=5.2;
 const file=(x,z,col,y=1.05)=>page(g,x,y,z,col,{w:1.25,h:1.5,ink:C.dark});
 for(const i of [0,1]){
  g.slab(X[i],OLD,2.2,1.3,C.pale,.3);g.slab(X[i],NEW,2.2,1.3,C.pale,.3);
  g.label([A,B][i],X[i],2.7,OLD);
 }
 const old=X.map(x=>file(x,OLD,C.purple));
 g.slab(0,LIST,2.2,1.2,C.wood,.45);
 g.label('List',-2.3,0,LIST);
 // the list points at the two files it names
 let links=[];
 const point=z=>{links.forEach(l=>g.remove(l));links=X.map(x=>g.link([x*.35,LIST-.4],[x,z+.7],C.blue,.2))};
 point(OLD);
 const writer=g.person(3.9,.4,C.blue);
 const reader=g.person(0,HAND+1.2,C.steel);
 g.label('Report',-2.9,0,HAND+1.2);
 const fresh=[];
 const write=(i,a)=>{const f=file(X[i],NEW,C.cyan);fresh[i]=f;if(a){f.position.set(3.9,1.4,.4);g.move(f,[X[i],1.05,NEW],420,.8)}place(g,writer,X[i]+(i?1.55:-1.55),0,NEW+.4,a)};
 const take=(src,i,a)=>{const f=file(src.position.x,src.position.z,src===old[i]?C.purple:C.cyan);place(g,f,i?1.3:-1.3,1,HAND,a);return f};
 let got=[];
 const folder=c.rule==='folder';
 const task=tasks[c.task];
 return steps(r,task?task.solved(c,c):r.fine,'A job writes new files, one at a time. Watch what the report picks up.',[
  a=>{write(0,a);return 'The new '+A+' file is done. The list still names the old pair.'},
  a=>{
   got=[take(folder?fresh[0]:old[0],0,a)];
   return folder?'The report takes the newest it sees: new '+A+', old '+B+'.':'The report follows the list: old '+A+', then old '+B+'.';
  },
  a=>{
   write(1,a);point(NEW);
   if(r.gone){old.forEach(o=>g.remove(o));X.forEach(x=>cross(g,x,.6,OLD,1.1));return 'The new list is published, and the old files are deleted.'}
   return 'The new list is published in one step.';
  },
  a=>{
   place(g,writer,3.9,0,.4,a);
   if(r.gone){reader.m.color.set(C.red);cross(g,1.3,1,HAND,1.3);return 'The old '+B+' file is gone, so the report fails.'}
   got.push(take(old[1],1,a));
   if(r.mixed){reader.m.color.set(C.red);return 'New '+A+' plus old '+B+': a table that never existed.'}
   reader.m.color.set(C.green);
   return 'Two old files: one whole version.';
  },
 ],1600);
}
export const miss={
 fix:(s,c)=>({folder:'Reading the folder, the report saw one new file and one old one, and added them into a total that never existed.',
  'delete':'The list kept the report on one version, but the old files were deleted while it was still reading them.'})[c.rule]||'',
 break:(s,c)=>s.aim==='mix'?'The report followed the published list, so both of its files belong to the same version.'
  :c.rule==='folder'?'This report picks from the folder, so it mixes versions. The question asks for the right files, then a missing one.':'The old files were kept, so every file the report noted was still there when it read it.',
};
