// What a listening exercise would have sounded like if another option were the right one.
// Every rule turns the text of an option into notes. A rule only counts when it turns the text of the right option into
// exactly the notes that were played; otherwise the options of that exercise stay without notes. Nothing is guessed.
// Notes are as in `audio.notes`: a list of events, each a list of semitones from the root.
export const mod=(x,n=12)=>((x%n)+n)%n;
export const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export const INTERVALS={'Minor 2nd':1,'Major 2nd':2,'Minor 3rd':3,'Major 3rd':4,'Perfect 4th':5,Tritone:6,'Perfect 5th':7,'Minor 6th':8,'Major 6th':9,'Minor 7th':10,'Major 7th':11,Octave:12,
 'Minor 9th':13,'Major 9th':14,'Minor 10th':15,'Major 10th':16};
export const CHORDS={'Major triad':[0,4,7],'Minor triad':[0,3,7],'Diminished triad':[0,3,6],'Augmented triad':[0,4,8],'Suspended 2nd chord':[0,2,7],'Suspended 4th chord':[0,5,7],
 'Major 7th chord':[0,4,7,11],'Dominant 7th chord':[0,4,7,10],'Minor 7th chord':[0,3,7,10],'Half-diminished 7th chord':[0,3,6,10],'Diminished 7th chord':[0,3,6,9],'Major 6th chord':[0,4,7,9],'Minor 6th chord':[0,3,7,9]};
const SCALES={Ionian:[0,2,4,5,7,9,11],Dorian:[0,2,3,5,7,9,10],Phrygian:[0,1,3,5,7,8,10],Lydian:[0,2,4,6,7,9,11],Mixolydian:[0,2,4,5,7,9,10],Aeolian:[0,2,3,5,7,8,10],Locrian:[0,1,3,5,6,8,10],
 'Harmonic minor':[0,2,3,5,7,8,11],'Melodic minor':[0,2,3,5,7,9,11],'Major pentatonic':[0,2,4,7,9],'Minor pentatonic':[0,3,5,7,10],'Blues scale':[0,3,5,6,7,10]};
