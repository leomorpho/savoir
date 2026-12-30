// A recording, drawn from what is in the sound itself. Nothing here knows the answer: it is all measured from the samples.
//   print  energy per semitone over time: melodies, chords and overtones
//   hits   low, middle and high band over time: drums, ticks and claps
//   level  loudness over time: how a note starts, ends, echoes or wobbles
//   drift  the pitch of the second note of a pair against the first, in cents
import {recording} from '../../../cards/sound.js';
import {clamp,mix} from '../../../cards/player.js';

const breath=()=>new Promise(r=>setTimeout(r,0));   // long sums stop now and then, so that the card stays quick
// Fourier transform, in place, for a length that is a power of two
function fft(re,im){
 const n=re.length;
 for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let l=2;l<=n;l*=2){
  const h=l/2,wr=Math.cos(2*Math.PI/l),wi=-Math.sin(2*Math.PI/l);
  for(let i=0;i<n;i+=l){let r=1,s=0;for(let k=i;k<i+h;k++){const a=re[k+h]*r-im[k+h]*s,b=re[k+h]*s+im[k+h]*r;re[k+h]=re[k]-a;im[k+h]=im[k]-b;re[k]+=a;im[k]+=b;const q=r*wr-s*wi;s=r*wi+s*wr;r=q}}
 }
}
const hann=n=>Float32Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*(i+.5)/n));
// Half the sample rate, with what lies above it filtered out first
function halve(x){
 const c=[.5,.3148,0,-.0964,0,.0476,0,-.0229,0,.0095,0,-.0027],out=new Float32Array(x.length>>1);
 for(let i=0;i<out.length;i++){const m=2*i;let s=x[m]*c[0];for(let k=1;k<12;k+=2)s+=c[k]*((x[m-k]||0)+(x[m+k]||0));out[i]=s}
 return out;
}

