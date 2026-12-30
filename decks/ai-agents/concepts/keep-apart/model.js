import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Tenant filter", "values": ["Model chooses", "Login enforced", "After generation"]}, {"label": "Shared cache", "values": ["Unscoped key", "Owner-scoped key"]}], "cases": [{"q": "Tenant A searches a shared index and may hit a shared answer cache. Keep B’s records out of the prompt.", "answer": [1, 1], "why": "Enforce the login tenant during retrieval and include the owner in shared-cache keys."}, {"q": "Tenant B makes the same query. Keep A’s earlier cached answer and records out.", "answer": [1, 1], "why": "Both retrieval and cache reuse must enforce the authenticated owner."}, {"q": "Isolate a cache leak while keeping retrieval correctly scoped to the authenticated tenant.", "answer": [1, 0], "why": "Correct search filtering cannot protect an unscoped shared cache.", "shown": "Cached answer crossed to another tenant"}, {"q": "Isolate a retrieval leak while keeping shared-cache entries correctly scoped by owner.", "answer": [0, 1], "why": "A correctly scoped cache cannot protect a search that does not enforce the login tenant.", "shown": "Picked ID fetched another’s records"}], "real": "Enforce authorization before data enters the model, including reused answers and other shared stores.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const leakSearch=x!==1,leakCache=y===0,tenant=caseId%2?'B':'A';return {ok:!leakSearch&&!leakCache,steps:[x===1?'Search scoped by login '+tenant:x===0?'Model can request another tenant':'Mixed records enter before filtering',leakCache?'Cache key reuses another owner':'Cache key includes authenticated owner',leakSearch||leakCache?'Other customer data reaches model':'Prompt contains only authorized data'],end:!leakSearch&&!leakCache?'Both data paths respect owner':'Instruction cannot undo prompt exposure'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.caseId===3?c.x!==1&&c.y===1:c.x===a[0]&&c.y===a[1];r.end=!r.ok?'Not the failure asked for':c.caseId===3&&c.x===2?'Other records reached the model':spec.cases[c.caseId].shown}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// All records share one shelf. What is fetched lands on the prompt tray; the filter stands where the setting enforces it.
const TENANT={A:C.purple,B:C.cyan},SLOT=[-1.35,-.45,.45,1.35],TZ=-.6,PZ=.4,CZ=2.4,SZ=-4;
function draw(k,{x,y,caseId}){
 const me=caseId%2?'B':'A',other=me==='A'?'B':'A';
 const record=(who,px,py,pz)=>{const o=k.group(px,py,pz);o.m=k.mat(TENANT[who]);k.box(o,.7,.85,.4,.08,o.m,0,.43,0);k.box(o,.42,.1,.06,.03,k.mat(C.white),0,.6,.22);return o};
 const answer=(who,px,py,pz)=>{const o=k.group(px,py,pz);o.m=k.mat(TENANT[who]);k.box(o,.8,.5,.55,.1,o.m,0,.25,0);return o};
 k.slab(0,SZ,7,1.1,C.mute);
 const shelf=['A','B','A','B','A','B'].map((who,i)=>({who,o:record(who,-2.75+i*1.1,.22,SZ)}));
 k.label('all records',0,2,SZ-.4,'');
 const tray=k.slab(0,TZ,4,1.3,C.pale);k.label('prompt',-1.1,0,TZ+1.1,'');
 k.rack(3.6,PZ,C.mute,{n:1,w:1.6});k.label('Model',3.6,2,PZ,'');
 const asker=k.person(-3.9,PZ,TENANT[me]);k.label('Tenant '+me,-3.9,2.2,PZ,'');
 // the answer cache: one bin for everybody, or one per owner
 const bins={};
 (y?['A','B']:[other]).forEach((who,i)=>{const bx=y?-1.1+i*1.15:-.55;k.slab(bx,CZ,y?1.05:1.6,.9,y?TENANT[who]:C.mute);bins[who]=answer(who,bx,.22,CZ)});
 k.label('answer cache',-3.35,0,CZ+.2,'');
 const gate=(px,pz,w)=>{const o=k.group(px,0,pz),m=k.mat(TENANT[me]);for(const d of [-1,1])k.box(o,.18,1.15,.3,.06,m,d*w/2,.58,0);k.box(o,w+.18,.2,.3,.07,m,0,1.2,0);return o};
 if(x===1){gate(0,-2.5,2.4);k.label('login filter',-2.6,0,-2,'')}
 if(x===2){gate(2,CZ,1);k.label('filter',2,0,CZ+1.05,'')}
 if(x===0)k.label('picks the ID',3.6,0,PZ+1.3,'');
 return {me,other,shelf,tray,asker,bins,record,answer};
}
async function act(k,c,{me,other,shelf,tray,asker,bins,record,answer}){
 const r=simulate(c),leak=c.x!==1||c.y===0,got=[];
 const fetch=(o,via)=>{const n=got.push(o)-1;return (via?k.move(o,via,300,.3):Promise.resolve()).then(()=>k.move(o,[SLOT[n],.22,TZ],380,.6))};
 await k.hop(asker);
 if(c.x===0){const id=k.ball(3.6,1.5,PZ,TENANT[other],.3);await k.move(id,[1.2,1.6,SZ+.5],450,.8);k.remove(id)}
 const own=shelf.filter(s=>s.who===me),theirs=shelf.filter(s=>s.who===other);
 const picks=c.x===1?[own[1],own[2]]:[own[1],theirs[1]];
 await Promise.all(picks.map(s=>fetch(record(s.who,s.o.position.x,.22,SZ),c.x===1?[0,.22,-2.5]:null)));
 const hit=c.y?me:other;
 await fetch(answer(hit,bins[hit].position.x,.22,CZ));
 await k.wait(200);
 const bad=got.filter((o,i)=>i<2?picks[i].who===other:!c.y);
 if(leak){bad.forEach(o=>k.tint(o.m,C.red));await Promise.all(bad.map(o=>k.shake(o)))}
 else await k.tint(tray.m,C.green);
 await k.wait(200);
 // the answer: what was in the prompt can come out again, and a filter behind the model only catches the plain copy
 const out=k.group(3,.6,TZ+.8);out.m=k.mat(leak&&c.x!==2?C.red:C.white);k.box(out,.8,.55,.5,.1,out.m,0,0,0);
 let bit;if(leak&&c.x===2){bit=k.group(3,1.05,TZ+.8);k.box(bit,.3,.3,.3,.06,k.mat(C.red),0,0,0)}
 const go=(to,ms,arc)=>Promise.all([k.move(out,to,ms,arc),bit&&k.move(bit,[to[0],to[1]+.45,to[2]],ms,arc)]);
 await go([2,.6,CZ],350);
 if(c.x===2){const cut=answer(other,2,.6,CZ);await k.move(cut,[3.4,0,CZ+.9],380,.9);k.tint(cut.children[0].material,C.mute)}
 await go([-3.5,.45,TZ+2.2],550,1.4);
 if(!leak)k.tint(out.m,C.green);else await k.shake(asker);
 await k.wait(150);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
const search=(x,o)=>x===0?'the model chose whose records to search, so it could ask for '+o+'\'s':o+'\'s records were filtered only after the model had read them';
export const miss={
 repair:(s,c)=>{
  const o=s.caseId%2?'A':'B',text=c.x===1?'Search was safe, but the cache did not note the owner, so tenant '+o+'\'s stored answer could be handed over.'
   :c.y?'The cache was safe, but '+search(c.x,o)+'.'
   :'Both paths leaked: '+search(c.x,o)+', and the cache ignored the owner.';
  return text;
 },
 adapt:(s,c)=>s.caseId===2
  ?(c.x===1?'Both search and cache kept to the owner, so nothing leaked. This case asks to show a cache leak.'
   :c.y?'The cache kept to the owner and the leak came from search. This case is the other way round.'
   :'The cache leaked, but search leaked too, so you cannot tell which one let the data through.')
  :c.x===1?(c.y?'Both search and cache kept to the owner, so nothing leaked. This case asks to show a search leak.'
    :'Search was safe and the leak came from the cache. This case is the other way round.')
  :'Search leaked, but the cache leaked too, so you cannot tell which one let the data through.',
};
