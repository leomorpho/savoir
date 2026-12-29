// The panel of settings under a board. Every deck shows its settings here, in the same place and the same way:
// an icon, a name, the present value, and one dot per value, so that nobody has to guess that a tap moves to the next one.
import * as deck from '#deck';
import {icon} from './icons.js';
// controls: [{name, values, icon}]. at(i) is the index of the present value and tap(i) moves on. Returns paint(), which shows what at(i) says now.
export function levers(box,controls,at,tap){
 box.textContent='';box.className='levers';
 const parts=controls.map((c,i)=>{
  const b=document.createElement('button'),pic=c.icon||(deck.icons||{})[c.name];
  b.className='labhit lever tappable';b.setAttribute('aria-label',c.name);
  b.innerHTML='<span class="lvname">'+(pic?icon(pic):'')+'<span>'+c.name+'</span></span><b></b><span class="lvdots"></span>';
  b.onclick=()=>{tap(i);b.classList.remove('moved');void b.offsetWidth;b.classList.add('moved')};
  box.appendChild(b);return b});
 return ()=>controls.forEach((c,i)=>{
  const list=typeof c.values==='function'?c.values():c.values,n=at(i),b=parts[i];
  b.querySelector('b').textContent=list[n];b.setAttribute('aria-description',list[n]);
  b.querySelector('.lvdots').innerHTML=list.map((_,k)=>'<i'+(k===n?' class="on"':'')+'></i>').join('')});
}
