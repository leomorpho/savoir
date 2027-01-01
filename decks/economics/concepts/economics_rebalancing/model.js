// Shares and bonds drifting apart, and ways to bring the mix back. Pure rules, then the dials.
import {Mesh,Shape,ShapeGeometry,Vector2,Vector3} from 'three';
import {C} from '../../../../cards/stage.js';
import {shown,steps} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const BOND=.03;
export const path=next=>[.3,.3,next];
// mix: the share held in shares at the start. yearly: sell and buy back to the mix after every year. add: new money each year. into: where it goes.
export function sim({mix=60,yearly=false,next=-.35,add=0,into='both'}){
 let shares=mix,bonds=100-mix;
 const rows=[{shares,bonds}];
 path(next).forEach(r=>{
  shares*=1+r;bonds*=1+BOND;
  if(add){const toShares=into==='lag'?0:add*mix/100;shares+=toShares;bonds+=add-toShares}
  if(yearly){const total=shares+bonds;shares=total*mix/100;bonds=total-shares}
  rows.push({shares,bonds});
 });
 const before=rows[2],last=rows[3];
 return {rows,weight:before.shares/(before.shares+before.bonds),end:last.shares+last.bonds,fall:before.shares+before.bonds-last.shares-last.bonds};
}
// Four plans to ask for. trade: whether selling is allowed. min: the least shares to start with.
const PLANS=[
 {limit:65,min:60,trade:true,mix:60,yearly:true},
 {limit:55,min:0,trade:false,mix:40,yearly:false},
 {limit:75,min:60,trade:false,mix:60,yearly:false},
 {limit:80,min:80,trade:true,mix:80,yearly:true},
];
const SAVINGS=[[65,10],[58,20]];
export const tasks={
 risk:{
  make:r=>({task:'risk',mix:80,yearly:false,next:-.35,plan:pick(r,[0,1,2,3]),show:['mix','yearly']}),
  q:s=>{const p=PLANS[s.plan];return 'Two strong years, then a crash. Hold at most '+p.limit+'% shares when the crash arrives'+(p.min?', starting with at least '+p.min+'%.':'.')+(p.trade?'':' You may not sell along the way.')},
  goals:[
   {t:'starts with enough shares',ok:c=>c.mix>=PLANS[c.plan].min},
   {t:'is within the limit before the crash',ok:c=>Math.round(sim(c).weight*100)<=PLANS[c.plan].limit},
   {t:'trades only if allowed',ok:c=>PLANS[c.plan].trade||!c.yearly}],
  solved:(s,c)=>tasks.risk.goals.every(g=>g.ok(c)),
  answer:s=>({mix:PLANS[s.plan].mix,yearly:PLANS[s.plan].yearly}),
  why:s=>PLANS[s.plan].trade?'Winners grow into a bigger slice. Trading back each year keeps the risk you chose, without predicting the crash.':'Without trades the winners keep growing their slice, so the starting share must leave room for that drift.',
  real:'If the rise had continued, rebalancing would have earned less than leaving it alone.'},
 contribute:{
  make:r=>({task:'contribute',mix:60,yearly:false,next:pick(r,[-.35,.3]),limit:pick(r,[65,58]),add:0,into:'both',show:['add','into']}),
  q:s=>'Selling would trigger tax. Using new savings only, find the smallest yearly saving that keeps shares at '+s.limit+'% or less after two strong years.',
  solved:(s,c)=>c.add===SAVINGS.find(([limit])=>limit===c.limit)[1]&&Math.round(sim(c).weight*100)<=c.limit,
  answer:s=>({add:SAVINGS.find(([limit])=>limit===s.limit)[1],into:'lag'}),
  why:()=>'New money sent to the smaller part pulls the mix back without a sale. A tighter limit needs more of it.',
  real:'Charges and taxes decide how often and how to rebalance.'},
};
export const figures={
 drift:{mix:60,yearly:false,next:-.35,show:['next']},
 reset:{mix:60,yearly:false,next:-.35,show:['yearly']},
};
export const button='Run three years';
export const settings=s=>shown([
 ['mix','Shares at start',[[40,'40%'],[60,'60%'],[80,'80%']]],
 ['yearly','Rebalance',[[false,'Never'],[true,'Each year']]],
 ['next','Third year',[[-.35,'Crash'],[.3,'Boom']]],
 ['add','New savings',[[0,'$0'],[10,'$10'],[20,'$20']]],
 ['into','Savings go',[['both','In the mix'],['lag','To bonds']]],
],s);
// A flat drawing that faces the camera: x goes right and y up, in board units from the middle.
function sheet(g){
 const root=g.group(0,.55,0);root.quaternion.copy(g.cam.quaternion);root.translateZ(8);root.updateMatrixWorld(true);
 const live=g.group(0,0,0,root),mats={};
 const poly=(points,colour,z=0)=>{
  const o=new Mesh(new ShapeGeometry(new Shape(points.map(p=>new Vector2(...p)))),mats[colour]||=g.mat(colour));
  o.position.z=z;live.add(o);
 };
 const dot=(x,y,r,colour,z)=>poly(Array.from({length:20},(_,i)=>[x+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]),colour,z);
 const line=(points,w,colour,z=0)=>points.slice(1).forEach(([x,y],i)=>{
  const [a,b]=points[i],l=Math.hypot(x-a,y-b)||1,dx=(b-y)/l*w/2,dy=(x-a)/l*w/2;
  poly([[a+dx,b+dy],[a-dx,b-dy],[x-dx,y-dy],[x+dx,y+dy]],colour,z);
  dot(a,b,w/2,colour,z);dot(x,y,w/2,colour,z);
 });
 const world=(x,y)=>new Vector3(x,y,0).applyMatrix4(root.matrixWorld).toArray();
 const text=(s,x,y,cls='')=>{const t=g.label(s,...world(x,y),cls);t.to=(a,b)=>t.at(...world(a,b));return t};
 const clear=()=>{live.children.forEach(o=>o.geometry.dispose());live.clear()};
 return {poly,dot,line,text,clear};
}
// A dial is the whole portfolio: its area is the money, its blue slice the shares, its gold slice the bonds.
function dial(d,x,y,shares,bonds,r){
 const share=shares/(shares+bonds),turn=(a,b,colour)=>{
  const n=Math.max(2,Math.ceil((b-a)*60)),points=[[x,y]];
  for(let i=0;i<=n;i++)points.push(at(x,y,r,a+(b-a)*i/n));
  d.poly(points,colour);
 };
 turn(0,share,C.blue);turn(share,1,C.gold);
 d.line(Array.from({length:49},(_,i)=>at(x,y,r,i/48)),r>1?.07:.035,C.dark,.02);
 for(const a of [0,share])d.line([[x,y],at(x,y,r,a)],r>1?.07:.035,C.dark,.02);
}
// a share of a full turn, clockwise from the top
const at=(x,y,r,a)=>[x+r*Math.sin(a*Math.PI*2),y+r*Math.cos(a*Math.PI*2)];
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],d=sheet(g);
 const other=c.task==='contribute'?sim({...c,add:0}):sim({...c,yearly:false});
 const share=x=>Math.round(x.shares/(x.shares+x.bonds)*100);
 const name=c.task==='contribute'?'With savings':c.yearly?'Rebalanced':'Your plan';
 const captions=path(c.next).map((v,i)=>'Year '+(i+1)+': shares '+(v<0?'fall ':'rise ')+Math.abs(v*100)+'%, bonds 3%. '+share(r.rows[i+1])+'% shares now.');
 const ok=task?task.solved(c,c):c.next>0||r.end>=other.end-.5;
 const most=Math.max(...[...r.rows,...other.rows].map(x=>x.shares+x.bonds));
 const radius=(x,full)=>full*Math.sqrt((x.shares+x.bonds)/most);
 const limit=c.task==='risk'?PLANS[c.plan].limit:c.task==='contribute'?c.limit:null;
 const sides=[[other,'Left alone',-2.8,false],[r,name,2.8,true]];
 const tags=sides.map(([,title,x])=>{d.text(title,x,4.75);return {sum:d.text('',x,-2.15,'num'),note:d.text('',x,-2.95,'none')}});
 if(limit)d.text('<span style="color:'+C.red+'">\u258c</span> limit '+limit+'%',0,4.05);
 d.text('Year by year \u2192',0,-4.95);
 const draw=(n,q)=>{
  d.clear();
  sides.forEach(([run,,x,mine],k)=>{
   let now=run.rows[n],trade='';
   if(n){
    const was=run.rows[n-1],move=path(c.next)[n-1];
    // first the market moves the slices, then any trade or new money
    const drift={shares:was.shares*(1+move),bonds:was.bonds*(1+BOND)};
    const mix=(a,b,f)=>({shares:a.shares+(b.shares-a.shares)*f,bonds:a.bonds+(b.bonds-a.bonds)*f});
    const acts=mine&&(c.yearly||c.add);
    now=!acts?mix(was,run.rows[n],q):q<.6?mix(was,drift,q/.6):mix(drift,run.rows[n],(q-.6)/.4);
    if(mine&&c.add&&q>.55){
     trade='+$'+c.add+' new money';
     const to=c.into==='lag'?C.gold:C.blue;
     for(let i=0;i<c.add/5;i++)d.dot(x-.45+i*.3,3.7-Math.min(1,(q-.55)/.45)*1.7-i%2*.2,.14,c.into==='both'&&i%2?C.gold:to,.06);
    }else if(mine&&c.yearly&&q>.6)trade='sold back to '+c.mix+'%';
   }
   const size=radius(now,2.35),y=.95;
   dial(d,x,y,now.shares,now.bonds,size);
   // where the mix started, and the limit of this round
   const mark=(a,colour)=>d.line([at(x,y,size-.3,a),at(x,y,size+.3,a)],0.17,colour,.05);
   mark(c.mix/100,C.mute);if(limit)mark(limit/100,C.red);
   for(let i=0;i<=n;i++){const past=i===n?now:run.rows[i];dial(d,x+(i-1.5)*1.3,-3.9,past.shares,past.bonds,radius(past,.6))}
   tags[k].sum.set(share(now)+'% shares','num');
   tags[k].note.set(trade,trade?'':'none');
  });
 };
 draw(0,1);
 const events=captions.map((text,i)=>a=>{
  if(a)g.tween(1000,q=>draw(i+1,q));else draw(i+1,1);
  return text;
 });
 events.push(()=>c.task==='contribute'?'After two strong years: '+Math.round(r.weight*100)+'% shares, against '+Math.round(other.weight*100)+'% with no new savings.'
  :'Year three began with '+Math.round(r.weight*100)+'% shares. This ends with '+money(r.end)+', left alone '+money(other.end)+'.');
 return steps(r,ok,'Blue is shares, gold is bonds. The grey mark is the starting mix.',events,1300);
}
