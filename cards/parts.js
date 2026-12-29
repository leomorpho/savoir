// Props that more than one model uses. k is the stage. Each returns its group, with .m as the material to tint.
// Look here before you build something. A prop only one card needs stays in that card; move it here when a second card wants it.
import {C} from './stage.js';
import {icon} from './icons.js';
const ink=k=>k.mat(C.dark);
// a block centred on x,y,z
export const brick=(k,x,y,z,w,h,d,col)=>{const o=k.group(x,y,z);o.m=k.mat(col);k.box(o,w,h,d,.05,o.m,0,0,0);return o};
// a flat tile with 1 to 3 dots, for things that have an order
export function tile(k,x,y,z,dots,col){
 const o=brick(k,x,y,z,.95,.3,.8,col),m=ink(k);
 for(let i=0;i<dots;i++)k.box(o,.17,.06,.17,.02,m,(i-(dots-1)/2)*.27,.17,0);
 return o;
}
export function database(k,x,z,col=C.mute,{r=.9,step=.34}={}){
 const o=k.group(x,0,z);o.m=k.mat(col);
 for(let i=0;i<3;i++){const d=k.disc(0,i*step,0,r,step*.83,col);d.children[0].material=o.m;o.add(d)}
 return o;
}
// a standing sheet with lines of text
export function page(k,x,y,z,col=C.white,{w=1,h=1.2,lines=3,ink:c=C.mute}={}){
 const o=brick(k,x,y,z,w,h,.16,col),m=k.mat(c);
 for(let i=0;i<lines;i++)k.box(o,w*.62,.09,.06,.02,m,0,h*.24-i*h*.24,.09);
 return o;
}
// a clock lying on the ground. turn(ms, rounds) moves its hand
export function clock(k,x,z,{r=.65,col=C.white}={}){
 const o=k.disc(x,0,z,r,.2,col),hand=k.group(0,.27,0,o);
 k.box(hand,.1,.08,r*.8,.03,ink(k),0,0,-r*.32);k.box(o,.34,.08,.1,.03,ink(k),.13,.25,0);
 o.turn=(ms,rounds=1)=>k.tween(ms,q=>{hand.rotation.y=-q*rounds*Math.PI*2});
 return o;
}
export function flag(k,x,z,col=C.mute,y=0){
 const o=k.group(x,y,z);o.m=k.mat(col);
 k.box(o,.1,1.4,.1,.03,ink(k),0,.7,0);k.box(o,.78,.46,.1,.03,o.m,.42,1.18,0);
 return o;
}
export function padlock(k,x,y,z,col){
 const o=k.group(x,y,z),d=ink(k);o.m=k.mat(col);k.box(o,.62,.48,.34,.1,o.m,0,.24,0);
 for(const s of [-.17,.17])k.box(o,.1,.36,.1,.04,d,s,.6,0);
 k.box(o,.44,.1,.1,.04,d,0,.78,0);
 return o;
}
// a flat red cross: something is broken or refused here
export function cross(k,x,y,z,size=.8,col=C.red){
 const o=k.group(x,y,z);o.m=k.mat(col);
 for(const a of [.75,-.75])k.box(o,size,.14,.15,.04,o.m,0,0,0).rotation.y=a;
 return o;
}
// a standing bar for an amount, such as time left. to(height, ms) changes it
export function meter(k,x,z,height,col=C.blue,max=height){
 const o=k.group(x,0,z),bar=k.group(0,.08,0,o);o.m=k.mat(col);
 k.box(o,.62,.08,.62,.03,ink(k),0,.04,0);k.box(o,.1,max+.12,.1,.03,k.mat(C.grey),0,(max+.12)/2,-.3);
 k.box(bar,.42,1,.42,.05,o.m,0,.5,0);
 const set=v=>{o.value=v;bar.scale.y=Math.max(v,.02)};set(height);
 o.to=(v,ms=200)=>{const from=o.value;return k.tween(ms,q=>set(from+(v-from)*q))};
 return o;
}
// an icon in place of a word, on a small pill. cls: green, bad, gold, off, blue or nothing
export const badge=(k,name,x,y,z,cls='')=>k.label(icon(name),x,y,z,'pill pic '+cls);
