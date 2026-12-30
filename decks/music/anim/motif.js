// A motif as an object: one block per note (x = time, width = duration, height on the board = pitch), held together by a body and a contour.
// view: {notes: [[pitch or null, beats], ...], statements: [[operation, ...], ...], gap, lead, grid, beat, inst, names}
// Every note keeps its identity through the operations. So a flip looks like a flip and a reversal like a reversal.
import {midi,spell,clamp,mix,ease,viewAt} from '../../../cards/player.js';

const LEFT=14,RIGHT=346,THICK=22,EDGE=8,TAIL=.35;
const mod=(a,n)=>(a%n+n)%n;

// A pitch is p, its MIDI number, and l, its letter counted in white keys. Both are needed: C sharp and D flat share only p.
const natural=l=>midi('CDEFGAB'[mod(l,7)]+Math.floor(l/7));
const read=name=>({p:midi(name),l:+name.slice(-1)*7+'CDEFGAB'.indexOf(name[0])});
function write({p,l}){
 while(p-natural(l)>1)l++;
 while(p-natural(l)<-1)l--;
 return 'CDEFGAB'[mod(l,7)]+['b','','#'][p-natural(l)+1]+Math.floor(l/7);
}
// 'C major' -> the MIDI number that a letter has in that key
function scale(key){
 const [tonic,mode]=key.split(' '),{p,l}=read(tonic+'4'),steps={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]}[mode];
 if(!steps)throw new Error('not a key: '+key);
 return x=>p+12*Math.floor((x-l)/7)+steps[mod(x-l,7)];
}
const each=(notes,f)=>notes.map(n=>n.p==null?n:{...n,...f(n)});
const OPS={
 up(notes,s){
  // All letters move equally far, so the intervals keep their names. Of the ways to do that, take the one with the fewest accidentals.
  const usual=Math.sign(s)*(Math.floor(Math.abs(s)/12)*7+[0,1,1,2,2,3,3,4,5,5,6,6][Math.abs(s)%12]);
  const by=k=>each(notes,n=>({p:n.p+s,l:n.l+k})),cost=k=>by(k).reduce((a,n)=>a+(n.p==null?0:Math.abs(n.p-natural(n.l))**2),0);
  return by([usual,usual-1,usual+1].reduce((a,b)=>cost(b)<cost(a)?b:a));
 },
 step(notes,k,key){const at=scale(key);return each(notes,n=>({l:n.l+k,p:at(n.l+k)+n.p-at(n.l)}))},
 invert(notes,key){
  const first=notes.find(n=>n.p!=null),at=key&&scale(key);
  return each(notes,n=>{const l=2*first.l-n.l;return {l,p:key?at(l)-(n.p-at(n.l)):2*first.p-n.p}});
 },
 reverse:notes=>[...notes].reverse(),
 'reverse-pitches':notes=>[...notes].reverse().map((n,i)=>({...n,beats:notes[i].beats})),
 stretch:(notes,by)=>notes.map(n=>({...n,beats:n.beats*by})),
 keep:(notes,from,to)=>notes.slice(from,to),
 change:(notes,i,name,beats)=>notes.map((n,k)=>k===i?{id:n.id,...pitch(name),beats}:n),
  // The same addition in another option is the same note. A different one must not turn into it.
 add(notes,i,name,beats){
  let id=`new ${i} ${name}`;while(notes.some(n=>n.id===id))id+='+';
  return [...notes.slice(0,i),{id,...pitch(name),beats},...notes.slice(i)];
 },
};
const pitch=name=>name==null?{p:null}:read(name);
export function transform(notes,ops){
 return ops.reduce((list,[op,...args])=>{
  if(!OPS[op])throw new Error('no such operation: '+op);
  if(op==='change'&&!list[args[0]]||op==='add'&&args[0]>list.length||op==='keep'&&(args[1]>list.length||args[0]>=args[1]))throw new Error('no such note: '+[op,...args]);
  return OPS[op](list,...args)},
  notes.map(([name,beats],id)=>({id,...pitch(name),beats}))).map(n=>n.p==null?n:{...n,name:write(n)});
}
// The notes that sound, each with its statement and the beat it starts on, and the beats until the last one ends
function lay({notes,statements=[[]],gap=0,lead=0,grid}){
 const out=[];let b=lead,total=0;
 statements.forEach((ops,s)=>{
  if(s)b+=gap;
  for(const n of transform(notes,ops)){
   if(n.p!=null){out.push({...n,s,at:b});total=b+n.beats}
   b+=n.beats}
 });
 return {blocks:out,total:grid?Math.ceil(total/grid-1e-6)*grid:total};
}
// All options share one scale. Otherwise a stretched motif would fill the same width as before.
function board(view){
 const all=(view.spec?view.spec.options.map((_,i)=>viewAt(view.spec,i)):[view]).map(lay),p=all.flatMap(x=>x.blocks.map(n=>n.p));
 const low=Math.min(...p),high=Math.max(...p),step=clamp(150/Math.max(high-low,1),7,13),top=view.grid?26:0;
 return {top,H:top+(high-low)*step+THICK+2*EDGE+10+(view.grid?24:0),beats:Math.max(...all.map(x=>x.total)),y:v=>top+EDGE+5+THICK/2+(high-v)*step};
}
// The notes that the view has changed, as they were: in the first option if that is the plain motif, or in the motif itself.
// A sequence begins with its original, so it needs none.
function origin(view){
 const plain=v=>(v.statements||[[]]).every(ops=>!ops.length),first=view.spec&&viewAt(view.spec,0),single=(view.statements||[[]]).length===1;
 const from=first&&plain(first)&&!first.lead?first:single?{...view,statements:[[]],lead:0}:null;
 if(!from)return null;
 const key=n=>[n.p,n.at,n.beats].join(),now=new Set(lay(view).blocks.map(key)),out=[];
 // neighbours stay joined, others stand alone
 lay(from).blocks.forEach((n,i,all)=>{if(!now.has(key(n)))out.push({...n,s:i&&all[i-1].s===n.s&&!now.has(key(all[i-1]))?out.at(-1).s:i})});
 return out.length?out:null;
}
let count=0;

