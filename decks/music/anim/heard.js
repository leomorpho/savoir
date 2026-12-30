// What was heard, drawn from its notes: one bar per note, time to the right, higher is higher. Used on the back of listening
// exercises (reveal.js), which works out the settings below; it is not a kind for lessons.
// view: {notes, root, dur, gap, pause, inst}  the clip as it was played, notes as semitones from the root
//   low, high   the range to show, the same for both options, so that they can be compared
//   other       the notes of the other option: where they differ, a dashed outline shows them
//   look        'pair' two notes and their distance, 'stack' one chord and its gaps, 'line' one note after another, 'chords'
//   names       words inside the bars, one list per event · tops, feet: words above and below each event
//   title       [name, size] of a pair · head: how many events at the start only set the key · gaps: show steps between notes
//   homes       [[from event, to event, pitch]]: a dashed line at the home note
import {clamp,mix} from '../../../cards/player.js';

const LEFT=16,RIGHT=344,WIDE=236,THICK=15;
const times=v=>{let t=0;return v.notes.map((e,i)=>{const at=t;t+=v.dur+v.gap+(v.pause===i+1?.65:0);return at})};
const size=v=>{
 const r=v.high-v.low,close=Math.min(9,...v.notes.concat(v.other||[]).filter(e=>e.length>1).map(e=>Math.min(...e.slice(1).map((x,i)=>x-e[i]))));
 const step=clamp((v.look==='chords'?150:170)/Math.max(r,1),4.6,15),top=v.look==='pair'?Math.max(13,v.down?0:54-v.near*step):v.tops||v.head?30:12,foot=v.look==='pair'&&v.down?Math.max(13,54-v.near*step):v.feet?28:12;
 return {step,top,foot,thick:close===9?THICK:clamp(close*step-2,5,THICK),height:top+foot+r*step+THICK};
};
export const heard={
 morph:.35,
 height:v=>size(v).height,
 score(v){
  const at=times(v),most=Math.max(...v.notes.map(e=>e.length));
  // the player turns the whole score down for its fullest chord, core.js turns each chord down for itself: this evens it out
  return {inst:v.inst,end:at.at(-1)+v.dur+.35,notes:v.notes.flatMap((e,i)=>e.map(x=>({t:at[i],d:v.dur,p:v.root+x,g:Math.sqrt(most/e.length)})))};
 },
 draw(K,v,score,before){
  const at=times(v),total=at.at(-1)+v.dur,{step,top,thick}=size(v),n=v.notes.length,side=v.notes.length===1,right=side?WIDE:RIGHT;
  const beside=v.look==='stack'&&thick<14,left=beside?48:LEFT;   // bars too thin for their names have them on the left
  const X=t=>mix(left,right,t/total),Y=x=>top+THICK/2+(v.high-x)*step,C=K.C,head=v.head||0;
  const from=before&&before.notes.length===n&&before.notes.every((e,i)=>e.length===v.notes[i].length)?before.notes:null;
  for(const [a,b,x] of v.homes||[])K.add('line',{x1:X(at[a])-6,x2:X(at[b]+v.dur)+6,y1:Y(x),y2:Y(x),stroke:K.soft,'stroke-width':1.5,'stroke-dasharray':'1 5','stroke-linecap':'round'});
  const lines=K.add('g'),wipe=K.wipe(),dim=K.add('g',{opacity:.3}),marks=K.add('g'),lit=K.add('g',{'clip-path':wipe.clip}),moving=[];
  v.notes.forEach((e,i)=>{
   const x=X(at[i])+.5,w=X(at[i]+v.dur)-x-.5,set=i<head,h=e.length>1||v.look==='chords'?thick:THICK,bass=v.look==='chords'&&e.length>3;
   const next=v.notes[i+1];
   e.forEach((p,k)=>{
    const tight=e.some(q=>q!==p&&Math.abs(q-p)*step<14);   // then the two names stand side by side
    const color=set?C.mute:bass&&k?C.cyan:C.blue,els=[dim,lit].map(g=>K.add('rect',{x,y:Y(p)-h/2,width:w,height:h,rx:Math.min(h,w)/2.6,fill:color},null,g)),name=v.names&&v.names[i]&&v.names[i][k];
    if(name)for(const [g,fill] of beside?[[marks,K.ink]]:[[marks,K.ink],[lit,'#fff']])els.push(K.text(name,beside?left-(tight&&k%2?33:14):x+w/2,Y(p)+.5,{'font-size':13,'font-weight':700,fill},g));
    if(from&&from[i][k]!==p)moving.push([els,h,p,from[i][k]]);
    if(v.look!=='chords'||i<head||!next)return;
    // between two chords: the bass moves along a line, and a note that stays runs through
    const x2=X(at[i+1])+.5;
    if(bass&&!k)for(const g of [dim,lit])K.add('line',{x1:x+w-2,y1:Y(p),x2:x2+2,y2:Y(next[0]),stroke:C.blue,'stroke-width':2.5},null,g);
    else if(next.includes(p))for(const g of [dim,lit])K.add('line',{x1:x+w-2,y1:Y(p),x2:x2+2,y2:Y(p),stroke:color,'stroke-width':Math.max(2.5,h*.45)},null,g);
   });
   // the other option, only where it differs, and only while that stays easy to read
   const o=v.other&&v.other.length===n&&v.other[i];
   if(o&&differ(v)<=4)for(const p of o)if(!e.includes(p))K.add('rect',{x:x+1,y:Y(p)-h/2+1,width:w-2,height:h-2,rx:Math.min(h,w)/2.6,fill:'none',stroke:K.soft,'stroke-width':1.5,'stroke-dasharray':'4 3'},null,marks);
   if(v.tops&&v.tops[i])K.text(v.tops[i],x+w/2,14,{'font-size':n>9?12:14,'font-weight':700},marks);
   if(v.feet&&v.feet[i])K.text(v.feet[i],x+w/2,K.H-10,{'font-size':n>9?12:13,'font-weight':700,fill:'var(--lever-ink)'},marks);
   if(v.gaps&&next&&i+1!==v.pause&&i>=head&&next[0]!==e[0]){
    const g=(x+w+X(at[i+1])+.5)/2,up=next[0]>e[0],y=mix(Y(e[0]),Y(next[0]),.5)+(up?-1:1)*THICK/4;
    K.add('line',{x1:g,x2:g,y1:Y(e[0]),y2:Y(next[0]),stroke:K.soft,'stroke-width':1.5},null,lines);
    K.text(Math.abs(next[0]-e[0]),g-10,y,{'font-size':13,fill:'var(--fg-2)'},marks);
   }
  });
  if(head)K.text(v.headText,(X(0)+X(at[head-1]+v.dur))/2,13,{'font-size':12,fill:K.soft},marks);
  // a ruler with one tick per semitone
  const ruler=(x,a,b)=>{
   const lo=Math.min(a,b),hi=Math.max(a,b);let d=`M${x} ${Y(lo)}V${Y(hi)}`;
   for(let s=lo;s<=hi;s++){const l=s===lo||s===hi?5:2.5;d+=`M${x-l} ${Y(s)}h${2*l}`}
   K.add('path',{d,fill:'none',stroke:K.soft,'stroke-width':1.5,'stroke-linecap':'round'},null,lines)};
  const title=([name,far],x,y,anchor)=>{K.text(name,x,y-8.5,{'font-size':14,'font-weight':700,'text-anchor':anchor},marks);K.text(far,x,y+8.5,{'font-size':12.5,fill:'var(--fg-2)','text-anchor':anchor},marks)};
  if(v.look==='pair'){
   const [a,b]=v.notes.flat();
   if(side){if(b!==a)ruler(WIDE+16,a,b);title(v.title,WIDE+28,Y((a+b)/2),'start')}
   else{
    const g=(X(v.dur)+X(at[1]))/2,s=v.down?1:-1,mid=Y((a+b)/2),far=Y(a)+s*33;
    if(b!==a)ruler(g,a,b);title(v.title,g-14,s<0?Math.min(mid,far):Math.max(mid,far),'end')}
  }
  if(v.look==='stack')v.notes[0].slice(1).forEach((p,k)=>{const a=v.notes[0][k];ruler(WIDE+16,a,p);K.text(p-a,WIDE+36,Y((a+p)/2),{'font-size':15,'font-weight':700,fill:'var(--fg-2)'},marks)});
  return (t,u=1)=>{
   wipe.to(t>=total?360:t<=0?0:X(t));
   for(const [els,h,p,old] of moving){const y=Y(mix(old,p,u));for(const e of els)e.setAttribute('y',e.tagName==='text'?y+.5:y-h/2)}
  };
 },
};
export const differ=v=>!v.other||v.other.length!==v.notes.length?99:v.other.reduce((n,e,i)=>n+e.filter(p=>!v.notes[i].includes(p)).length,0);
