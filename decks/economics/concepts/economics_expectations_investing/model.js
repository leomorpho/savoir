// What a price already assumes: news against expectations, and growth read backwards from a price.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {flag} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// A £200 share that pays £10 next year and grows for ever needs growth = required return − 5%.
export const implied=req=>req-5;
export function news({report='record',assumed='same'}){
 const delivered=report==='record'?8:3,expected=delivered+{low:-2,same:0,high:2}[assumed];
 return {delivered,expected,move:Math.sign(delivered-expected)};
}
export const tasks={
 surprise:{
  make:r=>({task:'surprise',report:pick(r,['record','loss']),assumed:'same',show:['assumed']}),
  q:s=>s.report==='record'?'The firm reports a record profit. Make its shares fall anyway.':'The firm reports another loss. Make its shares rise anyway.',
  solved:(s,c)=>news(c).move===(s.report==='record'?-1:1),
  answer:s=>({assumed:s.report==='record'?'high':'low'}),
  why:s=>s.report==='record'?'The price had already counted on even more, so a record is a disappointment.':'The price had counted on something worse, so a loss can still be good news.',
  real:'A change in the return investors require can also move a price.'},
 other:{
  make:r=>({task:'other',other:pick(r,['higher','lower']),guess:'none',show:['guess']}),
  q:s=>'Analyst A needs 8% a year and reads 3% growth from a £200 share. Analyst B needs a '+s.other+' return. What growth does B read?',
  solved:(s,c)=>c.guess===(s.other==='higher'?'more':'less'),
  answer:s=>({guess:s.other==='higher'?'more':'less'}),
  why:s=>'With the same price and next payment, a '+s.other+' required return needs '+(s.other==='higher'?'more':'less')+' growth to justify that price.',
  real:'A price never states a growth forecast without an assumed return.'},
};
export const miss={
 surprise:(s,c)=>c.assumed==='same'?'The news matched what the price already assumed, so there is nothing new to move it.'
  :s.report==='record'?'The price assumed less than was delivered. Beating that lifts the shares.':'The price assumed a better result than this. The loss disappoints and the shares fall.',
 other:(s,c)=>c.guess==='none'?'No answer was chosen. Keep the price and next payment fixed, then see how the required return moves growth.'
  :c.guess==='same'?'The price is the same, but the return B asks for is not, so the growth that justifies it must differ.'
  :'It runs the other way. The two move together when price and next payment are held fixed.',
};
export const figures={surprise:{report:'record',assumed:'same',show:['assumed']},backwards:{need:8,show:['need']}};
export const button='Publish the news';
export const settings=s=>shown([
 choices('assumed','Price had assumed',{low:'Worse',same:'Just this',high:'Even better'}),
 choices('guess','B reads',{none:'Choose',less:'Less growth',same:'The same',more:'More growth'}),
 choices('need','Return required',{8:'8% a year',10:'10% a year'}).map((v,i)=>i===2?v.map(([k,t])=>[+k,t]):v),
],s);
function surprise(g,c){
 const r=news(c),k=.32;
 const col=(x,h,colour)=>{const o=g.group(x,.08,0);g.box(o,1.4,h*k,1,.04,g.mat(colour),0,h*k/2,0);return o};
 g.slab(-1.8,0,5.4,1.8,C.floor,.08);
 g.label('Assumed',-3,0,2.1);g.label('Delivered',-.7,0,2.1);
 g.slab(3.6,0,2.4,1.8,C.mist,.08);g.label('Share price',3.6,0,2.1);
 const price=g.group(3.6,1.6,0);const pm=g.mat(C.gold);g.box(price,1.5,.6,.8,.1,pm,0,0,0);
 const tag=g.label('',0,0,4.1,'num none');
 const events=[
  a=>{const o=col(-3,r.expected,C.grey);if(a)g.hop(o);return 'The price already counts on this result.'},
  a=>{const o=col(-.7,r.delivered,C.purple);if(a)g.hop(o);return c.report==='loss'?'The firm delivers: another loss, this big.':'The firm delivers a record profit.'},
  a=>{const y=1.6+r.move*1.3;if(a)g.move(price,[3.6,y,0],700);else price.position.y=y;
   if(r.move)pm.color.set(r.move>0?C.green:C.red);tag.set(['Shares fall','No change','Shares rise'][r.move+1],'num');
   return r.move?'Only the gap between delivered and assumed moves the price.':'The news was expected, so the price stays put.'},
 ];
 // For a loss, the columns stand for how good the result is: taller is less bad.
 return steps(r,c.task?tasks.surprise.solved(c,c):r.move<0,c.report==='loss'?'Taller means a better result. The price moves on the gap.':'Taller means a better result. Watch the gap to what was assumed.',events,1100);
}
function backwards(g,c){
 const req=c.task?(c.other==='higher'?10:6):c.need,b=c.task?implied(req):implied(c.need);
 const X=v=>-3.9+v*1.3;
 g.link([X(0),0],[X(6),0],C.steel,.3);
 for(let v=1;v<=6;v++){g.slab(X(v),0,.08,.6,C.dark,.1);g.label(v+'%',X(v),0,1)}
 g.label('Growth the price needs',0,0,2.4);
 const tag=g.label('',0,0,-3.3,'num none');
 const events=[];
 if(c.task){
  flag(g,X(3),-.5,C.blue);g.label('A',X(3),2.1,-.5,'id a');
  const shown=c.guess==='more'?5:c.guess==='less'?1:c.guess==='same'?3:null;
  events.push(()=>'B needs a '+c.other+' return than A, on the same share and payment.');
  events.push(a=>{if(shown==null)return 'No reading was chosen for B.';const f=flag(g,X(shown),-1.5,C.purple);g.label('B',X(shown),2.1,-1.8,'id b');if(a)g.hop(f);return 'Your flag for B goes here.'});
  events.push(()=>{const f=flag(g,X(b),.5,C.green);return 'The price needs B to read '+b+'%: '+(c.other==='higher'?'a higher':'a lower')+' return asks for '+(c.other==='higher'?'more':'less')+' growth.'});
  return steps({b},tasks.other.solved(c,c),'A needs 8% and reads 3% growth. Where does B land?',events,1100);
 }
 events.push(()=>'£200 buys £10 next year. The rest of the return must come from growth.');
 events.push(a=>{const f=flag(g,X(b),-.5,C.blue);if(a)g.hop(f);tag.set('Needs '+b+'%','num');return 'Asking '+c.need+'% a year means the price needs '+b+'% growth.'});
 return steps({b},true,'The price is fixed at £200. Watch the growth it implies.',events,1100);
}
export const timeline=(g,c)=>c.task==='other'||c.need&&!c.task?backwards(g,c):surprise(g,c);
