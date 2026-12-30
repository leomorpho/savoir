// The drawings on the back of the listening exercises, without a browser: what can be drawn, and that no derived note is wrong.
//   node decks/music/checks/reveals.js            totals
//   node decks/music/checks/reveals.js --cards    also how many exercises of each card get a lever
import fs from 'node:fs';
import {options,same,mod,VOICINGS,LOOPS} from '../anim/derive.js';
import {describe,numeral,short} from '../anim/reveal.js';
import {heard} from '../anim/heard.js';
import {family} from '../anim/print.js';
const root=new URL('../concepts/',import.meta.url),bad=[],cards=[],used=new Set(),tested={};
const total={generated:0,lever:0,recordings:0,silent:0};
const isWord=/^[♭♯]?[ivIV]+$/,signed=(n,word)=>/wider|higher|above/.test(word)?+n:-n;
// What the written explanations say about an option, against the notes that were derived for it. Written by hand, long before
// these rules, so they are a second opinion. Each: [pattern, (match, derived, played) -> does it agree?]
const CLAIMS=[
 [/ is (\d+) semitones? (wider|narrower) than the interval played/g,(m,x,n)=>width(x)-width(n)===signed(m[1],m[2])],
 [/, (\d+) semitones? (up|down|apart)/g,(m,x)=>width(x)===+m[1]&&(x.length===1)===(m[2]==='apart')&&(x.length===1||x[1][0]===0||(x[1][0]>0)===(m[2]==='up')),'interval'],
 [/ is (one|\d+) semitones? too (high|low)/g,(m,x,n)=>x[1][0]-n[1][0]===(m[1]==='one'?1:+m[1])*(m[2]==='high'?1:-1)],
 [/its notes sit ([\d, and]+) semitones above the root/g,(m,x)=>same(rising(x).slice(1),m[1].match(/\d+/g).map(Number)),'chord'],
 [/would put its (third|fifth|seventh) (\d+) semitones? (lower|higher) than this chord/g,(m,x,n)=>{const k={third:1,fifth:2,seventh:3}[m[1]];return rising(x)[k]-rising(n)[k]===signed(m[2],m[3])},'chord'],
 [/note (\d+) would be ([♭♯]?\d), (\d+) semitones? (above|below) the/g,(m,x,n)=>{const from=n.findIndex(e=>e.length===1)+m[1]*1-1;return x[from][0]-n[from][0]===signed(m[3],m[4])},'melody'],
 [/degree \d at (\d+) semitones? above home/g,(m,x)=>x.flat().some(p=>mod(p)===mod(+m[1])),'scale'],
 [/its \d\w\w note is an? [^(,;]*\((\d+) semitones? above home/g,(m,x)=>x.flat().some(p=>mod(p)===mod(+m[1])),'scale'],
 [/ sits (?:a |a whole step \()?(\d+ )?semitones?\)? (above|below) the note heard/g,(m,x,n)=>x.at(-1)[0]-n.at(-1)[0]===signed(m[1]||1,m[2]),'lastDegree'],
 [/would move the home note (up|down) (\d+) semitones?/g,(m,x)=>x.at(-4)[0]-x[0][0]===(m[1]==='up'?1:-1)*m[2],'keyChange'],
 [/would have the (root|third|fifth|seventh) in the bass; here the lowest note is the (root|third|fifth|seventh)/g,(m,x,n)=>{   // the part of the played chord that the derived one has lowest
  const part=['root','third','fifth','seventh'],k=n[0].map(p=>mod(p)).indexOf(mod(x[0][0]));return k>=0&&mod(k+part.indexOf(m[2]),n[0].length)===part.indexOf(m[1])},'position'],
 [/the loop is a (major|minor) chord on home, then a (major|minor) chord (?:on the lowered 6th \()?(\d+) semitones? (above|below)|that loop would be a (major|minor) chord on home, then a (major|minor) chord (?:on the lowered 6th \()?(\d+) semitones? (above|below)/g,(m,x)=>{
  const [home,next,far,way]=m.slice(1).filter(Boolean),third=c=>c.some(p=>mod(p-c[0])===4)?'major':'minor',other=x.find(c=>!same(c,x[0]));
  return third(x[0])===home&&third(other)===next&&mod(other[0]-signed(far,way))===0},'loop'],
 [/ sits (\d+) semitones? (above|below) the bass heard/g,(m,x,n)=>{const k=x.findIndex((e,i)=>!same(e,n[i]));return mod(x[k][0]-n[k][0]-signed(m[1],m[2]))===0},'oneChord'],
 [/would have its root (\d+) semitones? above home/g,(m,x,n)=>{const k=x.findIndex((e,i)=>!same(e,n[i]));return mod(x[k][0])===+m[1]},'oneChord'],
];
const rising=x=>x.flat().sort((a,b)=>a-b);
function width(x){const [a,b]=x.flat();return Math.abs(b-a)}
// The Roman numerals an option names, or null
const named=t=>{const x=(t.match(/\(([^)]*–[^)]*)\)/)||[])[1]||t.replace(/^(Major|Minor) | \(m\w+\)$/g,''),parts=x.split('–');return parts.length>1&&parts.every(p=>isWord.test(p))?parts:null};

for(const id of fs.readdirSync(root).sort()){
 if(!id.startsWith('ear-'))continue;
 const {exercises}=JSON.parse(fs.readFileSync(new URL(id+'/exercises.json',root)));
 let all=0,levers=0;
 for(const item of exercises){
  const say=(ok,t)=>ok||bad.push(`${item.id}: ${t}`),a=item.audio;
  if(typeof a==='string'){total.recordings++;if(!family(a))total.silent++;continue}
  all++;total.generated++;
  try{
   const o=options(item),n=a.notes;
   for(const [f,x] of VOICINGS.entries())for(const [name,list] of Object.entries(x))list.forEach((v,k)=>n.some(c=>same(c,v))&&used.add(f+name+k));
   if(o&&o.rule==='loop')used.add('loop'+item.options[item.answer]);
   if(o){
    say(same(o.notes[item.answer],n),'the right option does not give the notes that were played');
    o.notes.forEach((x,i)=>{
     if(!x)return;
     const text=item.options[i],claims=(item.explanations||[])[i]||'';
     say(i===item.answer||!same(x,n)||o.rule==='interval','“'+text+'” would sound like the right option');
     for(const [pattern,agrees,rule] of CLAIMS)if(!rule||rule===o.rule)for(const m of claims.matchAll(pattern)){
      tested[o.rule]=(tested[o.rule]||0)+1;say(agrees(m,x,n),`“${text}” (${o.rule}) against its explanation: ${m[0]}`)}
     const names=named(text);
     if(names&&['progression','jazz','cadence'].includes(o.rule)){
      tested.numerals=(tested.numerals||0)+1;
      const chords=x.filter(e=>e.length>1).map(c=>numeral(c).replace('°','')),end=chords.slice(-names.length),begin=chords.slice(0,names.length);
      say(same(o.rule==='progression'?begin:end,names),`“${text}” became ${chords.join(' ')}`)}
    });
   }
   // Every pick: right, wrong, none
   for(const pick of [null,...(item.options||[]).keys()]){
    const s=describe(item,{play:a,au:{root:60,inst:'piano'}},pick),views=s.options||[s];
    if(pick===null&&s.options)levers++;
    say(!s.options||!same(s.options[0].notes,s.options[1].notes),'both sides of the lever sound the same');
    say(same(views[0].notes,n),'the first view is not what was played');
    if(typeof pick==='number'&&pick!==item.answer&&o&&o.notes[pick]&&!same(o.notes[pick],n))say(same(views[1].notes,o.notes[pick])&&views[1].label==='Your answer','the lever does not show the option that was picked');
    for(const v of views){
     const r=heard.score(v),pitches=v.notes.flat();
     say(v.say&&v.say.split(' ').length<=28,'caption: '+v.say);
     say(!v.label||v.label.length<=16,'label: '+v.label);
     say(!/undefined|NaN|null/.test(JSON.stringify([v.say,v.label,v.names,v.tops,v.feet,v.title].filter(Boolean))),'a word is missing');
     say(r.end>.5&&r.end<=40&&r.notes.length===pitches.length,`${r.notes.length} notes in ${r.end} s`);
     say(Math.max(...pitches)-Math.min(...pitches)<=48,'spans more than four octaves');
    }
   }
   for(const t of item.options||[])say(short(t).length<=16,'label: '+short(t));
  }catch(e){say(false,e.message)}
 }
 total.lever+=levers;if(all)cards.push(`${id.padEnd(36)}${levers} of ${all}`);
}
for(const [f,x] of VOICINGS.entries())for(const [name,list] of Object.entries(x))list.forEach((_,k)=>used.has(f+name+k)||bad.push(`voicing ${k+1} of ${name} in family ${f+1} is never played`));
for(const mode in LOOPS)used.has('loop'+mode)||bad.push('the loop for '+mode+' is never played');
if(process.argv.includes('--cards'))console.log(cards.join('\n'));
console.log('explanations and numerals that agree with the derived notes:',Object.entries(tested).map(x=>x.join(' ')).join(', '));
if(bad.length){console.error(bad.slice(0,40).join('\n')+(bad.length>40?`\nand ${bad.length-40} more`:''));process.exitCode=1}
console.log(`reveals: ${total.generated} generated exercises drawn, ${total.lever} with a lever; ${total.recordings-total.silent} of ${total.recordings} recordings drawn`);
