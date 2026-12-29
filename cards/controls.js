// Sticker like visible choices for settings with only a few short values.
import {levers} from './levers.js';
import {icon} from './icons.js';
const BTN='type="button" class="labhit tappable seg" ';
export const compactChoices=(box,controls,at,tap,pics={})=>{
 const values=c=>typeof c.values==='function'?c.values():c.values;
 const fits=controls.length>0&&controls.every(c=>{const list=values(c);return list.length>=2&&list.length<=3&&list.every(v=>String(v).length<=8)});
 if(!fits)return levers(box,controls,at,tap,pics);
 box.textContent='';box.className='ctls segments';
 const rows=controls.map(c=>{const el=document.createElement('div');el.className='ctl';el.setAttribute('role','group');el.setAttribute('aria-label',c.name);box.appendChild(el);return el});
 const build=(el,c,i,list)=>{
  el.style.setProperty('--n',list.length);const pic=c.icon||pics[c.name],head='<div class="ctname">'+(pic?icon(pic):'')+'<span>'+c.name+'</span></div>';
  el.innerHTML=head+'<div class="row"><div class="on-bar"></div>'+list.map((v,k)=>'<button '+BTN+'data-pick="'+k+'" data-k="'+k+'" aria-pressed="false">'+v+'</button>').join('')+'</div>';
  el.dataset.values=JSON.stringify(list);el.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const n=+b.dataset.pick;if(at(i)!==n)tap(i,n)});
 };
 return ()=>rows.forEach((el,i)=>{
  const list=values(controls[i]),n=at(i);
  if(JSON.stringify(list)!==el.dataset.values)build(el,controls[i],i,list);
  el.style.setProperty('--at',n);
  el.querySelectorAll('[data-k]').forEach(b=>{const on=+b.dataset.k===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 });
};
compactChoices.css=`.ctls{display:flex;flex-wrap:wrap;gap:9px 10px;margin:0 0 8px;color:var(--fg);user-select:none;-webkit-user-select:none}
.ctl{position:relative;box-sizing:border-box;flex:var(--n) 1 calc(var(--n)*76px);min-width:0}.ctname{display:flex;align-items:center;justify-content:center;gap:4px;font-size:12px;font-weight:700;line-height:1.2;color:var(--lever-ink)}.ctname .labico{width:14px;height:14px}
.ctls .labhit{position:relative;transform:none;border-radius:0;padding:4px 3px;cursor:pointer;pointer-events:auto}.ctls button{position:relative;transform:none;margin:0;font:inherit;color:inherit;-webkit-appearance:none;appearance:none}.ctls button:active{background:none}
.segments .row{position:relative;display:flex;margin-top:5px;border:var(--lever-edge);border-radius:var(--lever-round);background:var(--lever-bg);box-shadow:var(--lever-shadow);overflow:hidden}
.segments .on-bar{position:absolute;top:0;bottom:0;left:0;width:calc(100%/var(--n));transform:translateX(calc(var(--at)*100%));background:var(--seg-on);transition:transform .24s cubic-bezier(.3,1.25,.5,1)}
.segments .seg{flex:1 1 0;min-width:0;min-height:46px;padding:4px 3px;border:0;border-radius:0;font-size:12.5px;font-weight:650;line-height:1.12;color:var(--fg-2);transition:color .15s}
.segments .seg+.seg{border-left:var(--seg-line)}.segments .seg.on{color:var(--seg-ink);font-weight:750}.segments .seg:focus-visible{outline-offset:-4px}`;
