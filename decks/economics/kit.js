// What the Economics models share: two or three rows of money columns that grow one time step at a time.
import {C} from '../../cards/stage.js';
import {steps} from '../../cards/steps.js';
export const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const money=v=>(v<0?'−$':'$')+Math.abs(Math.round(v));
// Every setup the shown controls of a round can reach, for check.js.
export const setups=controls=>s=>controls(s).reduce((all,[key,,choices])=>
 all.flatMap(c=>choices.map(([value])=>({...c,[key]:value}))),[{}]);
const total=col=>col.reduce((sum,[v])=>sum+Math.abs(v),0);
// panels: [{title, cols:[{parts:[[value,colour],...], text}], mark}]. Parts stack from the ground, text stands over the newest column,
// mark draws a rail at that value. max is the value that reaches full height.
export function chart(g,panels,max,{high=3.3}={}){
 const wide=panels.length===3?3:3.6,gap=panels.length===3?3.55:5.3;
 const rows=panels.map((p,i)=>{
  const centre=(i-(panels.length-1)/2)*gap,step=Math.min(1.25,wide/p.cols.length),x=n=>centre+(n-(p.cols.length-1)/2)*step;
  g.slab(centre,0,wide+.3,1.35,C.floor,.08);
  g.label(p.title,centre,0,1.75);
  if(p.mark!=null){const rail=g.group(centre,.08+p.mark/max*high,-.55);g.box(rail,wide,.07,.07,.02,g.mat(C.mute),0,0,0)}
  return {p,x,step,tag:g.label('',x(0),1.1,0,'num none')};
 });
 g.label('Time →',0,0,2.75);   // columns are moments, not separate things
 return (n,animate)=>{
  for(const {p,x,step,tag} of rows){
   const col=p.cols[n];if(!col)continue;
   const at=g.group(x(n),.08,0),height=total(col.parts)/max*high;
   let y=0;
   for(const [v,colour] of col.parts){
    const h=Math.abs(v)/max*high;
    if(h>.005)g.box(at,step*.72,h,.72,.04,g.mat(colour),0,y+h/2,0);
    y+=h;
   }
   if(animate&&height>.005){
    const from=n?total(p.cols[n-1].parts)/max*high:0;
    g.tween(420,q=>{at.scale.y=(from+(height-from)*q)/height||.001});
   }
   // High enough to clear the back edge of the bar, and of the slab when the bar is empty.
   tag.set(col.text??'',col.text?'num':'num none');tag.at(x(n),height+1.1,0);
  }
 };
}
// A run: draw step 0, then one step per caption, then the verdict.
export function run(g,{panels,max,first,captions,verdict,ok,result,high,delay=900}){
 const draw=chart(g,panels,max,{high});
 draw(0,false);
 const events=captions.map((text,i)=>a=>{draw(i+1,a);return text});
 events.push(()=>verdict);
 return steps(result,ok,first,events,delay);
}
