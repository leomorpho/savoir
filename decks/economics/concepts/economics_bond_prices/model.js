// A bond's payments, each worth less today the further off it is and the higher the going rate. Pure rules, then the payment timeline.
import {C} from '../../../../cards/stage.js';
import {steps,shown} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const FACE=100;
// coupon: paid every year, on $100 repaid at the end. rate: what new bonds pay, in percent.
export function sim({coupon=4,rate,years}){
 const pays=Array.from({length:years},(_,i)=>{
  const paid=coupon+(i===years-1?FACE:0);
  return {paid,now:paid/(1+rate/100)**(i+1)};
 });
 const price=pays.reduce((s,p)=>s+p.now,0);
 return {pays,price,loss:FACE-price};
}
const YEARS=[2,5,10];
const longest=(rate,limit)=>YEARS.filter(years=>sim({rate,years}).loss<limit).at(-1);
const TARGETS={118:[2,10],109:[2,5],92:[6,5],73:[8,10]};
export const tasks={
 loss:{
  make:r=>{const limit=pick(r,[8,18,30]);return {task:'loss',coupon:4,rate:8,limit,years:limit===30?2:10,show:['years']}},
  q:s=>'A 4% bond meets a new rate of 8%. Find the longest bond that would lose less than $'+s.limit+' if sold now.',
  solved:(s,c)=>c.years===longest(c.rate,c.limit),
  answer:s=>({years:longest(s.rate,s.limit)}),
  why:()=>'Every extra year adds another below-market payment and pushes repayment further off, so the loss grows with length.',
  real:'A sound borrower does not protect a seller from this price loss.'},
 gain:{
  make:r=>({task:'gain',coupon:4,rate:4,years:2,target:pick(r,[118,109,92,73]),show:['rate','years']}),
  q:s=>'A 4% bond is worth $100 at a 4% rate. Make it worth about $'+s.target+'.',
  solved:(s,c)=>Math.abs(sim(c).price-c.target)<1,
  answer:s=>({rate:TARGETS[s.target][0],years:TARGETS[s.target][1]}),
  why:()=>'Rates below the coupon raise the price and rates above it lower it. More years make either move larger.',
  real:'The same fixed payments gain or lose value as the going rate moves.'},
};
export const figures={
 rates:{coupon:4,rate:4,years:10,show:['rate']},
 length:{coupon:4,rate:8,years:2,show:['years']},
};
export const button='Value the payments';
export const settings=s=>shown([
 ['rate','New bonds pay',[[2,'2%'],[4,'4%'],[6,'6%'],[8,'8%']]],
 ['years','Years left',[[2,'2'],[5,'5'],[10,'10']]],
],s);
// Payments sit at their years on a track. Each travels back to today, shrinks on the way, and is laid on a price line with a mark at $100.
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],N=c.years;
 const TODAY=-4.3,TZ=-1.7,PZ=2.7,step=8.4/N,X=i=>TODAY+(i+1)*step;
 const P=v=>-4.6+v*9.2/125,R=v=>.09*Math.sqrt(v);
 const block=(x,y,z,w,h,d,col)=>{const o=g.group(x,y,z);o.m=g.mat(col);g.box(o,w,h,d,.03,o.m,0,0,0);return o};
 block(0,.06,TZ,9.4,.12,.22,C.steel);
 block(TODAY,.2,TZ,.3,.28,1.3,C.blue);
 g.label('Today',TODAY,0,TZ+1.35,'pill blue');
 // A coin of the given value, standing upright and facing the reader.
 const coin=(x,v,col,z=TZ)=>{const o=g.group(x,.14+R(v),z),d=g.disc(0,0,0,R(v),.14,col);d.children[0].position.y=-.07;d.rotation.x=Math.PI/2;o.add(d);return o};
 const ring=(x,v)=>{const o=g.group(x,.14+R(v),TZ-.2),n=v>20?22:10,m=g.mat(C.mute);
  for(let k=0;k<n;k++){const t=k/n*Math.PI*2,b=g.box(o,R(v)*3.5/n,.05,.05,.02,m,Math.cos(t)*R(v),Math.sin(t)*R(v),0);b.rotation.z=t+Math.PI/2}return o};
 const waiting=r.pays.map((p,i)=>coin(X(i),p.paid,C.gold));
 r.pays.forEach((p,i)=>block(X(i),.2,TZ+.3,.07,.2,.07,C.mute));
 g.label('Year 1',X(0),0,TZ-2);
 g.label('Year '+N,X(N-1),0,TZ+1.35);
 const pay=g.label('$'+(c.coupon+100),X(N-1),.55+2*R(c.coupon+100),TZ,'num');
 // The price line.
 block((P(0)+P(125))/2,.06,PZ,P(125)-P(0),.12,.5,C.mist);
 for(const v of [0,25,50,75,100,125]){block(P(v),.16,PZ+.42,.05,.08,.3,C.mute);if(v%50===0&&v!==100)g.label('$'+v,P(v),0,PZ+1.05)}
 block(P(100),.55,PZ-.4,.09,1,.09,C.red);
 g.label('$100 repaid',P(100),0,PZ+1.05,'pill');
 const price=g.label('Price $0',P(0)+.9,0,PZ+2.6,'num');
 let sum=0;
 const events=r.pays.map((p,i)=>a=>{
  const from=sum;sum+=p.now;const to=sum,o=waiting[i];
  ring(X(i),p.paid);
  const put=()=>{block((P(from)+P(to))/2,.3,PZ,Math.max(.04,P(to)-P(from)-.05),.34,.46,i===N-1?C.blue:i%2?C.sky:C.cyan);price.set('Price '+money(to));price.at(Math.min(4,Math.max(-3.6,P(to))),0,PZ+2.6)};
  const shrink=Math.sqrt(p.now/p.paid);
  if(a){
   const x=o.position.x,y=o.position.y;
   g.tween(c.years>5?340:560,q=>{const s=1+(shrink-1)*q;o.scale.set(s,s,s);o.position.set(x+(TODAY-x)*q,y+(.14+R(p.now)-y)*q+Math.sin(Math.PI*q)*.8,TZ)
    if(q>=1){o.visible=false;put()}});
  }else{o.visible=false;put()}
  if(i===N-1)pay.set('','num none');
  return 'Year '+(i+1)+': '+money(p.paid)+' is worth '+money(p.now)+' today.';
 });
 const ok=task?task.solved(c,c):r.price>=FACE-.5;
 const verdict='Price '+money(r.price)+(r.loss>.5?', a loss of '+money(r.loss)+' against $100.':r.loss<-.5?', a gain of '+money(-r.loss)+' on $100.':', the same as $100.');
 events.push(()=>verdict);
 return steps(r,ok,'$'+c.coupon+' a year and $100 at the end. New bonds pay '+c.rate+'%. Guess this one’s price.',events,c.years>5?500:800);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 loss:(s,c)=>{
  const {loss}=sim(c);
  return loss<c.limit?'This bond loses only '+money(loss)+', but a longer one also loses less than $'+c.limit+'. The question asks for the longest one.'
   :'This bond loses '+money(loss)+' if sold now, not less than $'+c.limit+'. Each extra year adds one more payment at the old, low rate.';
 },
 gain:(s,c)=>{
  const {price}=sim(c);
  if(c.rate===4)return 'New bonds pay 4%, the same as this one, so it stays worth $100 however many years are left. You need about $'+c.target+'.';
  if((c.target>100)!==(c.rate<4))return 'A rate '+(c.rate<4?'below':'above')+' 4% '+(c.rate<4?'lifts':'cuts')+' the price, here to '+money(price)+'. The goal of $'+c.target+' is '+(c.target>100?'above':'below')+' $100.';
  return 'The price moved the right way but '+(Math.abs(price-FACE)>Math.abs(c.target-FACE)?'too far':'not far enough')+': the bond is worth '+money(price)+', not about $'+c.target+'.';
 },
};
