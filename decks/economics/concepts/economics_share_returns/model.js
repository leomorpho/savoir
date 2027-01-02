// Markets and companies as columns. What you average, and what you hold, decide what you see.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {cross,flag} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// Gains of eight markets over a long span; 0 means the market vanished. Illustrative.
const SETS=[[9,4,3,0,5,2,0,3],[3,0,4,9,2,0,5,3]];
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
export function sim({set=0,sample='winner'}){
 const m=SETS[set],seen=m.map(v=>sample==='all'?true:sample==='survivors'?v>0:v===Math.max(...m));
 return {m,seen,avg:mean(m.filter((_,i)=>seen[i])),fair:mean(m)};
}
// Gains of nine shares against a safe loan of 2. One huge winner carries the market.
export function pickShares({winner=4,hold='one'}){
 const g=[1,1.6,.4,1.2,.8,1.4,.2,1.1,.9];g.splice(winner,0,18);
 const mine=hold==='all'?g.map(()=>true):g.map((_,i)=>hold==='three'?i===(winner+1)%10||i===(winner+3)%10||i===(winner+6)%10:i===(winner+2)%10);
 return {g,mine,mean:mean(g.filter((_,i)=>mine[i])),safe:2,beats:mean(g.filter((_,i)=>mine[i]))>2};
}
export const tasks={
 fair:{
  make:r=>({task:'fair',set:pick(r,[0,1]),sample:pick(r,['winner','survivors']),show:['sample']}),
  q:()=>'Estimate what an investor could have expected before knowing how any market would turn out.',
  solved:(s,c)=>c.sample==='all',
  answer:()=>({sample:'all'}),
  why:()=>'At the start nobody knew which market would win or vanish, so every one of them belongs in the average.',
  real:'One country’s record is a single path, and it may be remembered because it did well.'},
 hold:{
  make:r=>({task:'hold',winner:pick(r,[1,4,7]),hold:'one',show:['hold']}),
  q:()=>'Most shares here lag a safe loan. Beat that loan without guessing which company will be the giant.',
  solved:(s,c)=>c.hold==='all',
  answer:()=>({hold:'all'}),
  why:()=>'A few companies make most of the gains. Holding all of them makes sure the giant is among yours.',
  real:'A broad market can still lose. It only avoids missing the winners.'},
};
export const miss={
 fair:(s,c)=>c.sample==='winner'?'Only the market that turned out best was counted. That uses knowledge an investor did not have at the start.'
  :'The markets that vanished were dropped. Leaving them out still flatters what an investor faced at the start.',
 hold:(s,c)=>c.hold==='one'?'One share was picked and it was not the giant. Its gain stayed below what the safe loan paid.'
  :'Three picks missed the one giant. Most small sets of shares look like the typical share, not the market.',
};
export const figures={winner:{set:0,sample:'winner',show:['sample']}};
export const button='Reveal the record';
export const settings=s=>shown([
 choices('sample','Markets counted',{winner:'The winner',survivors:'Survivors',all:'All at start'}),
 choices('hold','Shares you hold',{one:'One pick',three:'Three picks',all:'All of them'}),
],s);
const bar=(g,x,v,col,k)=>{const o=g.group(x,.08,0),h=Math.max(.04,v*k);o.m=g.mat(col);g.box(o,.62,h,.9,.04,o.m,0,h/2,0);return o};
function markets(g,c){
 const r=sim(c),k=.42,X=i=>-4.2+i*1.2;
 g.slab(0,0,10.6,1.6,C.floor,.08);
 const cols=r.m.map((v,i)=>bar(g,X(i),v,C.grey,k));
 g.label('Markets at the start',0,0,2.1);
 const tag=g.label('',0,0,3.6,'num none');
 const events=[
  a=>{const i=r.m.indexOf(Math.max(...r.m));cols[i].m.color.set(C.gold);const f=flag(g,X(i),-.9,C.gold,0);f.position.y=r.m[i]*k-.3;if(a)g.hop(cols[i]);return 'Hindsight points at the winner.'},
  a=>{r.seen.forEach((s,i)=>{if(!s)return;cols[i].m.color.set(C.blue);if(a)g.hop(cols[i])});return r.seen.filter(x=>x).length===1?'Only that one market is counted.':'Blue markets are counted.'},
  ()=>{r.m.forEach((v,i)=>{if(!v)cross(g,X(i),.5,.5,.6).rotation.x=.9});return 'Crosses mark markets that vanished.'},
  a=>{const rail=g.group(0,.08+r.avg*k,.62);g.box(rail,10.2,.1,.1,.02,g.mat(C.red),0,0,0);
   if(a){rail.position.y=.08+Math.max(...r.m)*k;g.move(rail,[0,.08+r.avg*k,.62],700)}
   tag.set('Average '+r.avg.toFixed(1),'num');return c.sample==='all'?'The fair average counts every market that existed at the start.':'The average looks higher than what an investor faced at the start.'},
 ];
 return steps(r,c.task?tasks.fair.solved(c,c):c.sample==='all','Each column is one market’s long-run gain.',events,1100);
}
function shares(g,c){
 const r=pickShares(c),k=.22,X=i=>-4.5+i;
 g.slab(0,0,10.6,1.5,C.floor,.08);
 const cols=r.g.map((v,i)=>bar(g,X(i),v,C.grey,k));
 g.label('Ten companies',0,0,2);
 const tag=g.label('',0,0,3.6,'num none'),note=g.label('',-3.6,1.7,0);
 const events=[
  a=>{r.mine.forEach((m,i)=>{if(!m)return;cols[i].m.color.set(C.blue);if(a)g.hop(cols[i])});return 'Blue shares are yours.'},
  a=>{const rail=g.group(0,.08+r.safe*k,.62);g.box(rail,10.4,.08,.08,.02,g.mat(C.green),0,0,0);note.set('Safe loan');if(a)g.hop(rail);return 'The green line is a very safe loan. Most shares end below it.'},
  ()=>{tag.set(r.beats?'Yours beat it':'Yours lag it','num');return r.beats?'The giant is among yours, and carries the average above the loan.':'Without the giant, your shares stay under the safe loan.'},
 ];
 return steps(r,c.task?tasks.hold.solved(c,c):r.beats,'Ten companies over many years. Only after the fact is the giant obvious.',events,1100);
}
export const timeline=(g,c)=>c.task==='hold'?shares(g,c):markets(g,c);
