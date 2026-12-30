import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Source", "values": ["Model memory", "Old catalogue", "Live catalogue"]}, {"label": "ID match", "values": ["Similar name", "Exact code"]}], "cases": [{"q": "Today’s price of part AB-17 changed this morning. Fetch the current exact record.", "answer": [2, 1], "why": "Use the live catalogue and verify the exact part code."}, {"q": "Reproduce last month’s archived price for AB-17, not today’s price.", "answer": [1, 1], "why": "Use the dated archive and match the exact identifier for a historical question."}, {"q": "Isolate stale evidence: today’s exact ID of plan PLUS-A is matched, but the returned price belongs to last month.", "answer": [1, 1], "why": "The identifier is correct, but the archived evidence cannot establish today’s price.", "shown": "Right part, last month's price"}, {"q": "Isolate an identity error: the evidence is from today, but belongs to a neighboring plan, not PLUS-A.", "answer": [2, 0], "why": "Freshness cannot compensate for retrieving the wrong plan.", "shown": "Today's price, wrong part"}], "real": "Match the requested item and time period; semantic similarity and freshness solve different problems.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const historical=caseId===1,fresh=x===2,correctDate=historical?x===1:fresh,exact=y===1;return {ok:correctDate&&exact,steps:[['Training snapshot','Last month’s archive','Current live source'][x],exact?'Requested exact ID found':'Similar item found; wrong ID',correctDate&&exact?'Evidence answers this question':!exact?'Answer belongs to another item':'Evidence from wrong date'],end:correctDate&&exact?'Identity and date both match':'Plausible fact, wrong record or date'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// Three places to look, each with the asked part (square mark) and a look-alike (round mark). The bars are the price of that date.
const SX=[-3.5,0,3.5],SZ=-2.4;
// (a box this thin cannot be round)
const dot=(k,parent,r,m,y,z)=>{const d=k.disc(0,y,z,r,.08,C.dark);d.children[0].material=m;d.rotation.x=Math.PI/2;parent.add(d)};
function card(k,x,y,z,square,bars){
 const o=k.group(x,y,z);o.body=k.mat(C.white);o.mark=k.mat(C.dark);o.price=k.mat(C.dark);o.scale.setScalar(1.15);k.box(o,1,1.35,.14,.06,o.body,0,0,0);
 if(square)k.box(o,.42,.42,.08,.03,o.mark,0,.33,.09);else dot(k,o,.26,o.mark,.33,.05);
 o.bars=[0,1,2].map(i=>k.box(o,.72,.15,.08,.03,o.price,0,-.52+i*.23,.09));o.bars.forEach((b,i)=>b.visible=i<bars);return o;
}
const names=c=>c.caseId<2?['AB-17','AB-18']:['PLUS-A','PLUS-B'];
function draw(k,c){
 k.rack(SX[0],SZ-.8,C.blue,{w:2.4,n:1});
 const book=k.group(SX[1],0,SZ-.5);for(const d of [-1,1])k.box(book,1.35,.16,1.5,.06,k.mat(C.grey),d*.68,.14,0).rotation.z=d*.16;
 const shelf=k.group(SX[2],0,SZ-.5);for(const d of [-1.3,1.3])k.box(shelf,.14,1.5,.6,.04,k.mat(C.dark),d,.75,0);k.box(shelf,2.7,.16,.8,.05,k.mat(C.dark),0,.35,0);
 const tags=SX.map((x,i)=>[0,1].map(j=>{const o=card(k,x+(j?.65:-.65),i?1.15:1.75,SZ,!j,i+1>2?2:i+1);return o}));
 ['model memory','old catalogue','live catalogue'].forEach((t,i)=>k.label(t,SX[i],3.1,SZ,''));
 // the lookup: a square key matches the code exactly, a round one only the look of the name
 const probe=k.group(SX[c.x],.1,-.7),pm=k.mat(C.white);k.box(probe,.55,.55,.55,c.y?.06:.27,pm,0,.3,0);
 const asked=card(k,-1.3,1.15,1.6,true,c.caseId===1?2:3);asked.scale.setScalar(1.7);
 k.label('asked '+names(c)[0]+'<i>'+(c.caseId===1?'last month':'today')+'</i>',-3.4,1.1,1.6,'');
 k.slab(1.6,1.6,1.9,1.2,C.grey,.1);
 return {tags,probe,asked};
}
async function act(k,c,{tags,probe,asked}){
 const r=simulate(c),historical=c.caseId===1,j=c.y?0:1;
 await k.wait(200);
 // this morning the price changed: only the live catalogue has it
 for(const o of tags[2]){o.bars[2].visible=true;k.hop(o)}
 await k.wait(550);
 await k.move(probe,[SX[c.x]+(j?.65:-.65),.1,-1.4],300);
 const picked=tags[c.x][j],bars=picked.bars.filter(b=>b.visible).length;
 const got=card(k,picked.position.x,picked.position.y,picked.position.z,!j,bars);
 await k.move(got,[1.6,1.15,1.6],750,1);await k.tween(200,q=>got.scale.setScalar(1.15+.55*q));
 const sameItem=!j,sameDate=bars===(historical?2:3);
 k.tint(got.mark,sameItem?C.green:C.red);k.tint(got.price,sameDate?C.green:C.red);
 k.label('got '+names(c)[j],3.6,1.1,1.6,sameItem&&sameDate?'':'bad');
 if(!(sameItem&&sameDate))await k.shake(got);else await k.hop(got);
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);

// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId===0?
   (c.x===0?(c.y?'The right part was asked for, but model memory was built before this morning, so its price is old.'
     :'Model memory is older than this morning, and matching a similar name brought up the wrong part.')
   :c.x===1?(c.y?'The part matched exactly, but the old catalogue still shows last month\'s price, not this morning\'s.'
     :'The old catalogue gave last month\'s price, and the similar name picked a look-alike part.')
   :'The source was current, but matching a similar name returned the price of the neighbouring part.')
  :(c.x===0?(c.y?'The part code matched, but model memory is not last month\'s dated record. It cannot give back the archived price.'
     :'Model memory is not last month\'s record, and matching a similar name picked another part.')
   :c.x===1?'The archive had the right month, but matching a similar name returned the old price of another part.'
   :c.y?'The part matched exactly, but the live catalogue gave today\'s price. The case asks for last month\'s.'
    :'The live catalogue gives today\'s price, not last month\'s, and the similar name also picked another part.'),
 adapt:(s,c)=>s.caseId===2?
   (c.x===0?(c.y?'The plan was right, but the price came from model memory, not from a dated record of last month.'
     :'Model memory is not last month\'s catalogue, and a similar name found another plan. The right plan was needed.')
   :c.x===1?'The price is from last month, but for a look-alike plan. Two faults are mixed, so the old date is not shown alone.'
   :c.y?'The exact code on the live catalogue gave today\'s price for the right plan. Nothing was out of date.'
    :'This gives today\'s price of another plan. The case asks for the reverse: the right plan with an old price.')
  :c.x===0?(c.y?'The exact code found the right plan in model memory. That is neither today\'s evidence nor the wrong item.'
    :'The wrong item came up, but from old model memory. The case needs evidence from today.')
  :c.x===1?(c.y?'The right plan came back with last month\'s price. That is a date failure, not a mix-up of items.'
    :'The similar name picked the neighbour, but from the old catalogue. Two faults are mixed, not just the wrong item.')
  :'The exact code on the live catalogue returned the right item at today\'s price, so no mix-up happened.',
};
