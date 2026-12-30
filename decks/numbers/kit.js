// Small helpers shared by the Numbers models.
export const pick=(r,a)=>a[Math.floor(r()*a.length)];
// Every setup of the settings a round shows. Used by the checks.
export const setups=fields=>fields.reduce((all,[key,,choices])=>all.flatMap(s=>choices.map(([v])=>({...s,[key]:v}))),[{}]);
// A flat bar from x0 to the right: its length is the quantity. to(length, animate) changes it.
export function bar(g,x0,z,len,col,{d=.7,h=.3,y=0}={}){
 const o=g.group(x0,y,z),inner=g.group(0,0,0,o);o.m=g.mat(col);
 g.box(inner,1,h,d,.02,o.m,.5,h/2,0);
 o.set=l=>{o.len=l;inner.scale.x=Math.max(l,.001);inner.visible=l>.001};o.set(len);
 o.to=(l,animate,ms=450)=>{
  if(!animate){o.set(l);return}
  const from=o.len;g.tween(ms,q=>o.set(from+(l-from)*q));
 };
 return o;
}
// A bar that starts at one place and travels to another.
export function travel(g,from,to,len,col,animate,opts){
 const o=bar(g,from[0],from[1],len,col,opts),y=o.position.y;
 if(animate)g.move(o,[to[0],y,to[1]],480,.7);
 else o.position.set(to[0],y,to[1]);
 return o;
}
