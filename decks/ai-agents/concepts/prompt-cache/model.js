import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Prompt order", "values": ["Time first", "Stable first"]}, {"label": "Reuse store", "values": ["Expired", "Warm"]}], "cases": [{"q": "Two requests share instructions but have different timestamps. Reuse the stable prefix with a warm store.", "answer": [1, 1], "why": "Stable instructions must precede changing text, and the stored work must still exist."}, {"q": "The cache has expired. Arrange the next prompt well without claiming an immediate hit.", "answer": [1, 0], "why": "Stable-first ordering helps later calls; expiry still makes this call process the whole prompt."}, {"q": "Reproduce a miss despite warm stored work and identical instruction text appearing somewhere in both prompts.", "answer": [0, 1], "why": "A changed first block prevents later identical blocks from extending a matching prefix.", "shown": "Warm cache, yet nothing reused"}, {"q": "Reproduce a miss despite ideal stable-first prompt order, without changing the stable text.", "answer": [1, 0], "why": "Ordering is necessary for reuse but cannot revive expired work.", "shown": "Good order, but cache expired"}], "real": "A cache reuses matching input work, not an old answer, and a warm entry is never guaranteed.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const hit=x===1&&y===1,wantCold=caseId%2===1;return {ok:x===1&&(wantCold?y===0:hit),steps:[x?'Instructions → changing time':'Changing time → instructions',hit?'Prefix blocks reused':'All input blocks processed',hit?'New reply generated after hit':'New reply generated after miss'],end:x===0?'Changed first block breaks prefix':wantCold&&hit?'This round requires an expired store':!wantCold&&!hit?'Stored work unavailable':'Prefix behavior reproduced'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&c.y===a[1];r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// Two requests as two trains of blocks: rules, tools and the time. Equal blocks are reused from the left until the first difference.
const ROW=[-3.1,1.5],W={rules:2.3,tools:1.6,time:1.1},MX=3.7;
function draw(k,c){
 const train=(z,second)=>{
  let x=-4.6;
  return (c.x?['rules','tools','time']:['time','rules','tools']).map(kind=>{
   const w=W[kind],o=k.group(x+w/2,.22,z),ink=k.mat(C.dark);o.kind=kind;o.m=k.mat(C.white);x+=w+.12;
   k.box(o,w,.6,1.2,.09,o.m,0,.3,0);
   if(kind==='rules')for(const d of [-.3,0,.3])k.box(o,w-.6,.05,.1,.02,ink,0,.62,d);
   if(kind==='tools')for(const d of [-.35,.35])k.box(o,.42,.07,.42,.03,ink,d,.62,0);
   // the time differs between the two requests
   if(kind==='time')for(const d of second?[-.22,.22]:[0]){const dot=k.disc(d,.6,0,.17,.08,C.dark);o.add(dot)}
   return o;
  });
 };
 // the cache: work kept from request 1, gone when it has expired
 k.slab(-1.95,ROW[0],5.6,1.7,c.y?C.pale:C.mute,.2);
 const first=train(ROW[0],false),second=train(ROW[1],true);
 if(!c.y)first.forEach(o=>{o.scale.y=.3;o.m.color.set(C.grey)});
 k.label(c.y?'request 1, cached':'request 1, expired',-2.2,2.1,ROW[0],'');k.label('request 2',-3.4,0,ROW[1]+1.5,'');
 for(const o of second)k.label(o.kind,o.position.x,1.55,ROW[1],'');
 const model=k.rack(MX,-.5,C.blue,{w:1.7,n:2});k.label('Model',MX,2.8,-.5,'');
 return {first,second,model};
}
async function act(k,c,{first,second,model}){
 const r=simulate(c);let same=!!c.y;
 await k.wait(300);
 for(const [i,o] of second.entries()){
  same=same&&o.kind===first[i].kind&&o.kind!=='time';
  if(same){k.tint(first[i].m,C.green);await k.hop(o);k.tint(o.m,C.green)}
  else{                                     // worked through by the model, block by block
   k.tint(o.m,C.gold);await k.hop(o);
   const bit=k.ball(o.position.x,1.1,ROW[1],C.gold,.24);await k.move(bit,[MX,1,.4],360,1.2);k.remove(bit);await k.hop(model);
  }
 }
 model.lamp(r.ok?'ok':'bad');
 await k.wait(500);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId%2===0
  ?(c.x?'The order was right, but the stored work had expired. There was nothing to reuse, so every block was processed again.'
   :c.y?'The store was warm, but the changing time came first. The prompts differed at once, so nothing was reused.'
   :'The changing time came first and the stored work was gone. Every block was processed again, for two reasons.')
  :c.x?'The order is good, but this round says the cache has expired. A warm store claims a hit that cannot happen here.'
  :c.y?'The cache has expired in this round, yet it was set as warm. With the time first, even later calls could reuse nothing.'
  :'The expiry is right, but the time still comes first. Later calls will differ at the first block and reuse nothing.',
 adapt:(s,c)=>s.caseId===2
  ?(c.x?(c.y?'The stable blocks came first and were still stored, so they were reused. No miss happened.'
     :'It missed, but only because the store had expired. This case asks for a miss while the stored work is still warm.')
    :'It missed, but the store had expired, so the miss proves nothing about order. The stored work must still be warm.')
  :c.x?'With the stable blocks first and a warm store, the work was reused. No miss happened.'
  :c.y?'It missed because the changing time came first. This case asks for a miss although the order is ideal.'
  :'It missed, but the order was not ideal: the changing time came first. The miss must happen with stable text first.',
};
