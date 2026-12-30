// The back of a listening exercise: the clip again, drawing itself as it sounds. Nothing plays by itself and nothing shows on the front.
// Generated audio is drawn from its notes (heard.js). Where the notes of another option can be proved (derive.js), one lever
// changes to it: the learner's own answer when it was wrong, else the option closest to what was played.
// A recording is drawn from its sound (print.js).
import {player} from '../../../cards/player.js';
import {heard,differ} from './heard.js';
import {options,distance,mod,same,degree,INTERVALS,CHORDS} from './derive.js';
import {prints,recorded} from './print.js';

const animate=player({heard,...prints});
const single=e=>e.length===1;
const DEGREES=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const degreeName=(x,sharp)=>x===12?'8':mod(x)===6&&sharp?'♯4':DEGREES[mod(x)];
const signed=x=>x>0?'+'+x:x<0?'−'+-x:'0';
const count=(n,word)=>n+' '+word+(n===1?'':'s');

// A chord in root position as a Roman numeral, measured from the home note
export function numeral(chord,home=0){
 const on=x=>chord.some(p=>mod(p-chord[0])===x),name=['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'][mod(chord[0]-home)];
 return on(3)?name.toLowerCase()+(on(6)&&!on(10)?'°':''):name;
}
function gapName(n){
 const known=Object.keys(INTERVALS).find(k=>INTERVALS[k]===n);
 return known||(n===0?'Same pitch':n===24?'Two octaves':'Octave + '+gapName(n-12).split(' ').pop());
}
// At most 16 characters of an option's own text
export function short(text){
 const fits=s=>s.length<=16;if(fits(text))return text;
 let s=text.replace(/\s*\([^)]*\)/g,'').replace(/:.*/,'').replace(/^(\S+ \S+.*?),.*/,(m,a)=>/^\S+,/.test(m)?m:a).replace(/^It (lands on (the|a) )?/,'').replace(' that ',' ').replace(/^New key$/,'New key');
 s=s[0].toUpperCase()===s[0]||/^[ivx♭♯]/.test(s)&&s.includes('–')?s:s[0].toUpperCase()+s.slice(1);
 if(!fits(s))s=s.replace(/ (chord|cadence)$/,'');
 if(fits(s))return s;
 const words=s.split(' ');while(words.join(' ').length>15&&words.length>1)words.pop();
 return words.join(' ').slice(0,15).replace(/[,\s–]+$/,'')+'…';
}

