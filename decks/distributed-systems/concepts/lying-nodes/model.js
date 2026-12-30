import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {traceModel} from '../../flow.js';
export function simulate(c){const {v0:a,v1:b,v2:d,variant=0}=c;
const liar=a===2,both=liar,detected=liar&&!!b,conflict=both&&!(detected&&d),ok=liar&&!!b&&!!d;
 return {ok,summary:conflict?'Two leaders won at once':liar?'Reports clashed, so both stopped':a===1?'No majority, so nobody won':'No liar here to catch',steps:[{name:'Shared voter',text:['one honest vote','no reply','yes to both'][a],bad:liar},{name:'Evidence',text:detected?'reports conflict':b?'reports agree':'local only',bad:liar&&!detected},{name:'Decision',text:conflict?'two values win':liar?'refuse conflict':'at most one wins',bad:conflict}]};
}
export const spec={
 "controls": [
  {
   "name": "Shared node",
   "values": [
    "honest",
    "silent",
    "lies twice"
   ]
  },
  {
   "name": "Evidence",
   "values": [
    "local votes",
    "compare reports"
   ]
  },
  {
   "name": "Decision",
   "values": [
    "accept majority",
    "stop on conflict"
   ]
  }
 ],
 "context": [
  "A and B each need C’s vote",
  "C votes in the election between A and B"
 ],
 "fixQ": [
  "Make a lying shared voter visible and refuse conflicting local majorities.",
  "Make a lying shared voter visible and refuse conflicting local majorities."
 ],
 "breakQ": [
  "Compare reports, but let both candidates win when C votes for both.",
  "Set a rule to stop on conflict, but let C vote twice without either side finding out."
 ],
 "fixWhy": "A lying shared voter invalidates the ordinary overlap argument. Compare evidence and stop on conflict; this illustration detects equivocation but is not a complete Byzantine consensus protocol.",
 "breakWhy": "The overlapping voter can say yes to both sides. Each side then sees a majority. Local counts alone cannot reveal the contradiction, and seeing it does not help if you still accept it.",
 "real": "An equivocal voter can approve both. Honest-overlap reasoning no longer applies; stronger protocols and evidence comparison are needed."
};
spec.run=simulate;
spec.breaks=(r,c)=>c.v0===2&&(c.variant===0?c.v1===1&&c.v2===0:c.v1===0&&c.v2===1);
export const {tasks,figures,button,result,settings,controls,judge}=traceModel(spec);
// Two candidates in two rooms. Voter C stands in the wall between them and is the deciding vote for both.
const A=-3,B=3,Z=-1.2,INK=[C.purple,C.cyan],NEUTRAL=C.mute;
function draw(k,c){
 [A,B].forEach(x=>k.slab(x,-1.5,3.4,4.4,C.floor,.12));
 const wall=(z,d,h)=>{const g=k.group(0,0,z);k.box(g,.25,h,d,.05,k.mat(C.dark),0,h/2,0);return g};
 wall(-3.3,1.4,.6);wall(.4,1.6,c.v1?.15:.8);          // a low wall lets the two sides compare what they heard
 const cands=[A,B].map((x,i)=>{const p=k.person(x,Z,INK[i]);p.scale.setScalar(.85);k.label(['A','B'][i],x+(i?.9:-.9),1,Z,'num');return p});
 const voter=k.person(0,-1.45,c.v0===1?C.grey:NEUTRAL);
 if(c.v0===2){voter.children[1].position.x=-.3;const h=k.group(0,0,0,voter);k.put(h,voter.children[1].geometry,k.mat(C.skin),.3,1.5,0)}
 if(c.v0===1){voter.scale.y=.6;voter.rotation.z=.35}
 k.label('voter C',0,2.5,-1.45,'');
 // each candidate has two of the two votes it needs in this tray: its own is in
 const own=[A,B].map((x,i)=>{k.slab(x,.45,1.9,.75,C.white,.16);const t=k.group(x-.45,.4,.45);k.box(t,.6,.3,.45,.07,k.mat(INK[i]),0,0,0);return t});
 let stop;if(c.v2){stop=k.group(0,0,2.5);k.box(stop,.14,.8,.14,.04,k.mat(C.dark),0,.4,0);const d=k.disc(0,.8,0,.55,.14,C.blue);d.rotation.x=Math.PI/2;stop.add(d);d.position.set(0,1,0);
  k.label('stop on conflict',0,.1,3.2,'')}
 return {cands,voter,stop};
}
async function act(k,c,{cands,voter,stop}){
 const side=[A,B];
 const vote=async i=>{const t=k.group(0,1.3,-1.45);t.m=k.mat(NEUTRAL);k.box(t,.6,.3,.45,.07,t.m,0,0,0);await k.move(t,[side[i]+.45,.4,.45],700,1.2);return t};
 const votes=c.v0===2?await Promise.all([vote(0),vote(1)]):c.v0===0?[await vote(0)]:[];
 if(c.v0===1)await k.shake(voter);
 const crown=i=>{const g=k.group(side[i],3.3,Z);g.m=k.mat(C.white);k.box(g,.8,.2,.5,.05,g.m,0,0,0);for(const d of [-.3,0,.3])k.box(g,.16,.34,.3,.05,g.m,d,.24,0);return g};
 const crowns=await Promise.all(votes.map(async(_,i)=>{const g=crown(i);await k.move(g,[side[i],1.75,Z],400);return g}));
 const say=(t,cls)=>k.label(t,0,3.6,-2.6,'pill '+cls);
 await k.wait(300);
 if(c.v1&&votes.length){                               // the receipts go over the wall
  const rec=await Promise.all(votes.map(async(v,i)=>{const o=k.group(...v.position.toArray());o.m=k.mat(NEUTRAL);k.box(o,.6,.3,.45,.07,o.m,0,0,0);
   await k.move(o,[votes.length>1?(i?.3:-.3):0,1.1,.45],500,.7);return o}));
  if(rec.length>1){await Promise.all(rec.map(o=>k.tint(o.m,C.red)));await Promise.all(rec.map(o=>k.shake(o)))}
 }
 if(c.v0===2){
  if(c.v1&&c.v2){await k.hop(stop);crowns.forEach(k.remove);cands.forEach(p=>k.tint(p.m,NEUTRAL));say('both stopped','green')}
  else{await Promise.all(crowns.map(g=>k.tint(g.m,C.red)));cands.forEach(k.shake);say('two leaders','bad')}
 }else if(votes.length){await k.tint(crowns[0].m,C.green);say('A leads','green')}
 else say('nobody wins','off');
 await k.wait(500);
 return judge(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fix:(s,c)=>c.v0===0?'C was honest and voted only once, so A alone led. There was no lie to make visible, and nothing tested your checks.'
  :c.v0===1?'C never answered, so A and B had one vote each and nobody led. A silent voter is not a lying one, so there was no conflict to catch.'
  :!c.v1?(c.v2?'You set a rule to stop on a conflict, but A and B never compared reports. Neither saw the double vote, so both became leader.'
    :'Each side counted only its own votes and accepted the majority. C said yes to both, so two leaders won and nobody noticed.')
  :'A and B compared reports and saw that C voted twice, but they still accepted their majorities. Two leaders won anyway.',
 break:(s,c)=>c.v0===0?'C voted only once, so only A got a majority. Two leaders need a voter that says yes to both sides.'
  :c.v0===1?'C said nothing, so A and B stayed at one vote each and nobody won. The failure needs C to vote for both.'
  :c.variant===0?(!c.v1?'Both candidates won, but they never compared reports. The task is for them to compare, see the double vote, and still both win.'
    :'The reports showed the double vote and both candidates stopped. Nobody led, so the two-leader failure did not happen.')
  :c.v1?(c.v2?'They compared reports, found the double vote and both stopped. The task needs C\'s lie to stay unseen, even with the stop rule set.'
     :'Two leaders won, but the sides compared reports and saw the lie, then accepted it. The task needs a stop rule and a lie nobody sees.')
  :'Two leaders won and nobody saw the lie, but no stop rule was set. The task is to show that the rule alone does not help.',
};
