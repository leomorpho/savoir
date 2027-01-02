// An export spreads work only if it sells beyond local purses and needs many ordinary hands.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';

// Jobs open to people with little schooling. Local buyers cap every trade at two.
export const jobs=c=>c.make==='software'?1:c.to==='locals'?2:c.make==='shoes'?8:0;
export const plant=c=>c.tech==='modern'?c.rivals==='big'?2:4:c.rivals==='big'?4:8;
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 broad:{
  make:r=>({task:'broad',place:pick(r,['A port town','An inland town']),make:'software',to:'locals',show:['make','to']}),
  q:s=>s.place+' has many job seekers with little schooling and few rich neighbours. Choose work that can hire most of them.',
  solved:(s,c)=>jobs(c)>=8,
  answer:()=>({make:'shoes',to:'abroad'}),
  why:()=>'Shoes can be shipped to far more buyers than local purses allow, and the factory needs many workers.',
  real:'Count likely jobs and who can do them, as well as money earned.'},
 ladder:{
  make:r=>({task:'ladder',good:pick(r,['shoes','shirts']),tech:'old',rivals:'few',show:['tech','rivals']}),
  q:s=>'A new '+(s.good==='shoes'?'shoe':'shirt')+' plant hired only 2 of 8 applicants. Choose the conditions that squeeze hiring that far.',
  solved:(s,c)=>plant(c)===2,
  answer:()=>({tech:'modern',rivals:'big'}),
  why:()=>'Modern machines need fewer hands, and large exporters already hold much of the market.',
  real:'How much of the squeeze comes from technology and how much from trade is hard to separate.'},
};
export const miss={
 broad:(s,c)=>c.make==='software'?'Software can earn a lot abroad, but it takes on few people with little schooling.':c.make==='hair'?'A haircut must be given where the customer is, so it cannot grow far past local spending.':'Selling only to neighbours caps the factory at what they can spend, so it hires few.',
 ladder:(s,c)=>c.tech==='old'&&c.rivals==='few'?'With old machines and open markets, the plant would take on all 8. Something must limit its hiring.':c.tech==='old'?'Large rivals take much of the market, but old machines still need 4 workers here, not 2.':'Modern machines cut the hands needed to 4. With room to sell, the plant still hires more than 2.',
};
export const figures={gate:{make:'shoes',to:'abroad',show:['make']}};
export const button='Open for exports';
export const settings=s=>shown([
 choices('make','Work',{shoes:'Shoes',software:'Software',hair:'Haircuts'}),
 choices('to','Buyers',{locals:'Neighbours',abroad:'Abroad'}),
 choices('tech','Machines',{old:'Old',modern:'Modern'}),
 choices('rivals','Big exporters',{few:'Small share',big:'Most of it'}),
],s);
export function timeline(g,c){
 const ladder=c.task==='ladder',n=ladder?plant(c):jobs(c);
 const ok=ladder?n===2:c.task?n>=8:n>=8;
 g.slab(1.8,-2.6,5.4,2.8,ladder||c.make!=='software'?C.steel:C.pale);
 g.box(g.group(1.8,0,-3.6),5,1.4,.5,.08,g.mat(c.make==='software'&&!ladder?C.blue:C.wood),0,.7,0);
 g.label(ladder?'Plant':c.make==='software'?'Software office':c.make==='hair'?'Salon':'Shoe factory',1.8,0,-5.3);
 const ps=Array.from({length:8},(_,i)=>g.person(-3.6+(i%4)*1.5,2+Math.floor(i/4)*1.6,C.purple));
 g.label('8 job seekers',-1.3,0,5.4);
 const wide=ladder||c.to==='abroad'&&c.make!=='hair';
 const buyers=g.label(ladder?'World market':c.to==='abroad'?'Buyers abroad':'Neighbours',-3.7,0,-4.2);
 const first='Watch how many people with little schooling get through the gate.';
 return steps({},ok,first,[
  a=>{
   const count=ladder?c.rivals==='big'?2:6:wide?6:2;
   for(let i=0;i<count;i++){const b=g.disc(-4.6+(i%3)*.75,.1,-2.8+Math.floor(i/3)*.9,.3,.3,C.gold);if(a)g.hop(b)}
   if(!ladder&&c.make==='hair'&&c.to==='abroad')cross(g,-1.6,.8,-2.6,1.2);
   if(ladder)return c.rivals==='big'?'Large exporters already serve most buyers, leaving little room.':'There is room for the new plant to sell.';
   return c.make==='hair'&&c.to==='abroad'?'Distant buyers cannot be given a haircut from here.':wide?'Orders can come from far beyond local spending.':'Only local spending pays for the work.';
  },
  a=>{
   ps.slice(0,n).forEach((p,i)=>{p.m.color.set(C.green);place(g,p,-.2+(i%4)*1.35,.22,-2.6+Math.floor(i/4)*1.3,a)});
   if(ladder)return n===2?'Only two are hired. The old route into factory work has narrowed.':'The plant hires '+n+' of 8. This squeeze is not the one described.';
   return n>=8?'All eight find work. This export spreads income widely.':n+' of 8 find work. Earnings alone do not say how widely jobs spread.';
  },
 ],1400);
}