// Settings for heard.js that follow from the notes and the kind of question alone, the same for both options
function look(item,notes,rule){
 const n=notes.length,q=item.q,first=notes.findIndex(single),chords=notes.findIndex(e=>!single(e));
 if(n===1)return notes[0].length===2?{look:'pair'}:{look:'stack'};
 if(chords<0)return n===2?{look:'pair',down:notes[1][0]<notes[0][0]}:{look:'line',gaps:rule==='chord'};
 if(first>0)return {look:'line',head:first,headText:first>1?'sets the key':'home',homes:[[0,n-1,0]]};
 return first===0?{look:'chords',head:1,headText:'home'}:{look:'chords'};
}
// Words for one version of the clip
function words(item,notes,v,rule){
 const all=f=>notes.map((e,i)=>i<(v.head||0)?[]:e.map(f)),out={},text=JSON.stringify([item.q,item.options,item.a]);
 const sharp=notes.flat().some(x=>mod(x)===7)&&!notes.flat().some(x=>mod(x)===5)||/♯4/.test(text);
 if(v.look==='stack'||rule==='chord'){
  const flat=notes.flat(),i=(['Root position','First inversion','Second inversion','Third inversion'].indexOf(v.text)),root=i>0?flat[flat.length-i]:flat[0];
  const third=p=>flat.some(x=>mod(x-root)===p),six=third(6)&&third(9)?'♭♭7':'6';
  out.names=all(p=>mod(p-root)===9?six:mod(p-root)===8?'♯5':DEGREES[mod(p-root)]);
 }else if(v.look==='pair'){
  const [a,b]=notes.flat(),d=Math.abs(b-a);out.title=[gapName(d),count(d,'semitone')];
  if(/degree/i.test(text))out.names=all(p=>degreeName(p));
  else if(rule==='note')out.names=[[/note is ([A-G][♯♭]?\d)/.exec(item.q)[1]],[v.text]];
 }else if(v.look==='line'){
  const from=/semitone offset/.test(item.q);
  out.names=from?all(p=>signed(p-notes[0][0])):all(p=>degreeName(p,sharp));
 }else{
  const four=notes.some(e=>e.length>3);
  out.tops=notes.map((e,i)=>i<(v.head||0)?'':four?numeral(e,v.moved&&i>=notes.length-4?v.moved:0):e[1]-e[0]===3?'minor':'major');
  if(/scale degree/.test(item.q))out.feet=notes.map(e=>degreeName(e[0]));
  else if(/How far does the bass|How big is the move/i.test(item.q))out.feet=['',count(Math.abs(notes[1][0]-notes[0][0]),'semitone')];
  else if(v.bar)out.feet=notes.map((e,i)=>String((v.bar+i-1)%12+1));
  else if(v.moved!=null){out.feet=notes.map((e,i)=>i===0?'home':i===notes.length-4?v.moved?'home '+signed(v.moved):'home':'');out.homes=[[0,notes.length-5,notes[0][0]],[notes.length-4,notes.length-1,notes.at(-4)[0]]]}
 }
 return out;
}
// The number of the first bar, for blues questions that count bars
function firstBar({q},n){
 let m;
 if((m=/^Bars (\d+) to \d+/.exec(q)))return +m[1];
 if(/^These four chords are bars 11 and 12/.test(q))return 11;
 if((m=/count the bars. Which chord plays in bar (\d+)/.exec(q)))return +m[1]===n?1:0;
 return /12-bar blues plays/.test(q)&&n>=12?1:0;
}
// Settings for the player, from an exercise and what it played. `pick` is the option the learner chose, or null.
export function describe(item,{play,au},pick=null){
 const {notes}=play,o=options(item),right=item.options&&item.options[item.answer];
 const near=o?o.notes.map((x,i)=>({x,i})).filter(({x,i})=>x&&i!==item.answer&&!same(x,notes)).sort((a,b)=>distance(a.x,notes)-distance(b.x,notes)):[];
 const mine=near.find(({i})=>i===pick),alt=mine||near[0],rule=o&&o.rule;
 const base={...look(item,notes,rule),root:au.root,inst:au.inst||'piano',dur:play.dur??.9,gap:play.gap??.15,pause:play.pause_after||0,bar:firstBar(item,notes.length)};
 const range=[...notes,...alt?alt.x:[]].flat();base.low=Math.min(...range);base.high=Math.max(...range);
 if(base.look==='pair')base.near=Math.min(...[notes,...alt?[alt.x]:[]].map(x=>{const [a,b]=x.flat();return Math.abs(b-a)}));
 const view=(x,other,text)=>{
  const v={...base,notes:x,other,text};
  if(/loop plays twice, then once more|phrases play in a row/.test(item.q))v.moved=x.at(-4)[0]-x[0][0];
  return Object.assign(v,words(item,x,v,rule));
 };
 const said=(v,start,dashed)=>{const k=v.other?differ(v):0;return [start,k&&k<=4?'Dashed: '+dashed+(dashed.endsWith('…')?'':'.'):''].filter(Boolean).join(' ')};
 const four=notes.some(e=>e.length>3),stays=notes.some((e,i)=>i>=(base.head||0)&&notes[i+1]&&e.slice(+(e.length>3)).some(p=>notes[i+1].includes(p)));
 const start={pair:'',stack:'The numbers count the semitones between neighbours.',
  line:base.homes?'Numbers are scale degrees. The dotted line is home.':rule==='chord'?'The numbers between notes count semitones.':/semitone offset/.test(item.q)?'Semitones from the first note.':'Numbers are scale degrees.',
  chords:view(notes).moved!=null?'The dotted lines show the home note of each phrase.':(four?'Blue is the bass.':'')+(stays?(four?' ':'')+'A line between two chords is a note that stays.':'')}[base.look];
 const text=alt&&item.options[alt.i],wider=alt&&base.look==='pair'?more(alt.x,notes,rule):'';
 const a=view(notes,alt&&alt.x,right);a.say=said(a,start,alt&&(text.length<=24?text:short(text))+wider)||(a.title?a.title.join(', '):right)+'.';
 if(!alt)return {kind:'heard',...a};
 const b=view(alt.x,notes,text);b.say=said(b,text+(rule==='position'?': the same notes, another one at the bottom':wider)+'.','what you heard');
 return {kind:'heard',lever:'What to hear',options:[{...a,label:'What you heard'},{...b,label:mine?'Your answer':short(text)}]};
}
// ', 1 semitone wider', or 'higher' when the question asks for the second note itself
function more(x,y,rule){
 const note=rule==='note',d=z=>{const n=z.flat()[1]-z.flat()[0];return note?n:Math.abs(n)},n=d(x)-d(y);
 return n?`, ${count(Math.abs(n),'semitone')} ${note?n>0?'higher':'lower':n>0?'wider':'narrower'}`:'';
}

// core.js calls this on the back. played: {play, au} for generated audio, null for a recording. True when there is something to show.
export function reveal(slot,item,played,st){
 if(!played)return typeof item.audio==='string'&&recorded(slot,item,(...a)=>compact(animate(...a)));
 if(played.play.notes&&!item.audio.staff){compact(animate(slot,describe(item,played,typeof st.click==='number'?st.click:null)));return true}
 return false;
}
export function compact({host}){
 host.querySelector('.labout').style.minHeight='1.5em';
}
