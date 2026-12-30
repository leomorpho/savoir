// The board: camera, clock, the basic shapes and the words. How it all looks is in theme.js.
import {WebGLRenderer,Scene,OrthographicCamera,Group,Mesh,MeshBasicMaterial,SphereGeometry,CapsuleGeometry,CylinderGeometry,Color,Vector3,Box3} from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {C,LAMP,material as mat,corner,light,motion,css,night,extra} from '#theme';
export {C};
export class Abort extends Error{}
// Animations nobody awaits are also cancelled on reset; that is not an error.
const quiet=p=>{p.catch(()=>{});return p};
export function stage(canvas,labels){
 const r=new WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
 const scene=new Scene(),W=11.4,ASP=1.06,H=W/ASP,cam=new OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,80);
 cam.position.set(2.1,14,19.4);cam.lookAt(0,.55,0);cam.updateMatrixWorld();
 light(r,scene);
 const skin=()=>{const look={...css,...(document.querySelector('.nightMode,.night_mode,.night-mode')?night:{})};for(const k in look)canvas.closest('.lab').style.setProperty('--'+k,look[k])};skin();
 let root=new Group(),tweens=[],waits=[],tags=[],taps=[],now=0,token=0,size=0;scene.add(root);
 const geo=new Map(),G=(k,f)=>{if(!geo.has(k))geo.set(k,f());return geo.get(k)};
 const put=(p,g,m,x=0,y=0,z=0)=>{const o=new Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);if(extra.mesh)extra.mesh(o);return o};
 const box=(p,w,h,d,rad,m,x,y,z)=>put(p,G([w,h,d,rad]+'',()=>new RoundedBoxGeometry(w,h,d,4,corner(rad,Math.min(w,h,d)))),m,x,y,z);
 const group=(x=0,y=0,z=0,p=root)=>{const g=new Group();g.position.set(x,y,z);p.add(g);return g};
 const {ease}=motion;
 // s times as high, and thinner or wider to match
 const flex=(o,s)=>{const was=o.userData.flex||1,w=Math.sqrt(was/s);o.scale.x*=w;o.scale.z*=w;o.scale.y*=s/was;o.userData.flex=s};
 const fly=(o,q)=>{if(motion.stretch)flex(o,motion.stretch(q));if(q>=1&&motion.land)tween(motion.landMs,q=>flex(o,motion.land(q)))};
 function tween(ms,fn){const k=token;return quiet(new Promise((res,rej)=>tweens.push({t0:now,ms,fn,res,rej,k})))}
 // Move the clock to t and everything that waits for it.
 function advance(t){
  now=t;
  const due=waits.filter(v=>v.t<=now);waits=waits.filter(v=>v.t>now);due.forEach(v=>v.res());
  const act=tweens;tweens=[];
  for(const v of act){const q=Math.min(1,Math.max(0,(now-v.t0)/v.ms));v.fn(q);if(q>=1)v.res();else tweens.push(v)}
 }
 const api={
  C,group,box,put,mat,cam,view:canvas.parentElement,
  get now(){return now},get root(){return root},
  reset(){skin();token++;tweens.concat(waits).forEach(t=>t.rej(new Abort()));tweens=[];waits=[];scene.remove(root);root.traverse(o=>{if(o.material)o.material.dispose()});root=new Group();scene.add(root);labels.innerHTML='';tags=[];taps=[]},
  wait:ms=>quiet(new Promise((res,rej)=>waits.push({t:now+ms,res,rej}))),
  tween,
  move(o,to,ms=450,arc=0){const a=o.position.clone(),b=new Vector3(...to);return tween(ms,q=>{o.position.lerpVectors(a,b,ease(q));o.position.y+=Math.sin(Math.PI*q)*arc;if(arc)fly(o,q)})},
  shake:o=>{const x=o.position.x;return tween(420,q=>{o.position.x=x+Math.sin(q*26)*motion.shake*(1-q)})},
  hop:o=>{const y=o.position.y;return tween(420,q=>{o.position.y=y+Math.sin(Math.PI*q)*motion.hop;fly(o,q)})},
  tint(m,c,ms=220){const a=m.color.clone(),b=new Color(c);return tween(ms,q=>{m.color.lerpColors(a,b,q)})},
  slab(x,z,w,d,c=C.floor,h=.22){const g=group(x,0,z),m=mat(c,.6);box(g,w,h,d,Math.min(.1,h/2.1),m,0,h/2,0);g.m=m;return g},
  // A small rack: white shell, dark bay, coloured drives and a status lamp.
  rack(x,z,c=C.blue,{w=1.75,n=2}={}){
   const g=group(x,0,z),h=.62+n*.56,face=mat(c);box(g,w,h,1.45,.2,mat(C.white),0,h/2+.08,0);box(g,w-.24,n*.56+.1,.1,.045,mat(C.dark,.6),0,h/2+.17,.7);
   for(let i=0;i<n;i++){box(g,w-.38,.46,.3,.09,face,0,.6+i*.56,.72);for(let k=0;k<3;k++)box(g,.045,.2,.04,.018,mat(C.white),w*.24+k*.1,.6+i*.56,.88)}
   for(const d of [-1,1])box(g,.34,.14,1.1,.06,mat(C.dark),d*(w/2-.3),.06,0);
   const lampM=new MeshBasicMaterial({color:LAMP.ok});box(g,.3,.07,.05,.02,lampM,w*.27,.25,.725);
   g.face=face;g.top=h+.1;g.color=c;g.lamp=v=>lampM.color.set(LAMP[v]||LAMP.ok);
   g.down=()=>{g.lamp('bad');return api.tint(face,C.down)};g.up=()=>{g.lamp('ok');return api.tint(face,g.color)};return g},
  person(x,z,c){const g=group(x,0,z),m=mat(c);put(g,G('cap',()=>new CapsuleGeometry(.36,.5,8,24)),m,0,.62,0);put(g,G('head',()=>new SphereGeometry(.31,28,20)),mat(C.skin),0,1.5,0);g.m=m;if(extra.person)extra.person(g);return g},
  ball(x,y,z,c=C.blue,s=.2){const g=group(x,y,z),m=mat(c,.3);put(g,G('b'+s,()=>new SphereGeometry(s,24,16)),m);g.m=m;return g},
  disc(x,y,z,rad,h,c){const g=group(x,y,z),m=mat(c,.5);put(g,G('d'+rad+h,()=>new CylinderGeometry(rad,rad,h,40)),m,0,h/2,0);g.m=m;return g},
  link(a,b,c=C.grey,w=.2){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),g=group((a[0]+b[0])/2,.04,(a[1]+b[1])/2),m=mat(c,.7);box(g,l,.08,w,.035,m,0,0,0);g.rotation.y=-Math.atan2(dz,dx);g.m=m;return g},
  remove:o=>o.parent&&o.parent.remove(o),
  label(text,x,y,z,cls=''){const el=document.createElement('div');el.className='ltag '+cls;el.innerHTML=text;labels.appendChild(el);const t={el,p:new Vector3(x,y,z),set:(s,c)=>{el.innerHTML=s;if(c!=null)el.className='ltag '+c},at:(a,b,d)=>{t.p.set(a,b,d);place(t)}};tags.push(t);place(t);return t},
  // Scenes are watched, not tapped: a tap target is only a named action that press() can run.
  tap(id,x,y,z,w,h,name,fn){const t={id,fn,el:{}};taps.push(t);return t},
  // A real button over the board: Anki on the phone only passes taps on to elements like this.
  button(x,y,z,w,h,name,fn){const el=document.createElement('button');el.className='labhit tappable';el.setAttribute('aria-label',name);el.style.width=w/W*100+'%';el.style.height=h/H*100+'%';el.onclick=fn;labels.appendChild(el);const t={el,p:new Vector3(x,y,z)};tags.push(t);place(t);return t},
  // The place under a tap, on the level y of the board.
  at(e,y=0){const b=canvas.getBoundingClientRect(),p=new Vector3((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2,-1).unproject(cam),d=cam.getWorldDirection(new Vector3());return p.addScaledVector(d,(y-p.y)/d.y)},
  press:id=>taps.find(t=>t.id===id).fn(id),
  frame(t){
   const w=canvas.parentElement.clientWidth;
   if(w!==size){size=w;r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,Math.round(w/ASP),false);tags.forEach(place)}
   advance(t);r.render(scene,cam)},
  advance,
  lost:()=>r.getContext().isContextLost(),
 };
 // From where to where the scene reaches now, from 0 (top of the board) to 1 (bottom). A label counts as two lines of text.
 function reach(){
  const y=[],add=(a,b,c)=>y.push((1-new Vector3(a,b,c).project(cam).y)/2),seen=new Box3();
  scene.updateMatrixWorld();
  for(const o of root.children){seen.setFromObject(o);if(!seen.isEmpty())for(const a of [seen.min.x,seen.max.x])for(const b of [seen.min.y,seen.max.y])for(const c of [seen.min.z,seen.max.z])add(a,b,c)}
  for(const t of tags)if(t.set&&t.el.textContent&&!t.el.classList.contains('none')){const n=y.length;add(t.p.x,t.p.y,t.p.z);y.push(y[n]-.05,y[n]+.05)}
  return y.length?[Math.min(...y),Math.max(...y)]:[0,1];
 }
 api.reach=reach;
 function place(t){const v=t.p.clone().project(cam);t.el.style.left=(v.x+1)*50+'%';t.el.style.top=(1-v.y)*50+'%'}
 return api;
}
