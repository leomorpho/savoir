// A $100 interest-only home loan over five years, rates jumping in year three. Pure rules, then the rate diagram.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {page,cross} from '../../../../cards/parts.js';
import {pick,money} from '../../kit.js';
const LOAN=100,YEARS=5;
export const rates=(start,later)=>[start,start,later,later,later];
// type: floating follows the market, fixed keeps the starting rate. funding: what the lender pays for its money, fixed for long or renewed yearly.
export function sim({type='floating',later=8,start=4,funding='short',owner='stays'}){
 const market=rates(start,later);
 const years=market.map((m,i)=>{
  const moved=owner!=='stays'&&i>=2;
  const rate=type==='floating'?m:moved&&owner==='moves'?later:start;
  const cost=funding==='long'?start-1:m-1;
  return {pay:LOAN*rate/100,lender:LOAN*(rate-cost)/100};
 });
 return {years,paid:years.reduce((s,y)=>s+y.pay,0),most:Math.max(...years.map(y=>y.pay)),lender:years.reduce((s,y)=>s+y.lender,0),worst:Math.min(...years.map(y=>y.lender))};
}
const best=later=>later>3?'keeps':'moves';
export const tasks={
 shield:{
  make:r=>{const later=pick(r,[8,10,2]);return later<4?{task:'shield',type:'fixed',funding:'long',later,show:['type','funding']}:{task:'shield',type:'floating',funding:'short',later,show:['type','funding']}},
  q:s=>'Rates '+(s.later>4?'jump':'drop')+' from 4% to '+s.later+'%. '+(s.later>4?'Keep the household’s payment steady':'Let the household’s payment fall')+', and keep the lender from losing money in any year.',
  goals:[
   {t:'the household gets the wanted payment',ok:c=>c.later>4?sim(c).most<=4:sim(c).years.at(-1).pay<4},
   {t:'the lender never loses in a year',ok:c=>sim(c).worst>=0}],
  solved:(s,c)=>tasks.shield.goals.every(g=>g.ok(c)),
  answer:s=>s.later>4?{type:'fixed',funding:'long'}:{type:'floating',funding:'short'},
  why:s=>s.later>4?'A fixed loan shields the household, and matching long funding covers the lender.':'A floating loan passes the drop on, and short funding gets cheaper with it. Long funding would stay expensive.',
  real:'A lender is exposed when what it earns and what it pays reprice at different speeds.'},
 move:{
  make:r=>{const later=pick(r,[7,9,2]);return {task:'move',type:'fixed',later,start:later<3?5:3,owner:best(later)==='keeps'?'moves':'keeps',show:['owner']}},
  q:s=>'An owner holds a '+(s.later<3?5:3)+'% fixed loan while new loans cost '+s.later+'%. They must relocate. Which way of moving keeps the yearly payment lowest?',
  solved:(s,c)=>c.owner===(c.later<c.start?'moves':'keeps'),
  answer:s=>({owner:s.later<s.start?'moves':'keeps'}),
  why:s=>s.later<s.start?'Rates have fallen, so repaying and borrowing again is cheaper than carrying the old rate along.':'The cheap rate is tied to the loan. Carrying it to the new home avoids borrowing again at a higher rate.',
  real:'When many owners stay put to keep cheap loans, fewer homes come up for sale.'},
};
export const figures={
 who:{type:'floating',later:8,funding:'short',show:['type']},
 lock:{type:'fixed',later:8,start:4,owner:'stays',show:['owner']},
};
export const button='Raise the rates';
export const settings=s=>shown([
 ['type','Loan',[['floating','Floating'],['fixed','Fixed']]],
 ['funding','Lender borrows',[['short','Short term'],['long','Long term']]],
 ['owner','Owner',s.task==='move'?[['moves','Repays, borrows'],['keeps','Loan moves too']]:[['stays','Stays'],['moves','Moves']]],
],s);
// An upright rate chart over five years. The gap between what the household pays and what the lender pays for money is what the lender keeps.
export function timeline(g,c){
 const r=sim(c),task=tasks[c.task],start=c.start??4,market=rates(start,c.later),owner=!!c.owner;
 const X=i=>-2.9+i*1.6,Y=v=>.3+v*.44,W=1.6,Z=-.6;
 const flat=(x,y,z,w,h,d,col)=>{const o=g.group(x,y,z);o.m=g.mat(col);g.box(o,w,h,d,.03,o.m,0,0,0);return o};
 for(const v of [2,4,6,8,10]){flat(X(2),Y(v),Z-.35,W*5,.03,.03,C.steel);g.label(v+'%',X(0)-W/2-.55,Y(v),Z)}
 flat(X(2),.08,Z,W*5+.3,.16,1.3,C.floor);
 market.forEach((m,i)=>g.label('Year '+(i+1),X(i),0,Z+1.35));
 g.label('Household pays',-2.2,6.05,Z,'pill blue');
 g.label(owner?'New loan rate':'Funding cost',1.9,6.05,Z,'pill '+(owner?'gold':'off'));
 if(!owner)g.label('Lender keeps',X(2),0,2.55);
 // Moving house, on the ground: the loan is the card that either travels along or is torn up.
 let home=null,card=null,tag=null;
 if(owner){
  const house=(x,col)=>{const at=g.group(x,0,3.7);g.box(at,.9,.6,.8,.04,g.mat(col),0,.3,0);g.box(at,.66,.66,.84,.03,g.mat(C.brown),0,.6,0).rotation.z=Math.PI/4;return at};
  house(-3.6,C.mist);house(3.6,C.mist);
  home=g.person(-2.7,3.9,C.cyan);card=page(g,-2,.55,3.9,C.sky,{w:.75,h:.95});
  tag=g.label(start+'% loan',-1.9,1.55,3.9,'pill');
  g.label('Old home',-3.7,0,5);g.label('New home',3.7,0,5);
 }
 let was=null;
 function year(i,a){
  const y=r.years[i],pay=Y(y.pay),m=Y(market[i]),cost=Y(y.pay-y.lender),parts=g.group(0,0,0);
  const add=o=>{parts.add(o);return o};
  if(!owner){
   const gap=Math.abs(pay-cost);
   if(gap>.01){const band=add(flat(X(i),(pay+cost)/2,Z-.12,W-.14,gap,.12,y.lender<0?C.red:C.green));band.m.transparent=true;band.m.opacity=.75}
   add(flat(X(i),cost,Z+.02,W,.11,.22,C.off));
   g.label((y.lender<0?'':'+')+money(y.lender),X(i),0,3.75,'num'+(y.lender<0?' bad':''));
  }else for(let k=0;k<4;k++)add(flat(X(i)-W/2+.2+k*.4,m,Z+.02,.26,.1,.2,C.gold));
  add(flat(X(i),pay,Z+.2,W,.17,.3,C.blue));
  if(was!==null&&Math.abs(was-pay)>.01)add(flat(X(i)-W/2,(was+pay)/2,Z+.2,.12,Math.abs(was-pay),.14,C.blue));
  was=pay;
  g.label(money(y.pay),X(i),y.pay>=market[i]?y.pay*.44+.75:y.pay*.44-.15,Z+.4,'num');
  if(a){parts.scale.x=.001;parts.position.x=X(i)-W/2;g.tween(380,q=>{const s=q||.001;parts.scale.x=s;parts.position.x=(X(i)-W/2)*(1-s)})}
  if(owner&&c.owner!=='stays'&&i===2){
   place(g,home,2.3,0,3.9,a);
   if(c.owner==='keeps'){place(g,card,3,.55,4.1,a);tag.at(1.5,1.55,3.9)}
   else{
    // The old loan stays behind, torn. A new one is signed at the new home.
    a?g.tween(350,q=>{card.rotation.z=q*1.35;card.position.y=.55-.3*q}):(card.rotation.z=1.35,card.position.y=.25);
    cross(g,-2,1.05,3.9,.8).rotation.x=Math.PI/2.6;
    page(g,3,.55,4.1,C.gold,{w:.75,h:.95});tag.set('New '+c.later+'% loan');tag.at(1.4,1.55,3.9);
   }
  }
 }
 const events=market.map((m,i)=>a=>{year(i,a);return 'Year '+(i+1)+': market rate '+m+'%.'+(c.owner&&c.owner!=='stays'&&i===2?' The owner moves.':'')});
 const ok=task?task.solved(c,c):c.owner==='stays'?r.most<=start:c.owner?false:r.worst>=0&&r.most<=4;
 const verdict=c.owner&&c.owner!=='stays'?'After moving, the yearly payment is '+money(r.years.at(-1).pay)+'.':'Household paid '+money(r.paid)+' in all. Lender kept '+money(r.lender)+'.';
 events.push(()=>verdict);
 return steps(r,ok,'A $100 interest-only loan. Market rates go from '+market[0]+'% to '+c.later+'% in year three.',events,700);
}
// What went wrong with one wrong setup, for the box on the back.
export const miss={
 shield:(s,c)=>{
  const r=sim(c),end=r.years.at(-1);
  if(c.later>4)return c.type==='floating'?'The floating loan passed the rise on, so the household’s yearly payment went from $4 to '+money(end.pay)+' instead of staying steady.'
   :'The payment stayed at $4, but the lender’s short money now costs '+money(c.later-1)+' a year. It loses money from year three.';
  return c.type==='fixed'?'The fixed loan kept the payment at $4, so the household got nothing from the drop in rates.'
   :'The payment fell to '+money(end.pay)+', but the lender still pays $3 a year for its long money. It loses money from year three.';
 },
 move:(s,c)=>c.later>c.start?'Repaying gives up the cheap '+c.start+'% loan. The new loan costs '+c.later+'%, so the yearly payment rises from $'+c.start+' to $'+c.later+'.'
  :'Taking the old loan along keeps paying '+c.start+'% when new loans cost '+c.later+'%. The payment stays $'+c.start+' and could be $'+c.later+'.',
};
