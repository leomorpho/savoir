import {C} from '../../../../cards/stage.js';
import {network} from "../../network.js";
export function simulate(c){const reports=[['A','A','B'],['A','B','C'],['C','C','A']][c.b],unique=new Set(reports).size,ready=c.a===0?reports.length>=3:c.a===1?unique===3:true;
 const note=ready&&unique<3?'Join started too early':ready?(c.a!==1?'Right only by luck':c.mode===1?'Join is ready':'Ready, but no duplicate sent')
  :c.mode===1?'Join still waits for one':c.b===(c.v?2:0)?'Join correctly waits':'Waits, but not these reports';
 return {ready,complete:unique===3,named:c.a===1,note}}
const spec={controls:[["Join state", ["report counter", "finished names", "last report"]], ["Reports", ["A A B", "A B C", "C C A"]]],sim:simulate,rounds:[{q:s=>`Branches A, B and C feed a join. ${s.v?'B is still running; C may report twice':'C is still running; A may report twice'}. Deliver a duplicate without opening the join.`,ok:(c,r)=>r.named&&!r.complete&&!r.ready&&c.b===(c.v?2:0),why:"Store finished branch identities. Three reports can represent only two completed branches."},{q:s=>`Branches may retry reports for ${s.v?'a summary':'a shipment'}. Configure a join that starts once all three distinct branches report.`,ok:(c,r)=>r.named&&r.complete&&r.ready,why:"A set of completed names ignores duplicates but still opens the join when every dependency is present."}],real:"Dependency identity matters; report count is not completion count."};
export const {tasks,figures,button}=network(spec);
import {steps,options,place} from '../../../../cards/steps.js';
export const settings=()=>[options('a','The join keeps',['Report count','Finished names','Last report']),options('b','Reports',['A, A, B','A, B, C','C, C, A'])];
export function timeline(g,c){
 const r=simulate(c),X=[-3.7,-1.3,1.1],BZ=-3,JZ=.8,sent=[[0,0,1],[0,1,2],[2,2,0]][c.b],COL=[C.blue,C.purple,C.cyan],names='ABC';
 const branches=X.map((x,i)=>{g.label(names[i],x,0,-1.4,'id');return g.rack(x,BZ,COL[i],{w:1.5,n:1})});
 const spots=c.a===2?[X[1]]:X;spots.forEach((x,i)=>{g.slab(x,JZ,1.7,1.5,C.mist);if(c.a===1)g.label(names[i],x,0,2.2,'id')});
 g.label(['Counts reports','Ticks off names','Keeps the last one'][c.a],X[1],0,3.4);
 const next=g.slab(4.1,JZ,1.9,1.5,C.mist,.3),gate=g.label('Next step',4.1,0,2.3);
 const filled=[];let last;
 const events=sent.map((n,k)=>a=>{
  const at=c.a===0?k:c.a===1?n:0,again=c.a===1&&filled[n],o=g.ball(X[n],1,BZ+.8,COL[n],.42);if(a)g.hop(branches[n]);
  if(again){o.m.color.set(C.mute);place(g,o,spots[at]+.5,.5,JZ-.5,a);return names[n]+' reports again. It is already ticked off, so nothing changes.'}
  if(c.a===2&&last)g.remove(last);last=o;filled[at]=o;place(g,o,spots[at],.6,JZ,a);
  const twice=sent.indexOf(n)<k;
  return names[n]+(twice?' reports again. ':' reports. ')+(c.a===0?'The count is now '+(k+1)+'.':c.a===1?'It is ticked off.':'Only this report is kept.');
 });
 const missing=[0,1,2].filter(n=>!sent.includes(n)).map(n=>names[n]).join('');
 events.push(a=>{if(r.ready){next.m.color.set(r.complete?r.named?C.green:C.gold:C.red);if(a)g.hop(next)}gate.set(r.ready?'Started':'Waits');
  return r.ready?c.a===0?'Three reports are in, so the next step starts.':c.a===1?'All three names are there, so the next step starts.':'A report came in, so the next step starts.':missing+' is missing, so the next step waits.'});
 events.push(()=>!r.ready?'Right: '+missing+' is still running, however many reports came in.':!r.complete?'Too early: '+missing+' has not finished.':r.named?'Each branch finished, and the join knows which.':'Right this time, but only by luck. A repeated report would have opened it too.');
 return steps(r,r.named,'The next step needs A, B and C to finish. A branch may report twice.',events,1100);
}
