// Rhythm wheel: one cycle is a circle, from the top, clockwise. A hand sweeps round and sounds each dot it passes.
// view: {steps, turn, cycles, rings: [{name, hits, sound, shape, accents, ties, pitch}], count: [[position, text]], groups: [length], centre, silent: [position]}
// Positions are in steps and may be fractions (swing). Rings run from outer to inner.
import {midi,clamp,mix} from '../../../cards/player.js';

const COLORS=C=>[C.blue,C.pink,C.cyan];
const CX=180,GAP=27,TAU=Math.PI*2,TAIL=.3;
const cyclesOf=view=>view.cycles||2;
// how much room text and arcs need outside the rim, and the sizes that follow from it
function size(view){
 // words round the rim, such as khali, need a wider band between the dots and the arcs
 const wordy=!!view.groups&&!!view.count?.some(c=>c[1].length>3);
 const legend=view.rings.length>1,pad=wordy?56:view.count&&view.groups?46:view.count?36:view.groups?26:16,R=(legend?98:106)-(wordy?6:0);
 return {R,pad,legend,H:2*(R+pad)+(legend?26:4),band:pad-(view.count?6:7)};
}
// a: fraction of a turn. 0 is at the top.
const at=(a,r,cy)=>[CX+r*Math.sin(a*TAU),cy-r*Math.cos(a*TAU)];
function arc(a,z,r,cy){
 const p=at(a,r,cy),q=at(z,r,cy);
 return `M${p} A${r} ${r} 0 ${z-a>.5?1:0} 1 ${q}`;
}
function dotsOf(view){
 const {R}=size(view);
 return view.rings.map((ring,i)=>[
  ...ring.hits.map(h=>({a:h/view.steps,r:R-i*GAP,size:ring.accents&&ring.accents.includes(h)?10:6.5})),
  // a rest takes its place on the outer ring, hollow
  ...(i?[]:view.silent||[]).map(h=>({a:h/view.steps,r:R,size:6.5,hollow:true})),
 ].sort((x,y)=>x.a-y.a));
}
// Which dot of the view before turns into which: those that stay put first, then the rest in order round the rim.
function pair(now,old){
 const free=[...old],from=now.map(d=>{const k=free.findIndex(o=>Math.abs(o.a-d.a)<.001);return k<0?null:free.splice(k,1)[0]});
 from.forEach((f,i)=>{if(!f)from[i]=free.shift()||null});
 return {from,gone:free};
}

