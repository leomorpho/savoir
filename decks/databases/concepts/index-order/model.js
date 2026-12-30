import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick} from '../../../../cards/parts.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,narrow=a===1&&b===0||a===0&&b===1||a===2&&b===2;
 return {ok:narrow,text:narrow?'One contiguous narrow range':'Matches scattered under leading values',narrow};
}
const spec={"controls": [["Index order", ["time then group", "group then time", "ID then time"]], ["Search", ["group and time", "time across groups", "ID and time"]]], "button": "Run", "real": "Choose column order from actual equality and range filters, rather than the order of words in the query."};
spec.tasks={fix:{q:s=>`Narrow the search to one contiguous range for ${s.v===0?"one group in a time range":"one ID in a time range"}.`,ok:(r,c)=>{const s=c;return c.b===(s.v===0?0:2)&&c.a===(s.v===0?1:2)},why:s=>`Put the equality column first, then the range column. Reversing them spreads groups across the time range.`},break:{q:s=>s.v===0?`Make a search inspect the whole example index despite containing both requested columns. Search one group and a time range; lead with time.`:`Make a search inspect the whole example index. Search one group and a time range, using an index that leads with ID.`,ok:(r,c)=>{const s=c;return c.b===0&&c.a===(s.v===0?0:2)},why:s=>`The wanted group is not a leading equality prefix. Its matches are scattered in the selected ordering.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
// ---scene
// Each book is one index entry: height = time, colour = group (a white band marks an ID). The frame is the reader.
const COL=[C.purple,C.cyan,C.brown],X=i=>-4.3+i*.78,SZ=-1.6,WZ=1.7;
function book(k,x,z,g,t,id){
 const h=.5+t*.42,o=brick(k,x,.16+h/2,z,.56,h,.9,COL[g]);
 if(id)k.box(o,.6,.14,.94,.03,k.mat(C.white),0,h/2-.14,0);
 return o;
}
// the order of the shelf, and which places match the search
function sorted(a,b){
 const books=Array.from({length:12},(_,i)=>a===0?{g:i%3,t:Math.floor(i/3)}:{g:Math.floor(i/4),t:i%4});
 const has=a===0?b<2:a===1?b<2:b>0;                  // does this index hold the searched column?
 const match=has?books.map((e,i)=>(b===1?e.t===3:e.g===1&&e.t>0)?i:-1).filter(i=>i>=0):[1,6,10];
 if(!has)match.forEach((i,n)=>books[i]={g:1,t:b===1?3:n+1});
 return {books,match};
}
function draw(k,c){
 const {books,match}=sorted(c.a,c.b),id=c.a===2;
 brick(k,0,.08,SZ,9.6,.16,1.2,C.mute);
 const shelf=books.map((e,i)=>book(k,X(i),SZ,e.g,e.t,id||c.b===2&&match.includes(i)));
 (c.b===1?[[0,3],[1,3],[2,3]]:[[1,1],[1,2],[1,3]]).forEach(([g,t],n)=>book(k,-.8+n*.75,WZ,g,t,c.b===2));
 k.label('sorted index',-3.6,2.9,SZ,'');k.label('wanted',-2.2,.5,WZ,'');k.label('taller = later',2.9,.5,WZ,'');
 return {shelf,match};
}
async function act(k,c,{shelf,match}){
 const r=simulate(c);
 const frame=k.group(X(r.narrow?match[0]:0),0,SZ);
 for(const d of [-.4,.4])k.box(frame,.09,2.4,1.1,.03,k.mat(C.dark),d,1.2,0);
 const read=async i=>{
  await k.move(frame,[X(i),0,SZ],r.narrow?300:170);
  const hit=match.includes(i);k.tint(shelf[i].m,hit?C.green:C.gold);
  if(hit)k.move(shelf[i],[X(i),shelf[i].position.y+.4,SZ+.55],250);
 };
 if(r.narrow){await k.wait(400);for(const i of match)await read(i);await k.wait(500)}
 else for(let i=0;i<12;i++)await read(i);
 await k.wait(400);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{const t=s.v===0?0:2,who=s.v===0?'group':'ID';
  if(c.b!==t)return (simulate(c).narrow?'That gave one narrow range, but for a different search. ':'You ran a different search. ')+'The question asks about one '+who+' in a time range.';
  if(c.a===0)return 'Time comes first, so entries for the one '+who+' are spread all through the time range, mixed with all the others.';
  return 'This index has no '+(s.v===0?'group':'ID')+' in front to jump to, so the wanted entries stay scattered under '+(c.a===1?'the groups.':'the IDs.')},
 break:(s,c)=>{
  if(c.b!==0)return (simulate(c).narrow?'This search got one narrow range, so nothing broke. ':'This is a different search. ')+'The question asks to search one group and a time range.';
  if(c.a===1)return 'With group first, the search went straight to the group and read one narrow range. The failure did not happen.';
  if(c.a===2)return 'The matches were scattered, but this index does not even hold the group. The question asks you to lead with time.';
  return 'The matches were scattered, but this index leads with time. This round asks you to lead with ID.'},
};
