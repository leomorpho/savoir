import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {interactive} from '../../board.js';
export const spec={"controls": [{"label": "Pair presentation", "values": ["A then B only", "Both orders"]}, {"label": "Cross-check", "values": ["Repeat judge", "Human sample", "Length control"]}], "cases": [{"q": "The judge always chooses the first answer. Expose position bias and compare verdicts with human judgments.", "answer": [1, 1], "why": "Swap the pair and compare against a human sample; repeating a biased order proves only consistency."}, {"q": "The judge favors verbose answers. Swap positions and hold quality constant while varying length.", "answer": [1, 2], "why": "A length-controlled pair separates verbosity from answer quality; swaps address position separately."}, {"q": "Produce stable-looking repeated verdicts while leaving position bias untested.", "answer": [0, 0], "why": "Repeating the same biased presentation produces a stable winner, not a valid judgment.", "shown": "Same winner, order never tested"}, {"q": "Test both positions, yet leave the verbose winner’s length preference unexamined.", "answer": [1, 0], "why": "A preference that survives position swaps can still follow verbosity rather than quality.", "shown": "Long answer wins in either order"}], "real": "Consistency can be a stable bias. Test order, length and agreement with independent judgments separately.", "counterexample": true};
// Pure rules: settings change the observed run, not just a verdict.
export function outcome(c){const {x,y,caseId}=c;
const length=caseId%2===1,swap=x===1,control=y===(length?2:1);return {ok:swap&&control,steps:[swap?'A/B then B/A judged':'Only A/B judged',length?'Long answer wins in either order':swap?'Winner flips with first position':'A wins again; same position',y===0?'Repeated bias looks consistent':y===1?'Human sample checks quality':'Equal-quality lengths compared'],end:!swap?'Position effect remains hidden':!control?'Remaining quality confound unchecked':'Bias test isolates the suspected cause'};
}
export function simulate(c){const r=outcome(c);if(c.caseId>=2){const a=spec.cases[c.caseId].answer;r.ok=c.x===a[0]&&(c.y===a[1]||c.caseId===3&&c.y===1);r.end=r.ok?spec.cases[c.caseId].shown:'Not the failure asked for'}return r}
export const {tasks,figures,button,result,controls}=interactive(spec,simulate);
// The judge's verdict is the pan that sinks. Every verdict leaves a small copy of the winner in the row in front.
const PAN=2.1,SZ=-.7,A=C.purple,B=C.cyan,SAME=C.mute,slot=i=>[-1.2+i*1.2,.22,2.3];
function draw(k,{y,caseId}){
 const length=caseId%2===1;
 k.rack(0,-3.6,C.night,{n:1,w:1.6});k.label('judge model',0,2.25,-3.6,'');
 k.disc(0,0,SZ,.55,.2,C.dark);const post=k.group(0,0,SZ);k.box(post,.24,1.1,.24,.08,k.mat(C.dark),0,.55,0);
 const beam=k.group(0,1.1,SZ),bm=k.mat(C.dark);k.box(beam,PAN*2,.14,.2,.05,bm,0,0,0);
 for(const d of [-1,1])k.box(beam,1.6,.14,1.1,.05,k.mat(C.pale),d*PAN,.05,0);
 const answer=(c,long,x,p)=>{const o=k.group(x,.12,0,p),m=k.mat(c);k.box(o,.9,long?1.7:.8,.5,.08,m,0,long?.85:.4,0);for(let i=0;i<(long?6:2);i++)k.box(o,.55,.07,.04,.02,k.mat(C.white),0,.22+i*.25,.27);o.long=long;o.c=c;return o};
 const a=answer(A,length,-PAN,beam),b=answer(B,false,PAN,beam);
 k.label('shown first',-PAN-1.2,0,SZ+.9,'');
 const tray=k.slab(0,2.3,3.9,1.1,C.floor,.2);k.label('verdicts',-3,.2,2.3,'');
 let human;
 if(y===1){human=k.person(3.6,2,C.brown);k.label('human',3.6,2.4,2,'')}
 return {length,beam,answer,a,b,tray,human};
}
async function act(k,c,{length,beam,answer,a,b,tray,human}){
 const r=simulate(c),swap=c.x===1,control=c.y===(length?2:1);
 const tilt=to=>{const from=beam.rotation.z;return k.tween(280,q=>{beam.rotation.z=from+(to-from)*q})};
 const chip=async(n,o,from)=>{const m=k.group(...from);k.box(m,.6,o.long?.95:.45,.3,.05,k.mat(o.c),0,o.long?.48:.23,0);await k.move(m,slot(n),380,.8)};
 // the biased judge: the long one where length is the trouble, otherwise whatever stands first
 const weigh=async(n,left,right)=>{const win=length&&right.long?right:left,side=win===left?-1:1;await tilt(-side*.17);await k.wait(150);await chip(n,win,[side*PAN,1.4,SZ])};
 const trade=async(l,rt)=>{await tilt(0);await Promise.all([k.move(l,[-PAN,.12,0],420,1.3),k.move(rt,[PAN,.12,0],420,.3)])};
 let pair=[a,b];
 await weigh(0,...pair);
 if(swap){pair=[b,a];await trade(...pair)}else{await tilt(0)}
 await weigh(1,...pair);
 if(c.y===0){await tilt(0);await weigh(2,...pair)}
 else if(c.y===1){await k.hop(human);const own=k.group(3.6,1.6,2);k.box(own,.6,.45,.3,.05,k.mat(B),0,.23,0);await k.move(own,[2.75,.22,2],380,.8)}
 else{
  await tilt(0);k.remove(a);k.remove(b);
  const short=answer(SAME,false,-PAN,beam),long=answer(SAME,true,PAN,beam);
  k.label('same quality',PAN+.7,0,SZ+1.2,'');await k.wait(300);
  await weigh(2,short,long);
 }
 await k.tint(tray.m,swap&&control?C.green:C.red);
 await k.wait(200);
 return r;
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 repair:(s,c)=>s.caseId%2===0
  ?(!c.x?(c.y===0?'The judge saw the same order again and picked the first answer again. That looks steady but is still biased.'
     :c.y===1?'People checked quality, but A was always first. You cannot tell whether the judge picks by position.'
     :'Length was tested, but A was always first, so the habit of picking the first answer stayed hidden.')
    :c.y===0?'Swapping showed the winner follows the first place, but asking the judge again does not compare it with people.'
    :'Swapping exposed the position bias, but a length test does not compare the verdicts with human judgments.')
  :!c.x?(c.y===2?'Length was tested with equal quality, but only in one order. Position may still decide the winner.'
    :'Only one order was judged, and nothing held quality equal while length changed.')
  :c.y===0?'The long answer won in both orders, but repeating the judge cannot tell whether length or quality won.'
  :'The long answer won in both orders. People can rate it, but quality was not held equal while length changed.',
 adapt:(s,c)=>s.caseId===2
  ?(c.x?'Both orders were judged, so position bias was tested and the winner flipped. This case leaves it untested.'
   :c.y===1?'The order was not tested, but people checked the verdicts. This case asks for stable looking repeats of the judge.'
   :'The order was not tested, but lengths were compared. This case asks for stable looking repeats of the judge.')
  :!c.x?'Only one order was judged. This case tests both positions'+(c.y===2?' and leaves length unexamined.':'.')
  :'The length test looked straight at the liking for long answers. This case leaves it unexamined.',
};
