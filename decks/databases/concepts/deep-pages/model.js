import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {brick} from '../../../../cards/parts.js';
import {experiment} from '../../storage.js';
export function simulate(c){
 const {a,b}=c,repeat=a===0&&b===0,skip=a===0&&b===1||a===1&&b===2;
 return {ok:!repeat&&!skip&&a===2,text:repeat?'Position shift repeats a row':skip?'A row is missed':a===0?'Deep offset discards earlier rows':a===1?'Fine until two times tie':'Continue from a unique boundary',repeat,skip,work:a===0?12:3};
}
const spec={"controls": [["Continue with", ["offset", "time only", "time and ID"]], ["List changes", ["insert above", "delete above", "tie at boundary"]]], "button": "Run", "real": "Store a unique sort boundary for next-page navigation. Include an ID when timestamps can tie."};
spec.tasks={fix:{q:s=>s.v===0?`Rows here can share a time. Continue without repeats or gaps after an insert above the page.`:`Continue without repeats or gaps after a timestamp tie at the boundary.`,ok:(r,c)=>{const s=c;return c.a===2&&c.b===(s.v===0?0:2)},why:s=>`A unique time-and-ID boundary identifies your place. Positions shift, and time alone cannot distinguish ties.`},break:{q:s=>`Make an offset page ${s.v===0?"repeat a row after an insertion above it":"skip a row after a deletion above it"}.`,ok:(r,c)=>{const s=c;return c.a===0&&c.b===s.v},why:s=>`An offset remembers positions, not rows. Inserting shifts a seen row into the next page; deleting shifts an unseen row past its start.`}};
export const {tasks,figures,button,result,controls}=experiment(spec,simulate);
// ---scene
// Twelve rows in sort order, grey once read. An offset is a frame at a fixed place; a key is a pin stuck in the last read row.
const READ=C.off,TIME=C.purple,X=i=>-4.4+i*.8,Z=-.6,LAST=5;
const tile=(k,i,col)=>brick(k,X(i),.2,Z,.66,.4,1.7,col);
const frame=(k,at)=>{const o=k.group(X(at)+.8,0,Z);for(const [x,z,w,d] of [[0,-1.1,2.5,.12],[0,1.1,2.5,.12],[-1.2,0,.1,2.2],[1.2,0,.1,2.2]])k.box(o,w,.6,d,.04,k.mat(C.dark),x,.3,z);return o};
function draw(k,c){
 const tie=c.b===2;
 const rows=Array.from({length:12},(_,i)=>{const o=tile(k,i,i<=LAST?READ:C.white);
  if(tie&&(i===LAST||i===LAST+1))k.box(o,.5,.1,.5,.03,k.mat(TIME),0,.24,-.4);return o});
 let pin=null,win=null;
 if(c.a===0)win=frame(k,LAST+1);
 else{pin=k.group(X(LAST),.4,Z+.4);k.box(pin,.1,1.2,.1,.03,k.mat(C.dark),0,.6,0);k.box(pin,.45,.45,.45,.2,k.mat(TIME),0,1.3,0);
  if(c.a===2)k.box(pin,.18,.18,.1,.08,k.mat(C.white),0,1.3,.27)}
 k.label('already read',X(1),0,Z+1.9,'');k.label(c.a===0?'skip by count':c.a===1?'after this time':'after time + ID',X(LAST)+.4,2.9,Z,'');
 if(tie)k.label('same time',X(LAST+2),0,Z+1.9,'');
 const mark=c.b===0?brick(k,X(2),1.1,Z,.66,.4,1.7,C.white):c.b===1?brick(k,X(2),1,Z,.3,.3,.3,C.dark):null;
 return {rows,pin,win,mark};
}
async function act(k,c,{rows,pin,win,mark}){
 const r=simulate(c);
 await k.wait(300);
 let list=[...rows],last=LAST;
 if(c.b===0){                                   // a new row arrives above: everything from there moves down one place
  list.splice(2,0,mark);last++;
  await Promise.all([k.move(mark,[X(2),.2,Z],400),...list.slice(3).map((o,n)=>k.move(o,[X(n+3),.2,Z],400)),pin&&k.move(pin,[X(last),.4,Z+.4],400)]);
 }else if(c.b===1){                             // a row above goes away: everything after it moves up
  k.remove(mark);const [gone]=list.splice(2,1);last--;
  await k.move(gone,[X(2),-1,Z+2],350,1);k.remove(gone);
  await Promise.all([...list.slice(2).map((o,n)=>k.move(o,[X(n+2),.2,Z],350)),pin&&k.move(pin,[X(last),.4,Z+.4],350)]);
 }
 if(c.a===0){                                   // count past the rows to skip, again from the top
  const head=brick(k,X(0),1,Z,.4,.4,.4,C.gold);
  for(let i=1;i<=LAST;i++)await k.move(head,[X(i),1,Z],120,.5);
  k.remove(head);
 }
 // where the next page starts: at a count, after the time, or right after the pinned row
 const start=c.a===0?LAST+1:c.a===1&&c.b===2?last+2:last+1;
 if(!win){win=frame(k,last+1);if(start!==last+1)await k.move(win,[X(start)+.8,0,Z],380,.8)}
 await k.wait(200);
 const tint=(o,col)=>k.tint(o.children[0].material,col);
 const tone=r.repeat||r.skip?C.green:r.ok?C.green:C.gold;
 for(let i=start;i<start+3;i++)if(list[i])tint(list[i],r.repeat&&i<=last?C.red:tone);
 if(r.skip){const i=last+1;tint(list[i],C.red);await k.hop(list[i])}
 if(r.repeat){await k.hop(list[start])}
 await k.wait(400);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>{const t=s.v===0?0:2,ch=s.v===0?'an insert above the page':'two rows with the same time';
  if(c.a===2)return 'Time and ID do keep your place, but you tested another change. This round is about '+ch+'.';
  if(c.b!==t)return (c.a===0?'A row count moves when the list changes':'A time alone cannot tell tied rows apart')+', and this round is about '+ch+'.';
  if(c.a===0)return s.v===0?'The new row pushed everything down one place, so the same row count showed a row you had already read.':'Skipping a number of rows does not say which row you saw last. Every earlier row is still counted and thrown away.';
  return s.v===0?'No row was repeated here, but rows in this list can share a time, so a time alone can lose some of them.':'The next page asked for later times only, so the unread row with the same time was skipped.'},
 break:(s,c)=>{const fail=s.v===0?'repeat':'skip';
  if(c.a===2)return 'The next page started after one exact row, found by time and ID, so changes above could not move your place.';
  if(c.a===1)return c.b===2?'A row was missed, but because of the tied times. The question asks for a failure of paging by row count.':'A time mark does not move when rows above come or go, so no row was repeated or skipped.';
  if(c.b===2)return 'No row was added or removed above, so the row count still pointed to the same place. Nothing was '+(s.v===0?'repeated.':'skipped.');
  return c.b===1?'Deleting above made a row get skipped. The question asks to make a row '+fail+' after an insertion.':'Inserting above made a row repeat. The question asks to make a row '+fail+' after a deletion.'},
};
