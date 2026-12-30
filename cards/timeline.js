// A model describes its settings and builds a seekable sequence from one configuration.
// Render a complete state for each step, so reverse movement never depends on playback history.
import {icon} from './icons.js';
export function timeline(host,g,M,s,{onChange=()=>{},onSent=()=>{},note,...opts}){
 const box=host.querySelector('.labctl'),view=host.querySelector('.labstage');
 host.classList.add('timeline');
 g.cam.position.set(0,16,19);g.cam.lookAt(0,.55,0);g.cam.updateMatrixWorld();
 const settings=document.createElement('div');
 settings.className='settings';view.before(settings);
 view.style.margin='0 auto';
 box.innerHTML='<div class="transport"><button class="labgo tappable"></button><input class="tappable" type="range" min="0" value="0" aria-label="Animation step"><span></span></div><div class="labout" role="status"></div><div class="labnote"></div>';
 const go=box.querySelector('button'),seek=box.querySelector('input'),time=box.querySelector('.transport span'),out=box.querySelector('.labout');
 box.lastChild.textContent=note||'';
 const cfg={...s},fields=M.settings(s,opts);
 const inputs=fields.map(([key,name,values])=>{
  const label=document.createElement('label'),select=document.createElement('select');
  select.className='tappable';label.innerHTML='<span>'+name+'</span>';label.append(select);
  for(const [,text] of values)select.add(new Option(text));
  if(values.some(([,text])=>text.length>15))label.className='wide';
  select.onchange=()=>{set({[key]:values[select.selectedIndex][0]});onChange({...cfg})};
  settings.append(label);return select;
 });
 let sequence,index,playing=false,turn=0;
 function status(){
  const finished=index===sequence.end;
  go.setAttribute('aria-label',playing?'Pause':finished?'Replay':index?'Resume':M.button);
  go.innerHTML=playing?'Ⅱ':finished?'↻':icon('play');
 }
 function show(n,animate=false){
  index=n;seek.value=n;
  time.textContent=sequence.time?sequence.time(n):n+' / '+sequence.end;
  seek.setAttribute('aria-valuetext',time.textContent);
  const {caption,ok}=sequence.draw(n,animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
  out.innerHTML='<span class="'+(n===sequence.end?(ok?'good':'bad'):'dim')+'">'+caption+'</span>';
  if(n===sequence.end){playing=false;onSent({...cfg},sequence.result)}
  status();
 }
 function set(c){
  turn++;playing=false;Object.assign(cfg,c);g.reset();
  fields.forEach(([key,,values],i)=>inputs[i].selectedIndex=values.findIndex(([v])=>v===cfg[key]));
  sequence=M.timeline(g,cfg,opts);seek.max=sequence.end;show(0);
 }
 seek.oninput=()=>{const n=seek.valueAsNumber;set({});show(n)};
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