// Energy per semitone from `low` to `high` (MIDI) at `cols` moments, row 0 the lowest.
// Low notes need a long look and high ones a short one, so the range is split over three spectra.
export async function measurePrint(x,rate,low,high,cols){
 const rows=high-low+1,out=new Float32Array(rows*cols),hz=m=>440*2**((m-69)/12);
 for(const [halvings,n,from,to] of [[0,2048,84,200],[2,1024,60,84],[3,1024,0,60]]){
  let y=x;for(let i=0;i<halvings;i++)y=halve(y);
  const r=rate/2**halvings,w=hann(n),re=new Float32Array(n),im=new Float32Array(n),bin=r/n;
  const here=[];for(let m=Math.max(low,from);m<=high&&m<to;m++)if(hz(m)<r/2)here.push([m-low,hz(m-.5)/bin,hz(m+.5)/bin]);
  if(here.length)for(let c=0;c<cols;c++){
   if(c%60===0)await breath();
   const at=Math.round((c+.5)/cols*y.length-n/2);
   for(let i=0;i<n;i++){re[i]=(y[at+i]||0)*w[i];im[i]=0}
   fft(re,im);
   for(const [row,a,b] of here){
    let s=0;for(let k=Math.floor(a);k<=Math.ceil(b);k++){const cover=Math.min(b,k+.5)-Math.max(a,k-.5);if(cover>0)s+=Math.min(1,cover)*(re[k]**2+im[k]**2)}
    out[row*cols+c]=s/n/n;
   }
  }
 }
 return out;
}
// Three bands every `hop` seconds: kick and bass, the middle, hats and ticks. For each its loudness (0 to 1) and its hits,
// [second, strength]: moments when many of its frequencies grow at once. That also catches a new note under a held one.
export async function measureHits(x,rate,hop=.01){
 const n=1024,w=hann(n),re=new Float32Array(n),im=new Float32Array(n),cols=Math.floor(x.length/rate/hop),bin=rate/n;
 const bands=[[40,170],[250,4000],[6000,15000]].map(([a,b])=>({a:Math.max(1,Math.round(a/bin)),b:Math.round(b/bin),v:new Float32Array(cols),rise:new Float32Array(cols)}));
 const past=[0,1,2].map(()=>new Float32Array(n/2));
 for(let c=0;c<cols;c++){
  if(c%200===0)await breath();
  const at=Math.round((c+.5)*hop*rate-n/2),now=past[c%3],old=past[(c+1)%3];   // old: two steps back
  for(let i=0;i<n;i++){re[i]=(x[at+i]||0)*w[i];im[i]=0}
  fft(re,im);
  for(const {a,b,v,rise} of bands){
   let s=0,up=0;
   for(let k=a;k<=b;k++){const e=re[k]**2+im[k]**2,m=Math.log1p(Math.sqrt(e)*4);s+=e;if(m>old[k])up+=m-old[k];now[k]=m}
   v[c]=Math.sqrt(s)/n;rise[c]=c<2?0:up/(b-a+1)}
 }
 return bands.map(({v,rise},band)=>{
  const top=Math.max(...v),most=Math.max(...rise),hits=[],least=band?.1:.18;
  for(let c=1;c<cols;c++){
   const r=rise[c]/most;if(r<least)continue;
   let mean=0,peak=true;for(let k=-12;k<=12;k++){const y=(rise[c+k]||0)/most;mean+=y/25;if(Math.abs(k)<=5&&(k<0?y>=r:y>r))peak=false}
   const soon=k=>v[Math.min(cols-1,c+k)];
   // the last ripples of a cymbal are too quiet to be hits
   if(!peak||r<=mean*1.9||band===2&&soon(2)<=.02*top)continue;
   // the low band has few frequencies and trembles, so it has to get louder too
   if(band||soon(3)>1.35*(v[c-5]||0)&&soon(3)>.2*top)hits.push([(c+.5)*hop,r]);
  }
  return {level:v.map(y=>y/top),hits}});
}
// The outer edge of the wave at `cols` moments, from 0 to 1
export function measureLevel(x,cols){
 const out=new Float32Array(cols),w=x.length/cols;let top=0;
 for(let c=0;c<cols;c++){let m=0;for(let i=Math.floor(c*w);i<(c+1)*w;i++){const a=Math.abs(x[i]);if(a>m)m=a}out[c]=m;top=Math.max(top,m)}
 return out.map(v=>v/top);
}
// The strongest tone between two frequencies in a stretch of sound, to about a cent
function tone(x,rate,from,length,low,high){
 const n=16384,re=new Float32Array(n),im=new Float32Array(n),w=hann(length),size=k=>Math.log(re[k]**2+im[k]**2+1e-20);
 for(let i=0;i<length;i++)re[i]=(x[from+i]||0)*w[i];
 fft(re,im);
 let best=Math.ceil(low*n/rate);for(let k=best;k<=high*n/rate;k++)if(size(k)>size(best))best=k;
 const a=size(best-1),b=size(best),c=size(best+1);
 return (best+(a-c)/(a-2*b+c)/2)*rate/n;
}
// Notes that come in pairs: [{t, d, cents}], each second one measured against the one before it. Null when they are not pairs.
export function measureDrift(x,rate){
 const hop=.01,level=measureLevel(x,Math.floor(x.length/rate/hop)),on=[];
 level.forEach((v,c)=>{if(v>.25&&v>1.5*(level[c-3]||0)&&(!on.length||c-on.at(-1)>20))on.push(c)});
 if(on.length!==2&&on.length!==4)return null;
 const y=halve(halve(x)),r=rate/4,out=[];
 for(const [i,c] of on.entries()){
  let end=c+5;while(end<level.length&&end<(on[i+1]??level.length)-1&&level[end]>.06)end++;
  const d=(end-c)*hop,from=Math.round((c*hop+.05)*r),length=Math.round(Math.min(.8,d-.08)*r);
  if(length<.2*r)return null;
  const old=i%2&&out[i-1].hz,hz=tone(y,r,from,length,old?old*.95:90,old?old*1.05:1100);
  out.push({t:c*hop,d,hz,cents:old?1200*Math.log2(hz/old):0});
 }
 return out;
}
// The loudness of the strongest tone alone: two tones close together make it swell and fade
export function measureSwell(x,rate,cols){
 const y=halve(halve(x)),r=rate/4,hz=tone(y,r,Math.round(.3*r),Math.round(.9*r),90,700),n=Math.round(.07*r),w=hann(n),out=new Float32Array(cols);
 for(let c=0;c<cols;c++){
  const at=Math.round((c+.5)/cols*y.length-n/2);let a=0,b=0;
  for(let i=0;i<n;i++){const v=(y[at+i]||0)*w[i],q=2*Math.PI*hz*(at+i)/r;a+=v*Math.cos(q);b+=v*Math.sin(q)}
  out[c]=Math.hypot(a,b);
 }
 const top=Math.max(...out);return out.map(v=>v/top);
}