export const wheel={
 morph:.6,
 height:view=>size(view).H,
 score(view){
  const {steps,turn}=view,notes=[];
  for(let c=0;c<cyclesOf(view);c++)for(const ring of view.rings)for(const h of ring.hits){
   const t=(c+h/steps)*turn,tie=(ring.ties||[]).find(x=>x[0]===h),accent=ring.accents&&ring.accents.includes(h);
   // a tied hit is a held note, so that the ear hears it last across the positions it covers
   if(tie)notes.push({t,d:(tie[1]-h)/steps*turn-.03,p:midi(ring.pitch||'C5'),g:accent?1:.7});
   else notes.push({t,d:.12,hit:ring.sound,g:accent?1:ring.accents?.length?.5:.8});
  }
  return {inst:'piano',end:cyclesOf(view)*turn+.25,notes};
 },
 draw(K,view,score,before){
  const {steps,turn,rings,count=[],groups=[]}=view,{R,pad,legend,band}=size(view),cy=R+pad+2,colors=COLORS(K.C),total=cyclesOf(view)*turn;
  const now=dotsOf(view),old=before&&before.steps?dotsOf(before):[];
  const under=K.add('g'),shapes=K.add('g'),hand=K.add('g'),over=K.add('g');

  // the rim and its equal positions
  rings.forEach((r,i)=>K.add('circle',{cx:CX,cy,r:R-i*GAP,fill:'none',stroke:K.line,'stroke-width':i?1:1.5,opacity:i?.6:1},null,under));
  for(let s=0;s<steps;s++){
   const [x1,y1]=at(s/steps,R-4,cy),[x2,y2]=at(s/steps,R+4,cy);
   K.add('line',{x1,y1,x2,y2,stroke:K.soft,'stroke-width':1.2,opacity:.55},null,under);
  }
  // positions where layers strike together are tied by a spoke
  now[0].forEach(d=>{
   const inner=now.slice(1).flat().filter(e=>!d.hollow&&Math.abs(e.a-d.a)<.001);
   if(!inner.length)return;
   const [x1,y1]=at(d.a,d.r,cy),[x2,y2]=at(d.a,Math.min(...inner.map(e=>e.r)),cy);
   K.add('line',{x1,y1,x2,y2,stroke:K.soft,'stroke-width':1.5,opacity:.4},null,under);
  });
  let start=0;
  const arcs=groups.map((n,i)=>{
   const a=start/steps,z=(start+=n)/steps,r=R+band,space=4/(TAU*r);
   return {a,z,e:K.add('path',{d:arc(a+space,z-space,r,cy),fill:'none',stroke:i%2?K.C.lilac:K.C.sky,'stroke-width':5,'stroke-linecap':'round'},null,under)};
  });
  const ties=rings.flatMap((ring,i)=>(ring.ties||[]).map(([a,z])=>({a:a/steps,z:z/steps,
   e:K.add('path',{d:arc(a/steps,(z-.3)/steps,R-i*GAP,cy),fill:'none',stroke:colors[i],'stroke-width':8,'stroke-linecap':'round',opacity:.3},null,under)})));
  const polygons=rings.map((r,i)=>r.shape&&K.add('path',{fill:colors[i],'fill-opacity':.1,stroke:colors[i],'stroke-width':2.5,'stroke-linejoin':'round'},null,shapes));

  const trail=K.add('path',{fill:K.C.sky,opacity:0},null,hand);
  const needle=K.add('line',{x1:CX,y1:cy,stroke:K.ink,'stroke-width':2.5,'stroke-linecap':'round'},null,hand);
  K.add('circle',{cx:CX,cy,r:4,fill:K.ink},null,hand);
  if(view.centre){
   // a pill, so that a longer text such as 2+2+3 stays inside
   const w=Math.max(42,view.centre.length*9+14);
   K.add('rect',{x:CX-w/2,y:cy-19,width:w,height:38,rx:19,fill:K.paper,stroke:K.line},null,hand);
   K.text(view.centre,CX,cy,{'font-size':15,'font-weight':700},hand);
  }

  const dots=now.map((list,i)=>{
   const {from,gone}=pair(list,old[i]||[]);
   const make=d=>({
    halo:K.add('circle',{fill:'none',stroke:colors[i],opacity:0},null,over),
    e:K.add('circle',d.hollow?{fill:K.paper,stroke:K.soft,'stroke-width':2.5,'stroke-dasharray':'3 2.5'}:{fill:colors[i],stroke:K.paper,'stroke-width':2},null,over)});
   return [...list.map((d,k)=>({...make(d),to:d,from:from[k]||{...d,size:0}})),...gone.map(d=>({...make(d),from:d,to:{...d,size:0},gone:true}))];
  });
  const marks=count.map(([p,text])=>{
   const [rim,y]=at(p/steps,R+22,cy),
    // a word is wide: push it sideways, away from the dots
    x=rim+Math.sin(p/steps*TAU)*Math.max(0,text.length-2)*3;
   return {a:p/steps,e:K.text(text,x,y,{'font-size':13,'font-weight':700},over)}});
  if(legend){
   const wide=rings.map(r=>18+r.name.length*7.2),y=K.H-12;
   let x=CX-(wide.reduce((a,b)=>a+b,0)+14*(rings.length-1))/2;
   rings.forEach((r,i)=>{
    K.add('circle',{cx:x+6,cy:y,r:5.5,fill:colors[i]});
    K.text(r.name,x+16,y,{'text-anchor':'start','font-size':12.5,fill:'var(--fg-2)'});
    x+=wide[i]+14;
   });
  }

  return (t,u=1)=>{
   const running=t>0&&t<total,a=running?(t/turn)%1:0;
   const [x2,y2]=at(a,R+9,cy);K.set(needle,{x2,y2});
   const tail=Math.min(.12,t/turn);
   K.set(trail,running?{opacity:.16,d:`M${CX},${cy} L${at(a-tail,R,cy)} A${R} ${R} 0 0 1 ${at(a,R,cy)} Z`}:{opacity:0});
   dots.forEach((list,i)=>{
    const points=[];
    for(const d of list){
     const turnBy=((d.to.a-d.from.a+1.5)%1)-.5,pos=d.from.a+turnBy*u,r=mix(d.from.r,d.to.r,u);
     const [cx,y]=at(pos,r,cy);
     // seconds since the hand last struck this dot
     let since=Infinity;
     if(t>0&&!d.gone&&!d.to.hollow)for(let c=0;c<cyclesOf(view);c++){const s=t-(c+d.to.a)*turn;if(s>=0&&s<since)since=s}
     const flash=since<TAIL?1-since/TAIL:0,base=mix(d.from.size,d.to.size,u);
     K.set(d.e,{cx,cy:y,r:base*(1+.45*flash)});
     K.set(d.halo,flash?{cx,cy:y,r:base+4+10*(1-flash),'stroke-width':1+3*flash,opacity:flash}:{opacity:0});
     if(!d.gone&&!d.to.hollow)points.push([pos,cx,y]);
    }
    if(polygons[i])polygons[i].setAttribute('d',points.length>1?'M'+points.sort((p,q)=>p[0]-q[0]).map(p=>p[1]+' '+p[2]).join(' L')+(points.length>2?' Z':''):'');
   });
   for(const g of arcs){const on=running&&a>=g.a-.001&&a<g.z-.001;K.set(g.e,{opacity:on?1:.55,'stroke-width':on?9:5})}
   for(const x of ties)x.e.setAttribute('opacity',running&&a>=x.a&&a<x.z?.85:.3);
   const current=running?marks.filter(m=>m.a<=a+.001).at(-1)||marks.at(-1):null;
   for(const m of marks)m.e.setAttribute('fill',m===current?'var(--lever-ink)':'var(--fg-3)');
  };
 },
};
