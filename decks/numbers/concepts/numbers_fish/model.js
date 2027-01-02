// A pond that refills a quarter of itself each season, then many stocks of different sizes.
import {C} from '../../../../cards/stage.js';
import {steps,shown,options,toggle} from '../../../../cards/steps.js';
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const CATCH=[2,3,6];
export function pond({take}){
 const rows=[{stock:12,got:0}];
 for(let i=0;i<4;i++){const s=rows.at(-1).stock,grown=Math.min(16,s+Math.round(s/4)),got=Math.min(grown,CATCH[take]);rows.push({stock:grown-got,got})}
 return {rows,end:rows[4].stock,last:rows[4].got,total:rows.reduce((a,r)=>a+r.got,0),steady:rows[4].stock===12};
}
// Five stocks: three small overfished ones and two large well-managed ones.
export const SIZE=[1,1,1,6,6],OVER=[true,true,true,false,false];
export function report({weigh}){
 const amount=i=>weigh?SIZE[i]:1,all=SIZE.reduce((a,_,i)=>a+amount(i),0),bad=SIZE.reduce((a,_,i)=>a+(OVER[i]?amount(i):0),0);
 return {over:Math.round(bad/all*100)};
}
export const tasks={
 catch:{
  make(r){const want=pick(r,['steady','collapse']);return {task:'catch',want,take:0,show:['take']}},
  q:s=>s.want==='steady'?'Take the largest catch this pond can give season after season.':'Fish so hard that the last season’s catch is the smallest of these choices.',
  solved:(s,c)=>c.take===(c.want==='steady'?1:2),
  answer:s=>({take:s.want==='steady'?1:2}),
  why:s=>s.want==='steady'?'The pond replaces 3 a season, so taking 3 leaves the stock where it was.':'Taking more than the pond replaces shrinks the stock until little is left to catch.',
  real:'A wild stock can renew itself, but not without limit.'},
 report:{
  make(r){const want=pick(r,['over','sound']);return {task:'report',want,weigh:want==='over',show:['weigh']}},
  q:s=>s.want==='over'?'Make a truthful report in which most of the fishery is overfished.':'Make a truthful report in which most of the fish comes from sound stocks.',
  solved:(s,c)=>c.weigh===(c.want==='sound'),
  answer:s=>({weigh:s.want==='sound'}),
  why:s=>s.want==='over'?'Counting stocks gives each small one the same vote as a large one.':'Weighing what is landed lets the large, well-managed stocks dominate.',
  real:'Both reports can be true because they count different things.'},
};
export const figures={
 season:{take:2,show:['take']},
 reports:{weigh:false,show:['weigh']},
};
export const button='Go fishing';
export const settings=s=>shown([
 options('take','Catch each season',['2','3','6']),
 toggle('weigh','Report by','Stocks','Weight'),
],s);
export function timeline(g,c){return c.take!=null?water(g,c):stocks(g,c)}
function water(g,c){
 const r=pond(c);
 g.disc(-1,0,0,3.4,.15,C.sky);
 const fish=Array.from({length:16},(_,i)=>{const a=i*2.4,rad=.5+Math.sqrt(i)*.62,o=g.group(-1+Math.cos(a)*rad,.3,Math.sin(a)*rad*.8);g.box(o,.55,.22,.3,.12,g.mat(C.blue),0,0,0);g.box(o,.18,.18,.34,.04,g.mat(C.blue),-.35,0,0);o.visible=i<12;return o});
 const boat=g.group(3.8,.1,0);g.box(boat,1.6,.5,1,.2,g.mat(C.brown),0,.25,0);g.box(boat,.08,1.2,.08,.02,g.mat(C.dark),0,1,0);g.box(boat,.7,.6,.08,.02,g.mat(C.white),.4,1.2,0);
 const tag=g.label('Stock 12',-1,0,-5),got=g.label('Caught 0',3.8,0,2.2);
 const season=i=>a=>{const row=r.rows[i];fish.forEach((o,k)=>o.visible=k<row.stock);if(a)g.hop(boat);tag.set('Stock '+row.stock,row.stock<12?'bad':'');got.set('Caught '+row.got);return 'Season '+i+': the pond regrows, then '+row.got+' are taken.'};
 return steps(r,c.task?tasks[c.task].solved(c,c):r.steady,'A pond of 12 fish grows by about a quarter each season.',[
  season(1),season(2),season(3),season(4),
  ()=>r.end>12?'The stock grew. A larger catch could have been taken.':r.steady?'The stock holds, and the catch can go on.':'The stock is gone or going, and catches fall with it.',
 ],800);
}
function stocks(g,c){
 const r=report(c),X=[-4.4,-2.6,-.8,1.5,4.2];
 const ponds=SIZE.map((n,i)=>{const o=g.disc(X[i],0,0,n>1?1.25:.65,c.weigh?.2+n*.25:.2,OVER[i]?C.blush:C.mint);return o});
 g.label('Small, overfished',-2.6,0,-2.8);g.label('Large, sound',2.9,0,-2.8);
 const note=g.label('',0,0,3.6);
 return steps(r,c.task?tasks[c.task].solved(c,c):true,'Five fish stocks: three small and two large.',[
  a=>{ponds.forEach(o=>{if(a)g.hop(o)});return c.weigh?'Each stock now counts by the fish landed from it.':'Each stock counts once, whatever its size.'},
  ()=>{note.set('Overfished: '+r.over+'%',r.over>50?'bad':'green');return c.weigh?'By weight, only a small part is from overfished stocks.':'By number of stocks, most are overfished.'},
 ],950);
}
export const miss={
 catch:(s,c)=>c.want==='steady'?(c.take===0?'The stock holds and grows, but 3 could be taken each season without running it down.':'Taking 6 removes more than the pond replaces, so the stock and later catches fall.'):(c.take===0?'A catch of 2 lets the stock grow. Later catches stay at 2, not driven down by overfishing.':'A catch of 3 matches regrowth, so the stock and the catch hold steady.'),
 report:(s,c)=>c.weigh?'By weight the large sound stocks dominate, so most fish is not from overfished ones.':'Counting stocks, three of five are overfished, so most do not look sound.',
};