export const motif={
 morph:.9,
 height:view=>board(view).H,
 score(view){
  const {blocks,total}=lay(view),beat=view.beat||.45,notes=blocks.map(n=>({t:n.at*beat,d:n.beats*beat-.03,p:n.p}));
  if(view.grid)for(let b=0;b<total;b++)notes.push(b%view.grid?{t:b*beat,d:.05,hit:'tick'}:{t:b*beat,d:.1,hit:'high',g:.5});
  return {inst:view.inst||'piano',end:total*beat+TAIL,notes};
 },
 draw(K,view,score,before){
  const beat=view.beat||.45,{top,beats,y}=board(view),now=lay(view),was=before?lay(before):now;
  const X=b=>mix(LEFT,RIGHT,b/beats),color=s=>[K.C.blue,K.C.purple,K.C.cyan,K.C.pink][s%4];
  const place=n=>({x:X(n.at)+1,w:X(n.at+n.beats)-X(n.at)-2,y:y(n.p),name:n.name});
  // One item for each note of the two pictures. A copy that is new comes out of the same note in an earlier statement, one that goes returns into it.
  const same=n=>x=>x.s===n.s&&x.id===n.id,twin=(list,n)=>list.findLast(x=>x.s<n.s&&x.id===n.id)||n;
  const items=now.blocks.map(n=>{const a=was.blocks.find(same(n));return {n,a:place(a||twin(was.blocks,n)),b:place(n),from:a?1:0,to:1}});
  for(const n of was.blocks)if(!now.blocks.some(same(n)))items.push({n,a:place(n),b:place(twin(now.blocks,n)),from:1,to:0});
  const order=list=>list.map(n=>items.find(i=>i.n.s===n.s&&i.n.id===n.id));
  // A reversed statement turns over like a page: its blocks get narrow on the way, so that they do not climb over each other.
  const stays=items.filter(i=>i.from&&i.to);
  for(const i of stays)i.turns=stays.some(j=>j.n.s===i.n.s&&(i.a.x-j.a.x)*(i.b.x-j.b.x)<0);

  const lines=[];
  if(view.grid)for(let b=0;b<=beats;b++){
   const bar=b%view.grid===0,on=x=>b<=x.total?1:0,g=K.add('g');
   K.add('line',{x1:X(b),x2:X(b),y1:bar?top-18:top+4,y2:K.H-26,stroke:K.line,'stroke-width':bar?2:1,...bar?{}:{'stroke-dasharray':'2 5'}},null,g);
   lines.push({e:g,a:on(was),b:on(now)});
   if(b===beats)break;
   const row=K.add('g'),within=x=>b<x.total?1:0,number=X(1)-X(0)>14&&K.text(b%view.grid+1,(X(b)+X(b+1))/2,K.H-12,{'font-size':12,'font-weight':bar?800:600},row);
   if(number)number.setAttribute('x',X(b)+6);
   if(bar&&X(view.grid)-X(0)>44)K.text('Bar '+(b/view.grid+1),X(b)+6,top-12,{'font-size':12,'text-anchor':'start',fill:K.soft},row);
   lines.push({e:row,a:within(was),b:within(now),number,at:b*beat});
  }
  // the outline of what was there: a wide shape with a narrower one cut out of it, clear of the blocks that sound now
  const ghosts=[before&&origin(before),origin(view)].map((list,k)=>{
   if(!list)return;
   const id='ghost'+ ++count,m=K.add('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:360,height:K.H}),old=list.map(n=>({...place(n),s:n.s}));
   solid(K,m,'#fff',2)(old);solid(K,m,'#000',-1)(old);
   return {k,clear:solid(K,m,'#000',2),e:K.add('rect',{x:0,y:0,width:360,height:K.H,fill:K.soft,mask:`url(#${id})`})}}).filter(Boolean);
  const shapes=[was,now].map((x,k)=>{
   const g=K.add('g'),list=order(x.blocks);
   return {g,k,part:[...new Set(x.blocks.map(n=>n.s))].map(s=>({list:list.filter(i=>i.n.s===s),put:solid(K,K.add('g',{opacity:.24},null,g),color(s),EDGE)}))}});
  const wipe=K.wipe(),dim=K.add('g',{opacity:.35}),names=K.add('g'),lit=K.add('g',{'clip-path':wipe.clip});
  for(const i of items){
   i.boxes=[dim,lit].map(g=>K.add('rect',{fill:color(i.n.s)},null,g));
   i.words=view.names===false?[]:[[names,K.ink],[lit,'#fff']].map(([g,fill])=>K.text('',0,0,{'font-size':12,'font-weight':700,fill},g));
  }
  return (t,u)=>{
   wipe.to(t>=score.end-TAIL?360:t>0?X(t/beat):0);
   for(const l of lines){
    l.e.setAttribute('opacity',mix(l.a,l.b,u));
    if(l.number)l.number.setAttribute('fill',t>0&&t>=l.at&&t<l.at+beat?'var(--lever-ink)':K.soft);
   }
   for(const i of items){
    const {a,b}=i,open=i.turns?Math.max(.1,Math.abs(1-2*u)):1,w=mix(a.w,b.w,u)*open,x=mix(a.x+a.w/2,b.x+b.w/2,u)-w/2,cy=mix(a.y,b.y,u);
    const since=t-i.n.at*beat,h=THICK+(t>0&&since>=0&&i.to?7*ease(since/.05)*Math.exp(-since*5):0);
    i.now={x,w,y:cy,s:i.n.s};
    for(const e of i.boxes)K.set(e,{x,y:cy-h/2,width:w,height:h,rx:Math.min(7,w/2),opacity:mix(i.from,i.to,u)});
    const name=spell((u<.5?a:b).name),fits=w>=name.length*7.5+2;
    for(const e of i.words){e.textContent=name;K.set(e,{x:x+w/2,y:cy+.5,opacity:fits?mix(i.from,i.to,u)*(a.name===b.name&&!i.turns?1:Math.abs(1-2*u)):0})}
   }
   for(const {g,part,k} of shapes){g.setAttribute('opacity',k?u:1-u);for(const {list,put} of part)put(list.map(i=>i.now))}
   for(const {k,clear,e} of ghosts){e.setAttribute('opacity',.7*(k?u:1-u));clear(items.filter(i=>k?i.to:i.from).map((i,s)=>({...i.now,s})))}
  };
 },
};
// The body that holds the blocks together: a wide line along each block and a thinner one that bends from block to block.
// Returns a function that puts it around a list of blocks. A new statement starts a new body.
function solid(K,parent,stroke,edge){
 const [wide,thin]=[THICK+edge,THICK/2+edge].map(w=>K.add('path',{fill:'none',stroke,'stroke-width':w,'stroke-linejoin':'round','stroke-linecap':'round'},null,parent));
 return list=>{
  let blocks='',bends='';
  list.forEach((n,i)=>{
   const in_=Math.min(7,n.w/2),a=n.x+in_,b=n.x+n.w-in_,last=list[i-1];
   blocks+=`M${a} ${n.y}L${b} ${n.y}`;
   if(last&&last.s===n.s){const from=last.x+last.w/2,to=n.x+n.w/2,mid=(last.x+last.w+n.x)/2;bends+=`M${from} ${last.y}C${mid} ${last.y} ${mid} ${n.y} ${to} ${n.y}`}
  });
  wide.setAttribute('d',blocks);thin.setAttribute('d',bends);
 };
}
