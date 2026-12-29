// Small reusable pieces for the shared Line board look.
import {Mesh,ShaderMaterial,MeshBasicMaterial,MeshToonMaterial,DataTexture,RedFormat,NearestFilter,BackSide,
 SphereGeometry,BufferAttribute,Color,Vector3} from 'three';

export const squash=(much=.25,wobbles=1.5,landMs=380)=>({
 stretch:q=>1+much*.7*Math.sin(Math.PI*q),landMs,
 land:q=>1-much*Math.cos(q*wobbles*2*Math.PI)*(1-q)**2*Math.min(1,q*8),
});
export const spring=(far=1.7)=>q=>1+(far+1)*(q-1)**3+far*(q-1)**2;

export const toon=(...steps)=>{const map=new DataTexture(new Uint8Array(steps.map(v=>v*255)),steps.length,1,RedFormat);map.minFilter=map.magFilter=NearestFilter;map.needsUpdate=true;
 return color=>new MeshToonMaterial({color,gradientMap:map})};

export function outline(color,width=.05){
 const ink=w=>new ShaderMaterial({side:BackSide,uniforms:{c:{value:new Color(color)}},
  vertexShader:`attribute vec3 out3;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec2 n=(mat3(modelViewMatrix)*out3).xy;float l=length(n);p.xy+=l>.001?n/l*${w.toFixed(4)}*smoothstep(0.,.3,l/length(mat3(modelViewMatrix)*out3)):vec2(0.);p.z-=.04;gl_Position=projectionMatrix*p;}`,
  fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
 const thick=ink(width),thin=ink(width*.6),hair=ink(width*.45);
 return o=>{
  const g=o.geometry;
  if(!g.attributes.out3){
   const p=g.attributes.position,n=g.attributes.normal,at=new Map(),v=new Vector3(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>x.toFixed(3)).join();
   for(let i=0;i<p.count;i++){const k=key(i);if(!at.has(k))at.set(k,new Vector3());at.get(k).add(v.fromBufferAttribute(n,i))}
   const d=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)at.get(key(i)).toArray(d,i*3);
   g.setAttribute('out3',new BufferAttribute(d,3));g.computeBoundingBox();g.userData.mid=g.boundingBox.getSize(v).toArray().sort((a,b)=>a-b)[1];
  }
  if(g.userData.mid>.06)o.add(new Mesh(g,g.userData.mid>.4?thick:g.userData.mid>.13?thin:hair));
 };
}

export const face=({ink='#262b36',head=1.15,body=1}={})=>{const eye=new SphereGeometry(.05,12,10);return g=>{
 const [b,h]=g.children,m=new MeshBasicMaterial({color:ink});b.scale.set(body,1,body);h.scale.setScalar(head);h.position.y+=.31*(head-1);
 for(const d of [-1,1]){const e=new Mesh(eye,m);e.scale.set(1,1.5,.6);e.position.set(d*.115,.06,.285);h.add(e)}g.userData.person=true;
}};
