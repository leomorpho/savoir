// Trays of holdings. Each ball is a slice of money coloured by what it rests on; a shock hits every ball of one kind, wherever it sits.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices,place} from '../../../../cards/steps.js';
import {cross} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// 1 = rests on the shocked risk, 0 = on something else. Each array is one tray.
export function sim({add='none'}){
 const broad=[1,1,1,0,0,0];
 const trays={none:[broad],account:[[1,0,0],[1,1,0]],fund:[broad,[1,1,1,1]],other:[[1,1,0,0],[0,0,0,0]]}[add];
 const all=trays.flat(),share=all.filter(x=>x).length/all.length;
 return {trays,share};
}
export function job({hold='employer'}){return {savings:hold!=='broad',pay:true,both:hold!=='broad'}}
const KIND={tech:'Tech',banks:'Bank'};
export const tasks={
 spread:{
  make:r=>({task:'spread',sector:pick(r,['tech','banks']),add:'none',show:['add']}),
  q:s=>'A broad fund already holds many '+KIND[s.sector].toLowerCase()+' firms. Lower how much one '+KIND[s.sector].toLowerCase()+' shock can hit.',
  solved:(s,c)=>sim(c).share<sim({add:'none'}).share,
  answer:()=>({add:'other'}),
  why:s=>'Only holdings that rest on other risks dilute the '+KIND[s.sector].toLowerCase()+' share. A new account or a matching fund does not.',
  real:'Holdings can still fall together in a recession, so protection is never complete.'},
 salary:{
  make:r=>({task:'salary',firm:pick(r,['shop','maker']),hold:pick(r,['employer','split']),show:['hold']}),
  q:s=>'You work for a '+(s.firm==='shop'?'retailer':'manufacturer')+'. Keep one firm’s failure from hitting your savings along with your pay.',
  solved:(s,c)=>!job(c).both,
  answer:()=>({hold:'broad'}),
  why:()=>'Your pay already rests on your employer. A broad fund means one failure does not take savings with it.',
  real:'Knowing the firm well does not stop it from failing.'},
};
export const miss={
 spread:(s,c)=>c.add==='account'?'Splitting the same fund into two accounts adds a label, not a different risk. The shocked share is unchanged.'
  :c.add==='fund'?'The new fund holds the same kind of firm, so the shocked share of your money went up.'
  :'Nothing was added, so the broad fund’s many similar firms still make up the same share of your money.',
 salary:(s,c)=>c.hold==='employer'?'One failure took your pay and your savings in the same blow, because both rested on the employer.'
  :'Two accounts holding the same employer shares fall together. The number of accounts changes nothing.',
};
export const figures={fund:{add:'none',show:['add']}};
export const button='Send the shock';
export const settings=s=>shown([
 choices('add','Change the money',{none:'Nothing',account:'Second account',fund:'Similar fund',other:'Different assets'}),
 choices('hold','Savings held as',{employer:'Employer shares',split:'Employer, 2 accounts',broad:'Broad fund'}),
],s);
const tray=(g,x,z,w)=>{g.slab(x,z,w,2.4,C.wood,.12);for(const s of [-1,1]){g.box(g.group(x,.25,z+s*1.25),w,.28,.12,.03,g.mat(C.brown),0,0,0);g.box(g.group(x+s*(w/2),.25,z),.12,.28,2.5,.03,g.mat(C.brown),0,0,0)}};
function spread(g,c){
 const r=sim(c),sector=c.sector||'tech';
 const n=r.trays.length,xs=n===1?[0]:[-2.6,2.6],balls=[];
 r.trays.forEach((t,i)=>{tray(g,xs[i],0,n===1?5.4:4.4);
  t.forEach((hit,k)=>{const o=g.ball(xs[i]-1.2+(k%3)*1.2,.55,-.55+Math.floor(k/3)*1.1,hit?C.purple:C.cyan,.43);balls.push({o,hit})});
  g.label(c.add==='account'?'Account '+(i+1):i?(c.add==='fund'?'Second fund':'Other assets'):'Broad fund',xs[i],0,2.2)});
 const share=g.label('',0,2.2,-2.8,'num none');
 g.label('<span style="color:'+C.purple+'">●</span> '+KIND[sector]+' firms &nbsp; <span style="color:'+C.cyan+'">●</span> other',0,0,3.6);
 const events=[
  a=>{if(a)balls.forEach(b=>g.hop(b.o));return c.add==='none'?'One broad fund. Half of it rests on '+KIND[sector].toLowerCase()+' firms.':c.add==='account'?'The same holdings, now in two accounts.':c.add==='fund'?'A second fund, holding much the same firms.':'Some money moves into things that rest on other risks.'},
  a=>{balls.forEach(b=>{if(!b.hit)return;b.o.m.color.set(C.red);if(a)g.shake(b.o)});return 'A '+KIND[sector].toLowerCase()+' shock hits every ball of that kind, in any tray.'},
  ()=>{share.set(Math.round(r.share*100)+'% hit','num');return Math.round(r.share*100)+'% of the money is hit.'+(r.share<.5?' Less than before.':' No less than before.')},
 ];
 return steps(r,c.task?tasks.spread.solved(c,c):r.share<.5,'Each ball is a slice of money. Its colour is the risk it rests on.',events,1100);
}
function salary(g,c){
 const r=job(c),hold=c.hold;
 const firm=g.group(-3.6,0,-2.2);g.box(firm,2.2,2,1.5,.06,g.mat(C.purple),0,1,0);for(let i=0;i<2;i++)g.box(firm,.4,1,.4,.04,g.mat(C.steel),-.5+i,2.4,0);
 g.label('Employer',-3.6,3.8,-2.2);
 const me=g.person(-3.6,1.6,C.cyan);g.label('Your pay',-3.6,0,2.8);
 const coin=g.disc(-3.6,2.2,1.6,.35,.15,C.green);
 const n=hold==='split'?2:1,balls=[];
 for(let i=0;i<n;i++){const x=n===2?.6+i*3:2.2;tray(g,x,.2,n===2?2.6:4);
  for(let k=0;k<4;k++)balls.push(g.ball(x-.5+(k%2),.55,-.25+Math.floor(k/2)*.9,hold==='broad'?[C.cyan,C.pink,C.wood,C.purple][k]:C.purple,.4))}
 g.label(hold==='broad'?'Broad fund':n===2?'Two accounts':'Employer shares',2.2,0,2.8);
 const events=[
  a=>{firm.children[0].material=g.mat(C.red);if(a)g.shake(firm);return 'The employer runs into serious trouble.'},
  a=>{coin.visible=false;cross(g,-3.6,2.4,1.6,.9).rotation.x=.9;if(a)g.shake(me);return 'Your pay stops.'},
  a=>{(r.both?balls:[balls[3]]).forEach(b=>{b.m.color.set(C.red);if(a)g.shake(b)});
   return r.both?'The savings fall with the job, in every account that holds the shares.':'One slice of the broad fund suffers. The rest does not.'},
 ];
 return steps(r,c.task?tasks.salary.solved(c,c):!r.both,'Your pay comes from one firm. Watch what else rests on it.',events,1100);
}
export const timeline=(g,c)=>c.task==='salary'?salary(g,c):spread(g,c);
