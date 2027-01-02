// A meadow and a fishery. Pure rules, then grass that thins or recovers, and boats that race or take a share.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {flag,badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
const YEARS=4;
// rule: how grazing is limited. entry: who may graze. newcomers: how many try to come. shares, check: fixed catch shares, and counting what boats land.
export function meadow({rule='none',entry='open',newcomers=0}){
 const inside=entry==='open'?newcomers:0;
 const animals=(rule==='none'?8:rule==='limit'?6:4)+inside;
 const grass=[12];
 for(let y=0;y<YEARS;y++)grass.push(Math.max(0,Math.min(12,grass[y]+4-animals)));
 return {grass,animals,inside,kept:grass.at(-1)===12};
}
export function fishery({shares=false,check=false,boats=4}){
 const landed=!shares?boats*2:check?boats:boats+2,stock=[12];
 for(let y=0;y<YEARS;y++)stock.push(Math.max(0,Math.min(12,stock[y]+boats-landed)));
 return {stock,landed,kept:stock.at(-1)===12};
}
export const sim=c=>'shares' in c?fishery(c):meadow(c);
export const tasks={
 meadow:{
  make:r=>({task:'meadow',rule:'none',entry:'open',newcomers:pick(r,[2,3,4]),show:['rule','entry']}),
  q:s=>s.newcomers+' outsiders want to graze a village meadow. Set its arrangement so the grass is still full after four seasons.',
  solved:(s,c)=>meadow(c).kept,
  answer:()=>({rule:'watched',entry:'members'}),
  why:()=>'A clear membership keeps extra herds out. A limit holds only when breaches are seen and punished.',
  real:'Communities that lasted usually knew who belonged, could see who broke a limit and had a way to settle quarrels.'},
 catch:{
  make:r=>({task:'catch',shares:false,check:false,boats:pick(r,[3,4,5]),show:['shares','check']}),
  q:s=>s.boats+' boats fish one bank. The total allowed catch is safe for the fish. Set the rules so the fish stock lasts.',
  solved:(s,c)=>fishery(c).kept,
  answer:()=>({shares:true,check:true}),
  why:()=>'A share removes the reason to race. Checking landings stops a boat from quietly taking more than its share.',
  real:'Someone also has to set the total and decide who gets shares at the start.'},
};
export const figures={
 graze:{rule:'none',entry:'members',newcomers:0,show:['rule']},
 share:{shares:false,check:true,boats:4,show:['shares']},
};
export const button='Pass four seasons';
export const settings=s=>shown([
 ['rule','Grazing rule',[['none','No limit'],['limit','Limit only'],['watched','Watched limit']]],
 ['entry','Who may graze',[['open','Anyone'],['members','Members']]],
 ['shares','Catch shares',[[false,'None'],[true,'Each boat']]],
 ['check','Landings',[[false,'Unchecked'],[true,'Checked']]],
],s);
function sea(g,c){
 const r=fishery(c),{boats}=c;
 g.slab(0,0,9.6,5.4,C.pale,.12);
 const fish=Array.from({length:12},(_,i)=>g.ball(-2.4+(i%4)*1.6,.3,-1.5+Math.floor(i/4)*.9,C.cyan,.24));
 const colours=[C.purple,C.pink,C.brown,C.sky,C.lilac];
 const fleet=Array.from({length:boats},(_,i)=>{const x=-3.2+i*6.4/(boats-1),o=g.group(x,.12,1.9);
  g.box(o,.9,.3,.6,.12,g.mat(colours[i]),0,.15,0);g.box(o,.07,.7,.07,.02,g.mat(C.dark),0,.6,0);return o});
 const tag=g.label('Fish stock 12',0,0,-3.4,'num');
 const note=g.label(c.shares?'A share per boat':'First come, first served',0,0,3.9,'pill');
 if(c.check)badge(g,'eye',4.2,.9,-2.2,'green');
 const events=r.stock.slice(1).map((n,i)=>a=>{
  fish.forEach((f,k)=>f.visible=k<n);
  fleet.forEach((b,k)=>{if(a)g.hop(b);b.position.z=c.shares?1.9:1.9-(i%2?0:.45)});
  tag.set('Fish stock '+n,n<12?'num bad':'num');
  return 'Season '+(i+1)+': the boats land '+r.landed+' and '+c.boats+' fish breed. Stock: '+n+'.';
 });
 events.push(()=>r.kept?'Each boat takes its share and the stock holds.':c.shares?'Some boats land more than their share, unseen. The stock still falls.':'Each boat races for the next fish, so the stock falls.');
 return steps(r,r.kept,'Each fish stands for part of the stock. Watch how many are left each season.',events,800);
}
export function timeline(g,c){
 if('shares' in c)return sea(g,c);
 const r=meadow(c),{newcomers=0}=c;
 const tiles=Array.from({length:12},(_,i)=>{const x=-2.7+(i%4)*1.8,z=-2+Math.floor(i/4)*1.35,soil=g.slab(x,z,1.7,1.25,C.wood,.08);
  const blades=g.group(x,.08,z);for(let k=0;k<5;k++)g.box(blades,.16,.5,.16,.05,g.mat(C.green),-.55+k*.27,.25,(k%2)*.35-.18);return blades});
 const cow=(x,z,col)=>{const o=g.group(x,0,z);g.box(o,.55,.38,.36,.1,g.mat(col),0,.42,0);g.box(o,.24,.24,.24,.07,g.mat(col),.37,.62,0);for(const d of [-.18,.18])g.box(o,.09,.24,.28,.02,g.mat(C.dark),d,.14,0);return o};
 const own=r.animals-r.inside;
 const herd=Array.from({length:own},(_,i)=>cow(-3.1+i*.88,2.35,C.white));
 const others=Array.from({length:newcomers},(_,i)=>cow(-1.6+i*1.1,3.8,C.purple));
 if(c.entry==='members'){for(let i=0;i<6;i++)flag(g,-4.4+i*1.76,3.05,C.blue)}
 if(c.rule==='watched')badge(g,'eye',-4.3,1.2,-1.3,'green');
 if(newcomers)g.label('Outsiders',-3.6,0,4.3);
 const tag=g.label('Grass 12 of 12',0,0,-3.9,'num');
 const events=r.grass.slice(1).map((n,i)=>a=>{
  tiles.forEach((t,k)=>{t.visible=k<n});
  herd.forEach(o=>a&&g.hop(o));
  if(!i&&r.inside)others.forEach((o,k)=>place(g,o,-2.6+k*1.6,0,1.1,a));
  tag.set('Grass '+n+' of 12',n<12?'num bad':'num');
  return 'Season '+(i+1)+': '+r.animals+' animals graze and grass for 4 grows back. '+n+' patches left.';
 });
 events.push(()=>r.kept?'The herds take no more than grows back.':c.rule==='none'?'Each herder gains from one more animal, and all lose the grass.':c.rule==='limit'?'A limit nobody checks is broken, and the grass thins.':'Outsiders ignore the local limit, and the grass thins.');
 return steps(r,r.kept,newcomers?'Purple animals belong to outsiders. Watch how much grass is left.':'Four households share this grass. Watch what is left after each season.',events,800);
}
export const miss={
 meadow:(s,c)=>meadow(c).kept?'':c.rule!=='watched'?(c.rule==='none'?'With no limit, each herder adds animals until the shared grass is gone.':'A limit that nobody watches is quietly broken, so more animals graze than grass grows back.'):'The members keep their limit, but anyone may enter. The outsiders’ animals eat more than grows back.',
 catch:(s,c)=>fishery(c).kept?'':!c.shares?'Without shares, a fish left behind goes to a rival, so every boat races and the stock falls.':'Shares exist, but nobody counts what is landed. Boats take extra and the stock still falls.',
};
