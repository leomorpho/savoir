// A time axis shared by the Python models. Rules and events live in each model.
import {C} from '../../../cards/stage.js';
export const event=(lane,start,end,label,kind='done')=>({lane,start,end,label,kind});
export function render(spec,simulate){return function(g,ui,s,{onChange=()=>{},onSent=()=>{}}={}){
 let cfg={...s},epoch=0,objects=[],tags=[];
 const controls=spec.controls.map((c,i)=>g.label('',i?2.7:-2.7,1.7,-4.9,'pill btn blue'));
 controls.forEach(l=>Object.assign(l.el.style,{width:'44%',boxSizing:'border-box',whiteSpace:'normal'}));
 const z=[-1.6,.9,3.4],x=t=>-2.8+t*1.2;
 spec.lanes.forEach((name,i)=>{g.label(name,-4.45,0,z[i],'');g.link([-3.1,z[i]],[5,z[i]],C.floor,.45)});
 g.label('earlier → later',.8,0,5.2,'');
 function erase(){objects.forEach(g.remove);objects=[];tags.forEach(t=>t.el.remove());tags=[]}
 // Words stand above their block, on the page, so they read in light and dark. A word that would run into the one before it moves right, or is left out.
 function draw(r,finished=false,until=-1){erase();const free=[-9,-9,-9];for(const e of [...r.events].sort((a,b)=>a.start-b.start)){if(until>=0&&e.start>until)continue;
  const w=Math.max(.3,(e.end-e.start)*1.2-.1),mid=(x(e.start)+x(e.end))/2,done=finished||e.end<=until;
  const color=done?(e.kind==='fail'?C.red:e.kind==='wait'?C.white:C.green):C.grey;
  objects.push(g.slab(mid,z[e.lane],w,1,color,.4));
  const word={returns:'end',returned:'end',timeout:'limit',released:'free',stopped:'stop',occupied:'busy',unfinished:'pending',continues:'runs',cleanup:'clean',refuse:'no','A takes':'A','B takes':'B','next item':'next','normal flow':'goes on','cancel seen':'stopped','reads error':'read','holds task':'holds','await jobs':'await','ignores stop':'ignores','still queued':'queued'}[e.label]||e.label;
  const half=word.length*.11+.1,at=Math.max(mid,free[e.lane]+half);
  if(at>e.start*1.2-2.8+w+.2||at+half>5.6)continue;
  free[e.lane]=at+half;const t=g.label(word,at,.4,z[e.lane]-1.05,'');t.el.style.fontSize='11px';tags.push(t);
 }}
 function paint(){controls.forEach((l,i)=>{const c=spec.controls[i];l.set(c[0]+'<i>'+c[2][cfg[c[1]]]+'</i>','pill btn blue')});draw(simulate(cfg))}
 function change(c){epoch++;cfg={...cfg,...c};ui.out(null);paint()}
 spec.controls.forEach((c,i)=>g.button(i?2.7:-2.7,1.7,-4.9,4.9,1.6,c[0],()=>{change({[c[1]]:(cfg[c[1]]+1)%3});onChange({...cfg})}));
 async function run(){const me=++epoch,r=simulate(cfg);ui.out(null);for(let t=0;t<=6;t++){draw(r,false,t);await new Promise(resolve=>setTimeout(resolve,320));if(me!==epoch)return}draw(r,true);ui.out(r);onSent({...cfg},r)}
 change({});return {set:change,run};
}}
export function outcome(r,s,o,span){return r?span(r.ok?'good':'bad',(r.ok?'✓ ':'✗ ')+r.summary):span('dim','Each block is time on one lane. White waits, green ends, red fails.')}
export const allSettings=()=>[0,1,2].flatMap(mode=>[0,1,2].map(policy=>({mode,policy})));