const LEFT=4,RIGHT=356;
const score=v=>({end:v.seconds,notes:[{t:0,d:v.seconds,clip:v.clip}]});
// blue is too dark on a night card for the faint parts
const colour=C=>document.querySelector('.nightMode,.night_mode,.night-mode')?C.sky:C.blue;
// The same drawing twice, faint and full; the full one is uncovered as the sound goes on. `n` lines of time, one below the other.
function played(K,v,n,height,draw){
 const parts=Array.from({length:n},(_,i)=>{
  const wipe=K.wipe(),y=i*height,at={transform:`translate(0 ${y})`};
  draw(K.add('g',{...at,opacity:v.data?.45:.32}),i);draw(K.add('g',{},null,K.add('g',{'clip-path':wipe.clip})),i,y);
  return {wipe,head:K.add('line',{y1:y+2,y2:y+height-(n>1?10:2),stroke:K.ink,'stroke-width':1.5,opacity:0})}});
 return t=>parts.forEach(({wipe,head},i)=>{
  const q=t/v.seconds*n-i,x=mix(LEFT,RIGHT,q);
  wipe.to(q<=0?0:q>=1?360:x);K.set(head,{x1:x,x2:x,opacity:t>0&&t<v.seconds&&q>=0&&q<1?.7:0})});
}
export const prints={
 // view: {clip, seconds, data, low, high, cols}
 print:{
  height:v=>Math.min(190,(v.high-v.low+1)*2.6),
  score,
  draw(K,v){
   const n=v.high-v.low+1,c=document.createElement('canvas'),g=c.getContext('2d'),w=1056/v.cols,h=6,top=Math.max(...v.data);
   c.width=1056;c.height=n*h;g.fillStyle=colour(K.C);
   for(let r=0;r<n;r++)for(let k=0;k<v.cols;k++){
    const l=1+10*Math.log10(v.data[r*v.cols+k]/top+1e-12)/46;   // everything down to 46 dB below the loudest
    if(l>.02){g.globalAlpha=l**1.4;g.fillRect(k*w,(n-1-r)*h+.5,w+.4,h-1)}
   }
   const href=c.toDataURL();
   return played(K,v,1,K.H,p=>K.add('image',{x:LEFT,y:0,width:RIGHT-LEFT,height:K.H,preserveAspectRatio:'none',href},null,p));
  },
 },
 // view: {clip, seconds, bands}
 hits:{
  height:()=>168,
  score,
  draw(K,v){
   const lines=2,lane=25,X=(t,i)=>mix(LEFT,RIGHT,t/v.seconds*lines-i),colors=[K.C.blue,K.C.cyan,K.C.purple];
   return played(K,v,lines,86,(p,i,down=0)=>v.bands.forEach(({level,hits},b)=>{
    const y=down+(3-b)*lane,per=level.length/lines;let shape='',marks='';
    for(let k=0;k<per;k++)shape+=(k?'L':'M')+X((i+k/per)*v.seconds/lines,i).toFixed(1)+' '+(y-20*(level[Math.floor(i*per+k)]||0)**.8).toFixed(1);
    K.add('path',{d:shape+`L${RIGHT} ${y}L${LEFT} ${y}Z`,fill:colors[b],opacity:.32},null,p);
    for(const [t,s] of hits)if(Math.floor(t/v.seconds*lines)===i)marks+=`M${X(t,i).toFixed(1)} ${y-1.5}v${(-19*s**.5).toFixed(1)}`;
    K.add('path',{d:marks,stroke:colors[b],'stroke-width':3,'stroke-linecap':'round',fill:'none'},null,p);
   }));
  },
 },
 // view: {clip, seconds, level, soft}; soft lifts the quiet parts, for tails and echoes
 level:{
  height:()=>112,
  score,
  draw(K,v){
   const X=k=>mix(LEFT,RIGHT,k/(v.level.length-1)).toFixed(1),h=Array.from(v.level,x=>51*x**(v.soft||1)+.6);
   const d='M'+[...h.map((y,k)=>X(k)+' '+(56-y).toFixed(1)),...h.map((y,k)=>X(k)+' '+(56+y).toFixed(1)).reverse()].join('L')+'Z';
   return played(K,v,1,K.H,p=>K.add('path',{d,fill:colour(K.C)},null,p));
  },
 },
 // view: {clip, seconds, notes}; one cent is one step up or down
 drift:{
  height:()=>124,
  score,
  draw(K,v){
   const X=t=>mix(LEFT,RIGHT,t/v.seconds);
   v.notes.forEach((n,i)=>{const last=v.notes[i+1];if(i%2===0)K.add('line',{x1:X(n.t),x2:X(last.t+last.d),y1:62,y2:62,stroke:K.soft,'stroke-width':1.5,'stroke-dasharray':'1 5','stroke-linecap':'round'})});
   return played(K,v,1,K.H,p=>v.notes.forEach(n=>K.add('rect',{x:X(n.t),y:57-clamp(n.cents,-54,54),width:X(n.t+n.d)-X(n.t),height:10,rx:4,fill:K.C.blue},null,p)));
  },
 },
};

