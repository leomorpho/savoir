import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const seat=!a,answer=!!b,latest=!d,partitionBad=seat&&answer,fit=variant?!!a&&answer&&!!d:seat&&!answer&&latest;
 return {ok:fit,summary:!fit&&seat===!!variant&&answer!==seat&&latest===seat?(seat?'Fine for seats; likes asked':'Fine for likes; seats asked'):seat?(answer?'Last seat sold twice':latest?'Cut-off shop refused the sale':'Connected sale skipped the check'):!answer?'Cut-off site showed no count':latest?'Answered, but connected reads waited':'Old count shown, then instant reads',steps:[{name:'Split site',text:answer?'local reply':'request refused',bad:partitionBad},{name:'Data promise',text:answer?'may be stale':'freshness kept',bad:partitionBad},{name:'Connected',text:latest?'network wait':'local speed',bad:!variant&&!latest}]};
}
export const spec={
 "controls": [
  {
   "name": "Request",
   "values": [
    "last seat",
    "like count"
   ]
  },
  {
   "name": "Partition",
   "values": [
    "refuse",
    "answer local"
   ]
  },
  {
   "name": "Normal link",
   "values": [
    "wait for latest",
    "serve local"
   ]
  }
 ],
 "context": [
  "Remote site sold the last seat",
  "Remote site updated the like count"
 ],
 "fixQ": [
  "Choose the policy for a last-seat sale: never confirm stale stock, and verify freshness when connected.",
  "Choose a like-count policy that stays available during a split and favors speed when connected."
 ],
 "breakQ": [
  "Keep normal connected reads fresh, yet oversell the last seat during a split.",
  "Keep showing the like count during a split, but show how waiting for freshness adds delay when connected."
 ],
 "fixWhy": "During a split choose which promise the request needs. Refuse an uncertain seat sale; a stale like count can remain useful. Connected freshness still costs a round trip.",
 "breakWhy": "A normal-path freshness check cannot cross a broken link. Conversely, a harmless stale count can stay available, while connected freshness still waits for coordination.",
 "real": "Refuse uncertain seat sales. A stale like count can stay available. Fresh connected reads require coordination."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.variant===0?c.v0===0&&c.v1===1&&c.v2===0:c.v0===1&&c.v1===1&&c.v2===0;
export const {tasks,figures,button,result,settings}=traceModel(spec);
// Two shops with one seat (or one like count) each, and the road between them cut. The left shop is the one cut off.
const X=[-2.8,2.8],Z=-2.6,NEUTRAL='#8a94a6',ME='#7b61d1',THEM='#0fa3b1';
function draw(k,c){
 const seat=!c.v0;
 const shops=X.map(x=>{const g=k.group(x,0,Z-.9);k.box(g,2.4,1.5,.8,.08,k.mat(C.white),0,.75,0);k.box(g,2.7,.25,1.1,.08,k.mat(NEUTRAL),0,1.63,0);return g});
 k.label('this shop',X[0],2.45,Z-.9,'');k.label('other shop',X[1],2.45,Z-.9,'');
 // the road, cut in the middle until it is mended
 for(const d of [-1,1])k.link([d*2.2,Z],[d*.45,Z],NEUTRAL,.35);
 const gap=k.group(0,0,Z),cut=k.mat(C.red);for(const a of [.7,-.7]){const b=k.box(gap,1,.12,.14,.04,cut,0,.15,0);b.rotation.y=a}
 const road=k.label('link cut',0,.9,Z,'pill');
 let chairs,counts;
 if(seat){
  chairs=X.map(x=>{const g=k.group(x,0,Z+.3),m=k.mat(C.white);k.box(g,.75,.14,.7,.04,m,0,.5,0);k.box(g,.75,.8,.14,.04,m,0,.95,-.3);for(const a of [-.28,.28])k.box(g,.1,.5,.5,.03,k.mat(C.dark),a,.25,0);g.m=m;return g});
  const sold=k.person(X[1],Z+.45,THEM);sold.scale.setScalar(.75);sold.position.y=.25;
  k.label('one seat left',X[0],.1,Z+1.25,'');
 }else counts=[41,42].map((n,i)=>k.label('&#9829; '+n,X[i],1,Z+.3,'num'));
 // a shop that refuses keeps its shutter ready above the door
 let shutter;if(!c.v1){shutter=k.group(X[0],2.05,Z-.35);k.box(shutter,2.3,.3,.12,.04,k.mat(C.dark),0,0,0)}
 // a shop that checks first has a messenger waiting at its end of the road
 const scout=c.v2?null:k.ball(-1.75,.45,Z,C.blue,.22);
 const buyers=[-2.8,-1.1].map((x,i)=>{const p=k.person(x,.6+i*1.5,ME);p.scale.setScalar(.75);return p});
 return {seat,shutter,scout,buyers,chairs,counts,gap,road};
}
async function act(k,c,{seat,shutter,scout,buyers,chairs,counts,gap,road}){
 const [one,two]=buyers,say=(t,cls,z=-.7)=>k.label(t,z<1?.2:.9,.5,z,'pill '+cls);
 const desk=[X[0],seat?.25:0,Z+(seat?.45:1.1)];
 if(!c.v1){
  await k.move(shutter,[X[0],.75,Z-.35],350);shutter.children[0].scale.y=4.6;
  await k.move(one,[X[0],0,-.4],350);k.tint(one.m,NEUTRAL);await k.move(one,[-4.2,0,.9],500);
  say('refused','off');
 }else{
  await k.move(one,desk,650,.4);
  if(seat){
   await Promise.all([k.tint(one.m,C.red),k.tint(chairs[0].m,C.red),k.tint(chairs[1].m,C.red)]);await k.shake(one);say('sold twice','bad');
  }else{counts[0].set('&#9829; 41','num many');k.tint(one.m,C.gold);say('old count','gold')}
 }
 await k.wait(450);
 // later the road works again
 k.remove(gap);k.link([-.5,Z],[.5,Z],NEUTRAL,.35);road.set('link back','pill');
 if(shutter){shutter.children[0].scale.y=1;shutter.position.y=2.05}
 await k.wait(250);
 const at=[X[0]+(seat?-.9:0),0,Z+1.5];
 await k.move(two,at,500);
 if(scout){
  await k.move(scout,[1.9,.45,Z],500,.7);await k.move(scout,[-1.75,.45,Z],500,.7);
  if(seat){const t=k.person(X[0],Z+.45,THEM);t.scale.setScalar(.75);t.position.y=.25;k.tint(two.m,NEUTRAL);await k.move(two,[-1.1,0,2.1],400)}
  else{counts[0].set('&#9829; 42','num');k.tint(two.m,C.green)}
  say('checked first','green',2.1);
 }else{
  if(seat){await k.move(two,desk,400,.4);await Promise.all([k.tint(two.m,C.red),k.tint(chairs[0].m,C.red),k.tint(chairs[1].m,C.red)]);await k.shake(two)}
  else k.tint(two.m,C.green);
  say(seat?'no check':'instant',seat?'bad':'green',2.1);
 }
 await k.wait(500);
 return verdict(c);
}
const controls=spec.controls.map(({name,values},i)=>({key:'v'+i,name,values,at:[(i-1)*3.45,0,4.9],size:[3.2,2]}));
const verdict=c=>{const r=simulate(c);return {...r,achieved:c.target==='break'?spec.breaks(r,c):r.ok}};
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
