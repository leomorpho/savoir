// The office taxes what leaves a record. A higher rate does not create one.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,toggle,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';

export const seen=c=>c.invoice?2:1;
export const wider=c=>c.invoice&&c.rate==='same';
const OPTIONS={stalls:'Cash stalls',odd:'Odd jobs',port:'Goods at port',payroll:'Big firms’ pay'};
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 base:{
  make:r=>({task:'base',goods:pick(r,['flour','timber']),invoice:false,rate:'double',show:['invoice','rate']}),
  q:s=>'A '+s.goods+' supplier’s sales go unrecorded. Bring them into view without loading more tax on sellers already seen.',
  solved:(s,c)=>wider(c),
  answer:()=>({invoice:true,rate:'same'}),
  why:()=>'A buyer who needs an invoice creates a record of the supplier’s sale. The rate can stay where it is.',
  real:'The link is weaker at the final sale, where a shopper has no refund to claim.'},
 where:{
  make:r=>({task:'where',visible:pick(r,['port','payroll']),target:'stalls',show:['target']}),
  q:s=>'A small tax office has few staff and a mostly cash economy. '+(s.visible==='port'?'Nearly all imports pass one port.':'A few large employers keep full accounts.')+' Where can it collect most reliably first?',
  solved:(s,c)=>c.target===s.visible,
  answer:s=>({target:s.visible}),
  why:s=>s.visible==='port'?'Goods gathering at one port are easy to count and check.':'Large employers keep records that the office can check.',
  real:'This leaves a narrow base, so records still need building sector by sector.'},
};
export const miss={
 base:(s,c)=>!c.invoice?'No one needs an invoice, so the supplier’s sale stays unseen. A higher rate only presses those already recorded.':'The sale is now recorded, but doubling the rate also loads more onto sellers who were already seen.',
 where:(s,c)=>c.target===s.visible?'':c.target==='port'?'This case gives no single port to watch. Look for the records it does describe.':c.target==='payroll'?'This case gives no large employers with accounts. Look for the point it does describe.':'Small cash earnings are scattered and unrecorded, which is hard for a small office to check.',
};
export const figures={chain:{invoice:false,rate:'same',show:['invoice']}};
export const button='Trace the sales';
export const settings=s=>shown([
 toggle('invoice','Invoices','Not needed','Needed'),
 choices('rate','Tax rate',{same:'Unchanged',double:'Doubled'}),
 choices('target','Collect at',OPTIONS),
],s);
const desk=(g,x,z,col,name,dz=2)=>{g.slab(x,z,2.6,2.2,col);g.label(name,x,0,z+dz)};
export function timeline(g,c){
 if(c.task==='where'){
  const ok=c.target===c.visible,xs={stalls:-3.8,odd:-1.3,port:1.3,payroll:3.8};
  g.slab(0,-3.4,3,2,C.lilac);g.label('Tax office',0,0,-5.2);g.person(0,-3.4,C.night);
  for(const [k,x] of Object.entries(xs)){g.slab(x,1.6,2.2,2.6,k===c.visible?C.pale:C.mist);
   if(k==='port'||k==='payroll'){if(k===c.visible)for(let i=0;i<4;i++)g.box(g.group(x-.4+(i%2)*.8,.22,1+Math.floor(i/2)*.9),.65,.65,.7,.06,g.mat(C.wood),0,.33,0)}
   else for(let i=0;i<5;i++)g.disc(x-.6+(i%3)*.6,.22,.8+i*.4,.2,.2,C.gold);}
  g.label('Stalls',xs.stalls,0,4.2);g.label('Odd jobs',xs.odd,0,5.4);g.label('Port',xs.port,0,4.2);g.label('Employers',xs.payroll,0,5.4);
  return steps({},ok,'The office has one inspector. Watch what waits where they go.',[
   a=>{g.link([0,-2.4],[xs[c.target],.3],C.blue,.3);return 'The inspector goes to the chosen source of income.'},
   a=>{if(ok){const p=page(g,xs[c.target],2,.4,C.white,{ink:C.dark});if(a)g.hop(p);return 'A few large, recorded flows can all be checked from one place.'}cross(g,xs[c.target],1.6,1.6,1.4);return c.target==='stalls'||c.target==='odd'?'Many small cash payments leave little to check.':'Little of this kind is here to check in this case.'},
  ],1300);
 }
 const task=!!c.task,ok=task?wider(c):c.invoice;
 g.slab(0,-3.4,3,2,C.lilac);g.label('Tax office',0,0,-5.2);
 desk(g,-3.8,1.4,C.mist,'Supplier');desk(g,0,1.4,C.mist,'Shop');desk(g,3.8,1.4,C.mist,'Shopper');
 g.person(3.8,1.4,C.purple);
 g.box(g.group(-3.8,.22,1.4),1,.8,.9,.06,g.mat(C.wood),0,.4,0);g.box(g.group(0,.22,1.4),1.4,1,.9,.06,g.mat(C.wood),0,.5,0);
 const rate=g.label(c.rate==='double'?'Rate doubled':'Rate as before',0,0,5.6);
 return steps({},ok,'Two sales happen. Watch which ones leave a record the office can see.',[
  a=>{g.link([-2.5,1.4],[-1.3,1.4],C.gold,.25);g.link([1.3,1.4],[2.5,1.4],C.gold,.25);g.link([0,.3],[0,-2.4],C.blue,.22);
   const p=page(g,1.6,.9,-2.8,C.white,{w:.8,h:1,ink:C.dark});if(a)g.hop(p);return 'The shop keeps books, so the office can see its sales.'},
  a=>{
   if(c.invoice){g.link([-3.8,.3],[-1,-2.6],C.green,.22);const p=page(g,-1.7,.9,-2.8,C.green,{w:.8,h:1,ink:C.dark});if(a)g.hop(p);return 'The shop asks for an invoice to reclaim tax. The supplier’s sale now shows.'}
   cross(g,-3.8,1.6,-.6);return 'No invoice passes, so the supplier’s cash sale stays unseen.';
  },
  a=>task?ok?'More sales are recorded, and nobody faces a higher rate.':c.invoice?'The record exists, but those already taxed now carry a doubled rate.':'A doubled rate still cannot reach the sale the office does not see.':c.invoice?'The invoice links the business sales. The shopper’s end remains weaker.':'Only the recorded seller is in view, however high the rate.',
 ],1400);
}
