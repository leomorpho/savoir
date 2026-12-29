import {C} from '../../../../cards/stage.js';
import {staged} from '../../../../cards/act.js';
import {network} from "../../network.js";
export function simulate(c){const reports=[['A','A','B'],['A','B','C'],['C','C','A']][c.b],unique=new Set(reports).size,ready=c.a===0?reports.length>=3:c.a===1?unique===3:true;
 const note=ready&&unique<3?'Join started too early':ready?(c.a!==1?'Right only by luck':c.mode===1?'Join is ready':'Ready, but no duplicate sent')
  :c.mode===1?'Join still waits for one':c.b===(c.v?2:0)?'Join correctly waits':'Waits, but not these reports';
 return {ready,complete:unique===3,named:c.a===1,note}}
const spec={controls:[["Join state", ["report counter", "finished names", "last report"]], ["Reports", ["A A B", "A B C", "C C A"]]],sim:simulate,rounds:[{q:s=>`Branches A, B and C feed a join. ${s.v?'B is still running; C may report twice':'C is still running; A may report twice'}. Deliver a duplicate without opening the join.`,ok:(c,r)=>r.named&&!r.complete&&!r.ready&&c.b===(c.v?2:0),why:"Store finished branch identities. Three reports can represent only two completed branches."},{q:s=>`Branches may retry reports for ${s.v?'a summary':'a shipment'}. Configure a join that starts once all three distinct branches report.`,ok:(c,r)=>r.named&&r.complete&&r.ready,why:"A set of completed names ignores duplicates but still opens the join when every dependency is present."}],real:"Dependency identity matters; report count is not completion count."};
export const {tasks,figures,button,result}=network(spec);
// Three branches send reports to a join. A branch is a shape, so the same report twice is the same shape twice.
const X=[-3.2,-.8,1.6],BZ=-3.4,TZ=-.2,PX=[-3.1,-1.6,-.1],RX=3,GATE=1,GREY='#8a94a6',PALE='#aebfe8';
const controls=spec.controls.map(([name,values],i)=>({key:'ab'[i],name,values,at:[i?2.6:-2.6,0,4.9]}));
const done=c=>{const r=simulate(c);return {...r,ok:spec.rounds[c.mode||0].ok(c,r)}};
function shape(k,n,x,y,z,col){
 if(n===1)return k.ball(x,y,z,col,.34);
 const o=k.group(x,y,z);
 if(n===0){o.m=k.mat(col);k.box(o,.6,.6,.6,.09,o.m,0,0,0)}else{const d=k.disc(0,-.3,0,.36,.6,col);o.add(d);o.m=d.m}
 return o;
}
const sent=c=>[[0,0,1],[0,1,2],[2,2,0]][c.b];
function draw(k,c){
 const stations=X.map((x,i)=>{k.slab(x,BZ,1.8,1.3,PALE);const o=shape(k,i,x,.55,BZ,GREY);k.label('ABC'[i],x,1.65,BZ,'pill');return o});
 const busy=X.map((x,i)=>{if(sent(c).includes(i))return null;const o=k.disc(x,1.95,BZ,.34,.18,C.gold);k.box(o,.9,.1,.12,.04,k.mat(C.white),0,.24,0);o.position.x+=.75;return o});
 // the join's memory: a slot per name, a slot per report, or only room for the latest one
 const spots=c.a===2?[PX[1]]:PX;
 spots.forEach((x,i)=>{k.slab(x,TZ,1.25,1.25,PALE);if(c.a===1)shape(k,i,x,.32,TZ,'#dde2ea').scale.set(1,.15,1)});
 const post=k.mat(C.dark);for(const x of [RX-1,RX+1]){const p=k.group(x,0,GATE);k.box(p,.2,1,.2,.05,post,0,.5,0)}
 const arm=k.group(RX-1,.95,GATE),armM=k.mat(C.white);k.box(arm,2,.2,.18,.06,armM,1,0,0);
 const runner=k.person(RX,TZ,GREY);
 k.label(['report count','finished names','latest report'][c.a],-1.4,0,TZ+1.25,'');k.label('next step',RX,0,GATE+2,'');
 return {stations,busy,spots,arm,armM,runner};
}
async function act(k,c,{stations,busy,spots,arm,armM,runner}){
 const r=simulate(c),filled=[];let count=0,latest;
 const spin=busy.filter(Boolean);
 for(const n of sent(c)){
  k.hop(stations[n]);const o=shape(k,n,X[n],1,BZ,C.white);
  spin.forEach(g=>k.tween(500,q=>g.rotation.y=(count+q)*3));
  if(c.a===1){
   await k.move(o,[spots[n],.62,TZ],450,1);
   if(filled[n]){await k.move(o,[spots[n]+.45,.35,TZ-1.05],300,.9);o.m.color.set(GREY)}
   else{filled[n]=o;await k.tint(o.m,C.green,120)}
  }else if(c.a===0){await k.move(o,[spots[count],.62,TZ],450,1);filled.push(o);await k.tint(o.m,C.green,120)}
  else{if(latest)k.remove(latest);await k.move(o,[spots[0],.62,TZ],450,1);latest=o;filled.push(o);await k.tint(o.m,C.green,120)}
  count++;
 }
 if(r.ready){
  const col=!r.complete?C.red:r.named?C.green:C.gold;
  await k.tween(400,q=>arm.rotation.z=q*1.35);
  await Promise.all([k.tint(runner.children[0].material,col),k.move(runner,[RX,0,GATE+1.1],600)]);
  if(!r.complete){k.shake(runner);await Promise.all(spin.map(g=>k.shake(g)))}
  else if(!r.named)await Promise.all((c.a===2?[latest]:filled).map(o=>k.tint(o.m,C.gold)));
 }else{await k.tint(armM,C.green);await k.shake(runner)}
 await k.wait(350);
 return done(c);
}
export const board=(g,ui,s,o)=>staged({controls,draw,act},g,ui,s,o);
