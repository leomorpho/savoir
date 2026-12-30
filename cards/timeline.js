// A model describes its settings and builds a seekable sequence from one configuration.
// Render a complete state for each step, so reverse movement never depends on playback history.
import {icon} from './icons.js';
// The kind of value picks the control: two options are a switch, ordered numbers a stepper, anything else a menu.
function control(name,values,pick){
 const two=values.length===2,steps=!two&&values.every(([,t],i)=>/^\d/.test(t)&&(!i||parseFloat(t)>parseFloat(values[i-1][1])));
 const box=document.createElement(two||steps?'div':'label'),title=document.createElement('span');
 title.innerHTML=name;box.append(title);
 const button=(text,label,i)=>{const b=document.createElement('button');b.className='tappable';b.innerHTML=text;if(label)b.setAttribute('aria-label',label);b.onclick=()=>pick(i());return b};
 if(!two&&!steps){
  const select=document.createElement('select');select.className='tappable';box.className='menu';
  for(const [,t] of values)select.add(new Option(t));
  if(values.some(([,t])=>t.length>13))box.classList.add('wide');
  select.onchange=()=>pick(select.selectedIndex);box.append(select);
  return {box,show(i){select.selectedIndex=i}};
 }
 const row=document.createElement('div');row.className='field';box.append(row);
 box.setAttribute('role','group');box.setAttribute('aria-label',title.textContent);
 if(two){
  box.className='switch';if(values[0][1].length+values[1][1].length>16)box.classList.add('wide');
  const both=values.map(([,t],i)=>button(t,'',()=>i));row.append(...both);
  return {box,show(i){both.forEach((b,k)=>b.setAttribute('aria-pressed',k===i))}};
 }
 let at=0;box.className='stepper';
 const less=button('−','Less: '+title.textContent,()=>at-1),more=button('+','More: '+title.textContent,()=>at+1),value=document.createElement('output');
 row.append(less,value,more);
 return {box,show(i){at=i;value.textContent=values[i][1];less.disabled=!i;more.disabled=i===values.length-1}};
}
// A field is [key, title, [[value, text], ...], {at, keep}]. at: the setting is one place in a list. keep: a guess, which leaves the scene as it is.
export function timeline(host,g,M,s,{onChange=()=>{},onSent=()=>{},note,...opts}){
 const box=host.querySelector('.labctl'),view=host.querySelector('.labstage');
 host.classList.add('timeline');
 g.cam.position.set(0,16,19);g.cam.lookAt(0,.55,0);g.cam.updateMatrixWorld();
 // The caption stands above the scene and keeps its height, so a finger on the slider never hides it and nothing below it moves.
 const head=document.createElement('div');head.className='tlhead';view.before(head);
 head.innerHTML='<div class="settings"></div><div class="labout" role="status"></div>';
 const [settings,out]=head.children;
 view.style.margin='0 auto';
 box.innerHTML='<div class="transport"><input class="tappable" type="range" min="0" value="0" aria-label="Animation step"><span></span></div><div class="stepping"><button class="step tappable" aria-label="One step back"></button><button class="labgo tappable"></button><button class="step tappable" aria-label="One step forward"></button></div><div class="labnote"></div>';
 const [back,go,next]=box.querySelectorAll('button'),seek=box.querySelector('input'),time=box.querySelector('.transport span');
 box.lastChild.textContent=note||'';
 const cfg={...s},fields=M.settings(s,opts);
 const inputs=fields.map(([key,name,values,{at,keep}={}])=>{
  const c=control(name,values,i=>{
   const v=values[i][0],to={[key]:at==null?v:cfg[key].map((old,k)=>k===at?v:old)};
   if(keep){Object.assign(cfg,to);paint()}else set(to);
   onChange({...cfg})});
  settings.append(c.box);return c;
 });
 let sequence,index,playing=false,turn=0;
 function status(){
  const finished=index===sequence.end;
  go.setAttribute('aria-label',playing?'Pause':finished?'Replay':index?'Resume':M.button);
  go.innerHTML=playing?'Ⅱ':finished?'↻':icon('play');
  back.disabled=!index;next.disabled=finished;
 }
 function show(n,animate=false){
  index=n;seek.value=n;
  time.textContent=sequence.time?sequence.time(n):n+' / '+sequence.end;
  seek.setAttribute('aria-valuetext',time.textContent);
  const {caption,ok}=sequence.draw(n,animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  out.innerHTML='<span class="'+(n===sequence.end?(ok&&(!opts.judge||opts.judge(cfg))?'good':'bad'):'dim')+'">'+caption+'</span>';
  if(n===sequence.end){playing=false;onSent({...cfg},sequence.result)}
  status();
 }
 const paint=()=>fields.forEach(([key,,values,{at}={}],i)=>inputs[i].show(values.findIndex(([v])=>v===(at==null?cfg[key]:cfg[key][at]))));
 function set(c){
  turn++;playing=false;Object.assign(cfg,c);g.reset();
  paint();
  sequence=M.timeline(g,cfg,opts);seek.max=sequence.end;show(0);
 }
 const jump=n=>{set({});show(n)};
 seek.oninput=()=>jump(seek.valueAsNumber);
 back.onclick=()=>jump(index-1);
 next.onclick=()=>{const n=index;jump(n);show(n+1,true)};   // settle first: a quick second tap may come while things still move
 async function run(){
  if(playing){turn++;playing=false;status();return}
  if(index===sequence.end)set({});
  const me=++turn;playing=true;status();
  while(me===turn&&index<sequence.end){
   await g.wait(index===0?250:sequence.delay||750);
   if(me!==turn)return;
   show(index+1,true);
  }
 }
 set({});
 return {set,run};
}
