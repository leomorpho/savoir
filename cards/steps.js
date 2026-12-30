// Each event adds to the previous scene. Seeking rebuilds from zero without motion.
export function steps(result,ok,initial,events,delay=780){
 let last=0,caption=initial;
 return {result,end:events.length,delay,draw(n,animate){
  while(last<n)caption=events[last++](animate);
  return {caption,ok};
 }};
}
export const choices=(key,title,options)=>[key,title,Object.entries(options)];
// the value is the place in the list
export const options=(key,title,texts)=>[key,title,texts.map((t,i)=>[i,t])];
export const toggle=(key,title,off,on)=>[key,title,[[false,off],[true,on]]];
export const numbers=(key,title,values)=>[key,title,values.map(v=>[v,String(v)])];
export function editable(fields,locked,opts){
 return fields.filter(([k])=>opts.open||!(Array.isArray(locked)?locked.includes(k):locked===k));
}
// A lesson model shows one setting and an exercise two at most: s.show names them. The round fixes the rest and the text says so.
export const shown=(fields,s)=>fields.filter(([k])=>s.show.includes(k));
export function place(g,o,x,y,z,animate){
 if(animate)g.move(o,[x,y,z],360,.5);
 else o.position.set(x,y,z);
}
