// Recurring charges and taxes over thirty years, in steps of ten. Pure rules, then the flows.
import {Mesh,Shape,ShapeGeometry,Vector2,Vector3} from 'three';
import {C} from '../../../../cards/stage.js';
import {shown,steps} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const RETURN=.07,CHEAP=.002,YEARS=[0,10,20,30];
// A fund earns gross and charges fee every year. paid adds up the fees actually charged; lost is growth they would have earned.
function year({extra,edge=0},n){
 let v=100,paid=0;
 for(let y=0;y<n;y++){v*=1+RETURN+edge;const f=v*(CHEAP+extra);v-=f;paid+=f}
 const cheap=100*((1+RETURN)*(1-CHEAP))**n;
 let cheapPaid=0,w=100;for(let y=0;y<n;y++){w*=1+RETURN;cheapPaid+=w*CHEAP;w*=1-CHEAP}
 const more=Math.max(0,paid-cheapPaid);
 return {years:n,cheap,dear:v,more,lost:Math.max(0,cheap-v-more)};
}
export function funds(c){return YEARS.map(n=>year(c,n))}
// Taxed every year at rate, or only once at the end at exit. Both start with $100.
export function accounts({rate=.25,exit=.25,years}){
 const yearly=100*(1+RETURN*(1-rate))**years,balance=100*(1+RETURN)**years;
 const owed=(balance-100)*exit;
 return {yearly,balance,owed,spend:balance-owed};
}
const FEES=[.005,.01,.02];
const highest=edge=>FEES.filter(extra=>funds({extra,edge}).at(-1).dear>funds({extra:0}).at(-1).cheap).at(-1);
export const tasks={
 fee:{
  make:r=>{const edge=pick(r,[.006,.011,.022]);return {task:'fee',edge,extra:edge>.02?.005:.02,show:['extra']}},
  q:s=>'A costlier fund earns '+(s.edge*100).toFixed(1)+'% more a year before fees than a cheap one. Find the largest extra fee that still leaves you with more after 30 years.',
  solved:(s,c)=>c.extra===highest(c.edge),
  answer:s=>({extra:highest(s.edge)}),
  why:()=>'The higher return helps only while it beats the extra fee, which is charged every year and compounds too.',
  real:'A better record before costs can still leave less to the saver.'},
 defer:{
  make:r=>({task:'defer',rate:.2,exit:.2,years:pick(r,[5,35]),want:pick(r,['defer','yearly']),show:['exit','years']}),
  q:s=>'Yearly tax is 20%. With a higher tax at the end, find a case where '+(s.want==='defer'?'deferring still leaves more to spend.':'paying each year leaves more to spend.'),
  solved:(s,c)=>c.exit>c.rate&&(accounts(c).spend>accounts(c).yearly)===(c.want==='defer'),
  answer:s=>({exit:.3,years:s.want==='defer'?35:5}),
  why:s=>s.want==='defer'?'Money not yet taxed keeps earning. Over a long span that outweighs a somewhat higher final rate.':'Over a short span the untaxed money earns too little to repay the higher final rate.',
  real:'Real accounts may tax withdrawals or give deductions, so this simple example cannot rank every account.'},
};
export const figures={
 fee:{extra:.01,show:['extra']},
 tax:{tax:true,rate:.25,exit:.25,years:30,when:'yearly',show:['when']},
};
export const button='Let it grow';
export const settings=s=>shown([
 ['extra','Extra fee',[[.005,'0.5% a year'],[.01,'1% a year'],[.02,'2% a year']]],
 ['when','Tax taken',[['yearly','Each year'],['end','At the end']]],
 ['exit','Tax at end',[[.2,'20%'],[.3,'30%'],[.4,'40%']]],
 ['years','Years',[[5,'5'],[35,'35']]],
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
// Money is a flow that runs through the years: the thicker it is, the more money there is.
const LEFT=-4.7,LONG=8;
// bands: [[colour, value at year t],...] stacked on the lower edge. whole(t) sets the thickness that the flow is centred on.
function flow(d,{y,bands,whole,scale,years,to,ghost}){
 const x=t=>LEFT+t/years*LONG,N=48,ts=Array.from({length:N+1},(_,i)=>to*i/N),low=t=>y-whole(t)*scale/2;
 const under=ts.map(()=>0);
 if(to>0)for(const [colour,value] of bands){
  const bottom=ts.map((t,i)=>[x(t),low(t)+under[i]*scale]);
  ts.forEach((t,i)=>under[i]+=value(t));
  const top=ts.map((t,i)=>[x(t),low(t)+under[i]*scale]);
  for(let i=0;i<N;i++)d.poly([bottom[i],bottom[i+1],top[i+1],top[i]],colour);
  d.line(top,.045,C.dark,.02);d.line(bottom,.045,C.dark,.02);
 }
 if(ghost&&to>0)for(const side of [0,1])d.line(ts.map(t=>[x(t),y+(side-.5)*ghost(t)*scale]),.09,C.green,.04);
 // the mouth of the flow: where it is now
 let base=low(to);
 for(const [colour,value] of bands){const h=value(to)*scale;d.poly([[x(to)-.09,base],[x(to)+.09,base],[x(to)+.09,base+h],[x(to)-.09,base+h]],colour,.03);base+=h}
 d.line([[x(to),low(to)-.06],[x(to),base+.06]],.05,C.dark,.05);
}
function axis(d,years,marks){
 d.line([[LEFT,-4.35],[LEFT+LONG,-4.35]],.06,C.mute);
 for(const t of marks){const at=LEFT+t/years*LONG;d.line([[at,-4.23],[at,-4.47]],.06,C.mute)}
}
export function timeline(g,c){
 const task=tasks[c.task],d=sheet(g);
 let years,marks,paint,first,captions,verdict,ok;
 const titles=[],tags=[];
 const title=(s,y)=>titles.push(d.text(s,-2.7,y));
 const tag=()=>{const t=d.text('',0,0,'num none');tags.push(t);return t};
 const say=(t,s,to,y,cls='num')=>{t.set(s,cls);t.to(Math.min(4.55,LEFT+to/years*LONG+1.15),y)};
 if(c.tax||c.task==='defer'){
  years=c.tax?30:c.years;
  marks=[0,1,2,3].map(i=>Math.round(years*i/3));
  const at=t=>accounts({...c,years:t}),last=at(years),end=c.when==='end';
  // one gold drop for each year's tax, as large as the tax
  const drops=(y,whole,scale,to)=>{
   const paid=t=>at(t).yearly*RETURN*c.rate;
   for(let n=1;n<=Math.min(to,years);n++){const x=LEFT+n/years*LONG;d.dot(x,y-whole(n)*scale/2-.3,.17*Math.sqrt(paid(n-1)/paid(years-1)),C.gold)}
  };
  const owedOff=(x,y,h,w)=>{d.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],C.gold,.05);d.line([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],.045,C.dark,.06)};
  if(c.tax){
   const scale=4.4/last.balance,y=0,whole=t=>end?at(t).balance:at(t).yearly;
   title(end?'Taxed once, at the end':'Taxed every year',4.1);
   const a=tag(),b=tag(),note=d.text('',-1,-3.4,'none'),bill=d.text('',0,0,'none');
   paint=(to,cut)=>{
    bill.set('','none');
    flow(d,{y,scale,years,to,whole,bands:end?[[C.green,t=>at(t).spend],[C.gold,t=>at(t).owed]]:[[C.green,t=>at(t).yearly]]});
    if(!end){drops(y,whole,scale,to);note.set(to>0?'Gold drops: tax paid':'',to>0?'':'none')}
    const x=LEFT+to/years*LONG,x1=at(to);
    // the tax bill lifts off the end of the flow
    if(end&&cut>0){owedOff(x-.55,y-whole(to)*scale/2+x1.spend*scale+cut*1.1,x1.owed*scale,1.1);bill.set('tax '+money(x1.owed),'pill gold');bill.to(x-1.9,y+whole(to)*scale/2+.9)}
    say(a,end?money(x1.balance)+'<i>balance</i>':money(x1.yearly)+'<i>balance</i>',to,cut>0&&end?-1.2:y);
    if(cut>0)say(b,money(end?x1.spend:x1.yearly)+'<i>to spend</i>',to,-3.2,'num');else b.set('','num none');
   };
   first='$100 earns 7% a year, taxed at 25%. Guess what is yours to spend.';
   captions=marks.slice(1).map(n=>'After '+n+' years: '+(end?'a tax bill of '+money(at(n).owed)+' is still waiting.':'tax has already left each year.'));
   verdict=end?'You can spend '+money(last.spend)+'. Part of the '+money(last.balance)+' balance was never yours.':'You can spend '+money(last.yearly)+'. Deferring would have left '+money(last.spend)+'.';
   ok=end?last.spend>=last.yearly:false;
  }else{
   const scale=3.3/last.balance;
   title('Taxed yearly',4.5);title('Deferred',.35);
   const a=tag(),b=tag();
   paint=(to,cut)=>{
    const x=LEFT+to/years*LONG,now=at(to);
    flow(d,{y:2.5,scale,years,to,whole:t=>at(t).yearly,bands:[[C.mute,t=>at(t).yearly]]});
    drops(2.5,t=>at(t).yearly,scale,to);
    flow(d,{y:-2,scale,years,to,whole:t=>at(t).balance,bands:[[C.green,t=>at(t).spend],[C.gold,t=>at(t).owed]]});
    if(cut>0)owedOff(x+.25,-2-now.balance*scale/2+now.spend*scale+cut*.8,now.owed*scale,.45);
    say(a,money(now.yearly),to,2.5);
    say(b,money(now.spend)+'<i>after tax</i>',to,-2.3);
   };
   first='Gold is tax still owed. Both start with $100 and earn 7%.';
   captions=marks.slice(1).map(n=>'Year '+n+': yearly '+money(at(n).yearly)+', deferred '+money(at(n).spend)+' after tax.');
   verdict=last.spend>last.yearly?'Deferring leaves more to spend.':'Paying each year leaves more to spend.';
   ok=task.solved(c,c);
  }
 }else{
  years=30;marks=YEARS;
  const rows=funds(c),last=rows.at(-1);
  const table=Array.from({length:31},(_,n)=>year(c,n));
  const at=key=>t=>{const i=Math.min(29,Math.floor(t)),f=t-i;return table[i][key]*(1-f)+table[i+1][key]*f};
  const cheap=at('cheap'),dear=at('dear'),scale=3.3/Math.max(last.cheap,last.dear);
  title('Cheap fund',4.5);title('Costlier fund',.35);
  const a=tag(),b=tag();
  paint=to=>{
   flow(d,{y:2.5,scale,years,to,whole:cheap,bands:[[C.green,cheap]]});
   // The gap splits into fees and lost growth only when both earn the same before fees.
   flow(d,{y:-2,scale,years,to,whole:c.edge?dear:cheap,ghost:c.edge?cheap:null,bands:c.edge?[[C.blue,dear]]:[[C.blue,dear],[C.gold,at('more')],[C.red,at('lost')]]});
   say(a,money(cheap(to)),to,2.5);
   say(b,money(dear(to)),to,-2);
  };
  first=c.edge?'The costlier fund earns more before fees. Green lines: the cheap fund\u2019s size.':'Same return before fees. Gold is extra fees, red is lost growth.';
  captions=rows.slice(1).map(x=>'Year '+x.years+(c.edge?': cheap '+money(x.cheap)+', costlier '+money(x.dear)+'.':': extra fees '+money(x.more)+', lost growth on them '+money(x.lost)+'.'));
  verdict='The costlier fund has '+money(last.dear)+', the cheap one '+money(last.cheap)+'.';
  ok=task?task.solved(c,c):last.dear>=last.cheap;
 }
 d.text('Year 0',LEFT+.25,-4.9);d.text('Year '+years,LEFT+LONG-.1,-4.9);
 const draw=(to,cut=0)=>{d.clear();axis(d,years,marks);paint(to,cut)};
 draw(0);
 const events=captions.map((text,i)=>a=>{
  const from=marks[i],to=marks[i+1];
  if(a)g.tween(800,q=>draw(from+(to-from)*q));else draw(to);
  return text;
 });
 events.push(a=>{if(a)g.tween(500,q=>draw(years,q||.01));else draw(years,1);return verdict});
 return steps({},ok,first,events,1100);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 fee:(s,c)=>{
  const {dear,cheap}=funds(c).at(-1);
  return dear<cheap?'This extra fee costs more than the higher return brings. After 30 years you have '+money(dear)+', not the '+money(cheap)+' of the cheap fund.'
   :'You still end ahead with '+money(dear)+', but a larger extra fee would leave you ahead too. The question asks for the largest one.';
 },
 defer:(s,c)=>c.exit<=c.rate?'The tax at the end is 20%, the same as the yearly tax. The question asks for a case with a higher tax at the end.'
  :c.want==='defer'?'Over only '+c.years+' years the untaxed money earns too little to repay the higher tax at the end, so paying each year leaves more.'
  :'Over '+c.years+' years the untaxed money earns so much that deferring still leaves more, even after the higher tax at the end.',
};
