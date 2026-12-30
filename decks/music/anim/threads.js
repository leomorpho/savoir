// Voice threads: every voice is a ribbon through time, higher is higher. A held note stays flat, a moving voice bends.
// view: {beat, labels: [[text, beats], ...], voices: [[[pitch or null, beats, 'again'], ...], ...], inst}
// The same pitch twice in a row is held. Add 'again' to strike it again. Voices run from low to high.
import {midi,spell,clamp,mix,ease} from '../../../cards/player.js';

const COLORS=C=>[C.blue,C.cyan,C.purple,C.pink,C.brown];
const LEFT=16,RIGHT=344,TOP=46,THICK=17;
function lay({voices,beat=.7}){
 return voices.map(notes=>{
  let b=0;const out=[];
  for(const [name,beats,again] of notes){
   const p=name==null?null:midi(name),last=out.at(-1);
   if(last&&last.p===p&&!again)last.d+=beats*beat;else out.push({p,name,t:b*beat,d:beats*beat});
   b+=beats}
  return out});
}
export const threads={
 height:view=>{const p=lay(view).flat().filter(n=>n.p!=null).map(n=>n.p);return TOP+THICK+18+(Math.max(...p)-Math.min(...p))*gap(p)},
 score(view){
  const lines=lay(view);
  return {inst:view.inst||'piano',end:Math.max(...lines.map(l=>l.at(-1).t+l.at(-1).d))+.35,notes:lines.flat().filter(n=>n.p!=null).map(n=>({t:n.t,d:n.d-.03,p:n.p}))};
 },
 draw(K,view,score){
  const lines=lay(view),p=score.notes.map(n=>n.p),low=Math.min(...p),step=gap(p),total=score.end-.35;
  const X=t=>mix(LEFT,RIGHT,t/total),Y=v=>K.H-10-THICK/2-(v-low)*step,colors=COLORS(K.C);
  let b=0;const beat=view.beat||.7;
  const heads=(view.labels||[]).map(([text,beats],i)=>{
   const a=X(b*beat),z=X((b+=beats)*beat);
   if(i)K.add('line',{x1:a,x2:a,y1:32,y2:K.H-4,stroke:K.line,'stroke-dasharray':'2 5'});
   return {t:(b-beats)*beat,e:K.text(text,(a+z)/2,17,{'font-size':15,'font-weight':700})}});
  const wipe=K.wipe(),dim=K.add('g',{opacity:.3}),names=K.add('g'),lit=K.add('g',{'clip-path':wipe.clip}),dots=[];
  lines.forEach((line,i)=>{
   const color=view.colors?K.C[view.colors[i]]:colors[i%colors.length];let d='',open=false;
   const bend=v=>Math.min(13,(X(v.t+v.d)-X(v.t))*.3),turns=[];
   line.forEach((n,k)=>{
    if(n.p==null){open=false;return}
    const next=line[k+1],joined=next&&next.p!=null&&next.p!==n.p;
    d+=(open?' L':' M')+(X(n.t)+(open?bend(n):THICK/2))+' '+Y(n.p);
    const x=X(n.t+n.d);
    if(joined){const w=bend(n),v=bend(next);turns.push([x-w,x+v,Y(n.p),Y(next.p)]);d+=` L${x-w} ${Y(n.p)} C${x} ${Y(n.p)} ${x} ${Y(next.p)} ${x+v} ${Y(next.p)}`}
    else d+=` L${x-THICK/2-1.5} ${Y(n.p)}`;
    open=joined});
   for(const g of [dim,lit])K.add('path',{d,fill:'none',stroke:color,'stroke-width':THICK,'stroke-linecap':'round','stroke-linejoin':'round'},null,g);
   line.forEach((n,k)=>{if(n.p!=null)for(const [g,fill] of [[names,K.ink],[lit,'#fff']])K.text(spell(n.name),X(n.t)+(k?18:10),Y(n.p)+.5,{'font-size':12,'font-weight':700,fill},g)});
   dots.push({line,turns,e:K.add('circle',{r:6,fill:'#fff',stroke:color,'stroke-width':4,opacity:0})});
  });
  return t=>{
   const x=X(Math.min(t,total));wipe.to(t>=total?360:x);
   heads.forEach((h,i)=>h.e.setAttribute('fill',t>=h.t&&(!heads[i+1]||t<heads[i+1].t)&&t<=total&&t>0?'var(--lever-ink)':'var(--fg)'));
   for(const {line,turns,e} of dots){
    const n=line.find(n=>t>=n.t&&t<n.t+n.d);
    const turn=turns.find(([a,z])=>x>a&&x<z);   // ride the bend
    K.set(e,n&&n.p!=null&&t>0?{opacity:1,cx:x,cy:turn?mix(turn[2],turn[3],along((x-turn[0])/(turn[1]-turn[0]))):Y(n.p)}:{opacity:0});
   }
  };
 },
};
function gap(p){const r=Math.max(...p)-Math.min(...p);return clamp(190/Math.max(r,1),6.5,15)}
// Height of the bend at a part q of its width. Both handles of the curve sit in the middle, so it is steeper there than ease().
function along(q){let a=0,z=1;for(let i=0;i<14;i++){const m=(a+z)/2;if(1.5*m*(1-m)+m**3<q)a=m;else z=m}return ease(a)}