// What to draw for a recording, by the practice set named in its file: the first line that fits
const LEVEL='The taller the shape, the louder the sound.',SOUND='High sound is at the top, low sound at the bottom.';
const print=(say,high=96)=>({kind:'print',low:36,high,cols:176,say});
const FAMILIES=[
 [/e19_x_(cb|cd|hp|mh|t3)/,print('Low notes are at the bottom. Strong lines are notes, faint ones above them are overtones.')],
 [/e19_/,print('Low notes are at the bottom. The lines above a note are its overtones: they give an instrument its colour.')],
 [/e18_w/,print('The lowest line is the note itself. The lines above it are its overtones.',120)],
 [/e18_f[os]/,print(SOUND+' A filter takes a part of it away.',126)],
 [/e18_e[rs]/,{kind:'level',say:LEVEL}],
 [/e18_e/,print(SOUND+' First the loop as it was, then after the change.',126)],
 [/e18_f[4dr]/,{kind:'level',soft:.7,say:LEVEL}],
 [/e18_fz/,{kind:'level',soft:.6,say:LEVEL+' After each note comes its tail.'}],
 [/e18_fc/,{kind:'level',say:LEVEL+' First the phrase as it was, then after the change.'}],
 [/e17_etu_bt/,{kind:'level',swell:true,say:'The loudness of the main tone. Two pitches that nearly match make it swell and fade.'}],
 [/e17_/,{kind:'drift',say:'The dotted line is the pitch of the first note of a pair. Top to bottom is about one semitone.'}],
 [/e03_|e16_/,{kind:'hits',say:'Low sounds at the bottom, high ones on top. A mark is a new hit. The second row goes on from the first.'}],
];
// Strings that slur or tremble hide some notes from the hits, or add some. Counted against the answers, these would mislead.
const UNCLEAR=/e03_(pr_06|sy_07|mr_05|ds_0[469]|dl_0[3458])/;
export const family=name=>UNCLEAR.test(name)?null:(FAMILIES.find(([r])=>r.test(name))||[])[1]||null;

export async function measure(how,x,rate){
 if(how.kind==='print')return {data:await measurePrint(x,rate,how.low,how.high,how.cols)};
 if(how.kind==='hits')return {bands:await measureHits(x,rate)};
 if(how.kind==='level')return {level:how.swell?measureSwell(x,rate,352):measureLevel(x,704)};
 const notes=measureDrift(x,rate);return notes&&{notes};
}
const known=new Map();
const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:1500}):setTimeout(f,250);
// The card shows its answer first; the drawing follows when there is time. Without the recording there is no drawing, and no message.
export function recorded(slot,item,animate){
 const name=item.audio,how=family(name);
 if(!how||typeof fetch!=='function')return false;
 slot.hidden=true;
 later(async()=>{
  try{
   if(!known.has(name)){const sound=await recording(name),m=await measure(how,sound.getChannelData(0),sound.sampleRate);known.set(name,m&&{...m,seconds:sound.duration})}
   const m=known.get(name);
   if(!m||!slot.isConnected)return;
   slot.hidden=false;animate(slot,{...how,...m,clip:name});
  }catch(e){slot.hidden=true}
 });
 return true;
}