SCALES.Major=SCALES['Major scale']=SCALES.Ionian;SCALES['Natural minor']=SCALES.Aeolian;
const POSITIONS=['Root position','First inversion','Second inversion','Third inversion'];
const LETTER={C:0,D:2,E:4,F:5,G:7,A:9,B:11},SHIFT={'♯':1,'#':1,'♭':-1,b:-1};
// '♭3' -> 3, '8' -> 12
export const degree=s=>{const m=/^([♭♯]?)([1-8])$/.exec(s);return m?SCALES.Major[(m[2]-1)%7]+(m[2]==='8'?12:0)+(SHIFT[m[1]]||0):null};
const pitch=s=>{const m=/^([A-G])([♯♭#b]?)(\d)$/.exec(s);return m?12*(+m[3]+1)+LETTER[m[1]]+(SHIFT[m[2]]||0):null};

// The voicings the deck itself uses, by family. checks/reveals.js makes sure that each of them is really played somewhere.
export const VOICINGS=[
 {I:[[-12,4,7,12],[-12,0,4,7],[-12,7,12,16]],ii:[[-10,5,9,14],[-10,2,5,9]],iii:[[-8,4,7,11]],IV:[[-7,5,9,12],[-7,0,5,9]],V:[[-5,2,7,11],[-17,2,7,11],[-5,7,11,14],[-17,7,11,14]],vi:[[-3,4,9,12],[-15,4,9,12],[-15,0,4,9],[-15,9,12,16]],
  i:[[-12,3,7,12]],'♭III':[[-9,3,7,10],[-9,7,10,15]],iv:[[-7,5,8,12],[-7,0,5,8]],v:[[-5,2,7,10],[-17,2,7,10]],'♭VI':[[-16,3,8,12],[-16,0,3,8],[-4,3,8,12],[-4,8,12,15]],'♭VII':[[-14,2,5,10],[-14,5,10,14]]},
 {I:[[-12,0,4,7]],ii:[[-10,2,5,9]],iii:[[-8,-1,4,7]],IV:[[-7,0,5,9]],V:[[-5,-1,2,7]],vi:[[-3,0,4,9]],iv:[[-7,0,5,8]],'♭VI':[[-4,0,3,8]],'♭VII':[[-2,2,5,10]]},
 {ii:[[-10,5,9,12]],IV:[[-19,9,12,16]],V:[[-17,5,9,11]],I:[[-12,4,7,11]],vi:[[-15,4,7,12]]},   // jazz, major
 {ii:[[-10,5,8,12]],V:[[-17,5,8,11]],i:[[-12,3,7,10]],'♭VI':[[-16,3,7,12]]},                    // jazz, minor
 {home:[[-12,4,7,10]],IV:[[-19,-3,0,3]],V:[[-17,-1,2,5]]},                                    // blues
];
// The two chords the deck plays for a mode; checked in the same way
export const LOOPS={Dorian:[[-12,0,3,7],[-7,5,9,12]],Phrygian:[[-12,0,3,7],[-11,1,5,8]],Aeolian:[[-12,0,3,7],[-16,-4,0,3]],
 Ionian:[[-12,0,4,7],[-7,5,9,12]],Mixolydian:[[-12,0,4,7],[-14,-2,2,5]],Lydian:[[-12,0,4,7],[-10,2,6,9]]};
const JAZZ=[VOICINGS[2],VOICINGS[3]],BLUES=VOICINGS[4];
const has=(family,name,chord)=>!!family[name]&&family[name].some(v=>same(v,chord));
const far=(a,b)=>a.reduce((n,x,i)=>n+Math.abs(x-b[i]),0);
// Names -> chords. A chord that was played keeps its voicing; a new one takes the voicing closest to the chord before it.
function voice(family,names,played){
 const out=[],known=(name,i)=>played[i]&&has(family,name,played[i])?played[i]:played.find(c=>has(family,name,c));
 for(const [i,name] of names.entries()){
  if(!family[name])return null;
  const near=out.at(-1)||played[0];
  out.push(known(name,i)||[...family[name]].sort((a,b)=>far(a,near)-far(b,near))[0]);
 }
 return out;
}
// The family that has every played chord under its name
const familyOf=(names,chords)=>names&&names.length===chords.length&&VOICINGS.find(f=>names.every((n,i)=>has(f,n,chords[i])));
const numerals=text=>{const t=text.replace(/^(Major|Minor) | \((major|minor)\)$/g,'').split('–');return t.length>1&&t.every(x=>/^[♭♯]?[ivIV]+$/.test(x))?t:null};
const single=e=>e.length===1;

// Each rule: (item, right) -> function from an option's text to notes (or null), or nothing when the exercise is of another sort.
const RULES={
 // The deck already holds the other version: `answer_audio` plays both, one after the other.
 contrast({audio,answer_audio:a,options},right){
  if(!a||!a.pause_after||options.length!==2)return;
  const one=a.notes.slice(0,a.pause_after),two=a.notes.slice(a.pause_after),n=audio.notes;
  if(/^It (stays|moves)/.test(right))return t=>/^It stays/.test(t)?[...one,...one]:[...one,...two];
  const starts=x=>same(x.slice(0,n.length),n),cut=x=>x.slice(0,n.length),other=starts(one)?cut(two):starts(two)?cut(one):null;   // it may go on a little after the question
  return other&&(t=>t===right?n:other);
 },
 interval({audio:{notes:n}}){
  if(n.length>2||n.some(e=>e.length!==3-n.length)||n[0][0]!==0)return;
  const apart={'The same pitch':0,'One octave apart':12,'Two octaves apart':24},down=n.length===2&&n[1][0]<0?-1:1;
  return t=>{const s=INTERVALS[t]??apart[t];return s==null?null:n.length===2?[[0],[down*s||0]]:[[0,s]]};
 },
 note({audio:{notes:n,root}}){
  if(n.length!==2||!n.every(single)||typeof root!=='string')return;
  return t=>pitch(t)==null?null:[n[0],[pitch(t)-pitch(root)]];
 },
 chord({audio:{notes:n}}){
  const block=n.length===1;
  if(!block&&!n.every(single))return;
  const falls=!block&&n[0][0]>n.at(-1)[0];
  return t=>CHORDS[t]?block?[CHORDS[t]]:(falls?[...CHORDS[t]].reverse():CHORDS[t]).map(x=>[x]):null;
 },
 // The same chord with another of its notes at the bottom: notes move by an octave, nothing else changes.
 position({audio:{notes:n}},right){
  const k=POSITIONS.indexOf(right),c=n[0],root=c[mod(-k,c.length)]-(k?12:0);
  if(k<0||n.length!==1)return;
  const close=c.map(x=>mod(x-root)).sort((a,b)=>a-b);
  if(!Object.values(CHORDS).some(x=>same(x,close)))return;
  return t=>{const i=POSITIONS.indexOf(t);return i<0||i>=c.length?null:[[...close.slice(i),...close.slice(0,i).map(x=>x+12)].map(x=>x+root)]};
 },
 // A scale played as a run, up and down, in thirds, or only its top
 scale({audio:{notes:n}},right){
  const S=SCALES[right];if(!S||!n.every(single))return;
  const steps=k=>[...Array(k+1).keys()],up=(s,i)=>i===s.length?12:s[i];
  const shapes=[k=>steps(k),k=>steps(k).reverse(),k=>[...steps(k),...steps(k).reverse().slice(1)],k=>steps(k).slice(0,-2).flatMap(i=>[i,i+2]).concat(k-1,k).slice(0,2*k-2),k=>steps(k).slice(-n.length)];
  const play=(s,f)=>f(s.length).map(i=>[up(s,i)]),shape=shapes.find(f=>same(play(S,f),n));
  return shape&&(t=>SCALES[t]?play(SCALES[t],shape):null);
 },
 // A loop of two chords that points to a mode: every mode has its own second chord
 loop({audio:{notes:n}},right){
  const L=LOOPS[right];if(!L||!n.every(c=>L.some(x=>same(x,c))))return;
  return t=>LOOPS[t]&&same(LOOPS[t][0],L[0])?n.map(c=>LOOPS[t][same(c,L[0])?0:1]):null;
 },
 // One note after chords in a key: the other degree is placed as near as possible to the note that was played.
 lastDegree({audio:{notes:n}}){
  const last=n.at(-1);
  if(n.length<3||!single(last)||single(n[0]))return;
  return t=>{const d=degree(t.replace(/ \(\w+\)$/,''));if(d==null)return null;const up=mod(d-last[0]);return [...n.slice(0,-1),[last[0]+(up>6?up-12:up)]]};
 },
 // '1–2–♭3', alone or after the chords that set the key
 melody({audio:{notes:n}}){
  const k=n.findIndex(single),head=n.slice(0,k);
  if(k<0||!n.slice(k).every(single))return;
  return t=>{const d=t.split('–').map(degree);return d.length>1&&d.every(x=>x!=null)?[...head,...d.map(x=>[x])]:null};
 },
 // 'I–V–vi–IV', once or as a loop, sometimes after a low note that names home
 progression({audio:{notes:n}},right){
  const names=numerals(right),head=single(n[0])?1:0,chords=n.slice(head),times=names&&chords.length/names.length;
  if(!names||times%1)return;
  const long=x=>Array(times).fill(x).flat(),jazz=/^M\w+ | \(major\)$/.test(right),family=familyOf(long(names),chords);
  if(!family)return;
  return t=>{
   const x=numerals(t),f=!jazz?family:/^Minor/.test(t)?JAZZ[1]:JAZZ[0];
   const v=x&&voice(f,x,f===family?chords.slice(0,names.length):[chords[0]]);
   return v&&[...n.slice(0,head),...long(v)]};
 },
 // How a ii–V goes on
 jazz({audio:{notes:n}},right){
  const minor=has(JAZZ[1],'ii',n[0]),f=JAZZ[+minor];
  if(n.length!==3||!has(f,'ii',n[0])||!has(f,'V',n[1]))return;
  const end=t=>/home chord|^(Major|Minor) ii–V–[iI]$/.test(t)?(minor?'i':'I'):/stays on V/.test(t)?'V':/different chord|swerves/.test(t)?(minor?'♭VI':'vi'):null;
  return t=>/^(Major|Minor)/.test(t)&&/^Minor/.test(t)!==minor?voice(JAZZ[+!minor],['ii','V',minor?'I':'i'],[]):end(t)&&voice(f,['ii','V',end(t)],n);
 },
 // A cadence changes the last two chords; a half cadence stops on V. The way there stays.
 cadence({audio:{notes:n}},right){
  const end=t=>{const m=/^\w+ cadence.*\((\w+)–(\w+)\)$/.exec(t);return m?[m[1],m[2]]:/^Half cadence/.test(t)?['V']:null},last=end(right);
  if(!last)return;
  const way=n.slice(0,-last.length),f=VOICINGS[0];
  if(!last.every((x,i)=>has(f,x,n[way.length+i])))return;
  return t=>{
   const names=end(t);if(!names)return null;
   const tail=[];for(const x of names){const old=n.slice(way.length).find(c=>has(f,x,c)),near=tail.at(-1)||way.at(-1);tail.push(old||[...f[x]].sort((a,b)=>far(a,near)-far(b,near))[0])}
   return [...(has(f,names[0],way.at(-1))&&names.length===2?way.slice(0,-1):way),...tail]};
 },
 // One chord of a phrase, named by its numeral ('Minor iv') or by its bass ('4 (fa)', the chord built on that degree)
 oneChord({q,audio:{notes:n}},right){
  const word=/(second|third|fourth|final) chord/.exec(q),i=word&&(word[1]==='final'?n.length-1:['','second','third','fourth'].indexOf(word[1]));
  if(!i||n.some(single)||i>=n.length)return;
  const name=t=>(/^(?:Major|Minor) ([♭♯]?[ivIV]+)$/.exec(t)||[])[1]||({1:'I',2:'ii',3:'iii',4:'IV',5:'V',6:'vi'})[(/^([1-6]) \(\w+\)$/.exec(t)||[])[1]];
  const f=[VOICINGS[1],VOICINGS[0]].find(f=>n.every(c=>Object.keys(f).some(k=>has(f,k,c)))&&has(f,name(right),n[i]));
  return f&&(t=>{const x=name(t);return f[x]?n.map((c,k)=>k!==i?c:t===right?c:[...f[x]].sort((a,b)=>far(a,n[i-1])-far(b,n[i-1]))[0]):null});
 },
 bluesBars({audio:{notes:n}}){
  return t=>{const x=t.toLowerCase().split(', ').map(s=>s==='home'?s:s.toUpperCase());return x.length===n.length&&x.every(k=>BLUES[k])?x.map(k=>BLUES[k][0]):null};
 },
 bluesForm({audio:{notes:n}}){
  if(n.length!==12)return;
  return t=>{
   if(!/change|turnaround|points back|settles/i.test(t))return null;
   // what an option does not mention stays as it was played
   const quick=/^Quick/.test(t)||!/^Slow/.test(t)&&has(BLUES,'IV',n[1]),turn=/V in bar 12|turnaround on V|points back/.test(t)||!/ends on home|settles/.test(t)&&has(BLUES,'V',n[11]);
   return ['home',quick?'IV':'home','home','home','IV','IV','home','home','V','IV','home',turn?'V':'home'].map(k=>BLUES[k][0])};
 },
 // The last phrase moved up or down as a whole
 keyChange({audio:{notes:n}},right){
  const by={'Same key':0,'Up a half step':1,'Up a whole step':2,'Down a whole step':-2},s=by[right];
  if(s==null||n.length%4)return;
  const phrase=n.slice(-4).map(c=>c.map(x=>x-s)),head=n.slice(0,-4);
  if(!same(phrase[0],n[0])||(n.length===12&&!same(phrase,n.slice(0,4))))return;
  return t=>by[t]==null?null:[...head,...phrase.map(c=>c.map(x=>x+by[t]))];
 },
};
// -> {rule, notes: one entry per option, notes or null}, or null when no rule can be proved on the right option.
// When several can, the one that knows the most options.
export function options(item){
 if(item.type!=='mcq'||!item.audio||!item.audio.notes||!Array.isArray(item.options))return null;
 const right=item.options[item.answer];let best=null;
 for(const rule in RULES){
  const f=RULES[rule](item,right);
  if(!f||!same(f(right),item.audio.notes))continue;
  const notes=item.options.map(t=>f(t)||null),known=notes.filter(Boolean).length;
  if(!best||known>best.known)best={rule,notes,known};
 }
 return best;
}
// How different two versions are: first how many notes change, then how far
export function distance(a,b){
 let n=Math.abs(a.length-b.length)*4,far=0;
 for(let i=0;i<Math.min(a.length,b.length);i++)for(let k=0;k<Math.max(a[i].length,b[i].length);k++){const d=Math.abs((a[i][k]??99)-(b[i][k]??99));if(d){n++;far+=d}}
 return n*1000+far;
}
