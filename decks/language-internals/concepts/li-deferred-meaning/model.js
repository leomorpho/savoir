// What a string literal keeps: one fused strip, or separate parts. Then a renderer turns it into a page.
// how: 'str' is an f-string, 'join' a template whose parts are glued as they are, 'safe' a template whose value is escaped.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export function run({how}){
 const parts=how!=='str',escaped=how==='safe';
 return {parts,escaped,markup:!escaped};
}
export const tasks={
 fix:{
  make:r=>({task:'fix',thing:r()<.5?'display name':'comment title',how:'str',show:['how']}),
  q:s=>'A '+s.thing+' containing <b> goes into a web page. Choose how to build the page so that it shows as typed.',
  solved:(s,c)=>!run(c).markup,
  answer:()=>({how:'safe'}),
  why:()=>'The template keeps the value apart, and the renderer must then escape that part.',
  real:'Separate parts help only when the renderer treats values as data.'},
 break:{
  make:r=>({task:'break',thing:r()<.5?'display name':'comment title',how:'safe',show:['how']}),
  q:s=>'Keep the fixed text and the '+s.thing+' as separate parts, and still let <b> in the value act as markup.',
  solved:(s,c)=>{const r=run(c);return r.parts&&r.markup},
  answer:()=>({how:'join'}),
  why:()=>'A renderer that glues the parts unchanged throws the boundary away.',
  real:'A template is not protection by itself.'},
};
export const figures={demo:{how:'join',show:['how']}};
export const button='Build the page';
export const settings=s=>shown([
 choices('how','Build with',{str:'f-string',join:'Template, joined',safe:'Template, escaped'}),
],s);
export function timeline(g,c){
 const r=run(c),Z=-1.9;
 g.label('get_name()',0,0,-5.9,'pill');
 const value=g.ball(-3.4,.55,-5.9,C.gold,.45);
 g.label((r.parts?'t':'f')+'"Hi {get_name()}, welcome"',0,0,-4.1,'pill blue');
 const fixed=[g.slab(-2.55,Z,2.2,1.5,C.steel,.35),g.slab(2.55,Z,2.2,1.5,C.steel,.35)],hole=g.slab(0,Z,2.5,1.5,C.white,.1);
 const text=[g.label('',-2.55,.4,Z,'pill none'),g.label('',0,.6,Z,'pill none'),g.label('',2.55,.4,Z,'pill none')];
 g.slab(0,.9,7.8,.35,C.dark,.3);g.label('renderer',0,0,1.8);
 const sheet=g.slab(0,4.6,7.2,2.6,C.pale,.25);
 g.label('web page',0,0,6.7);
 const out=g.label('',0,.4,5.1,'pill none');
 let fused;
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.markup,
  'The value from get_name() is the text &lt;b&gt;. Watch when the call runs and what the literal keeps.',[
  a=>{place(g,value,0,.35,Z,a);
   fixed.forEach((o,i)=>text[i*2].set(i?'", welcome"':'"Hi "','pill'));
   return 'get_name() runs now, as the literal is created. Nothing about the value is postponed.'},
  a=>{
   g.remove(value);
   if(r.parts){text[1].set('&lt;b&gt;','pill gold');hole.m.color.set(C.gold);if(a)g.hop(hole);return 'The template keeps three parts. The value is still marked as a value.'}
   fixed.forEach(o=>g.remove(o));g.remove(hole);fused=g.slab(0,Z,7.6,1.5,C.steel,.35);
   text[0].set('','pill none');text[2].set('','pill none');text[1].set('"Hi &lt;b&gt;, welcome"','pill');
   if(a)g.shake(fused);return 'The f-string fuses everything into one string. The boundary is gone.'},
  a=>{
   sheet.m.color.set(r.markup?C.red:C.green);if(a)g.hop(sheet);
   if(!r.markup){out.set('Hi &lt;b&gt;, welcome','pill');return 'The renderer escapes only the value part, so the page shows the tag as text.'}
   out.set('Hi <span style="font-weight:900;font-size:16px">, welcome</span>','pill');
   return r.parts?'The renderer glued the parts unchanged. The tag made the rest of the page bold.':'The renderer cannot tell which characters were the value. The tag turns text bold.'},
 ],1300);
}
export const miss={
 fix:(s,c)=>run(c).parts?'The parts were separate, but the renderer glued the value in unchanged, so the tag became markup.':'The f-string had already fused value and fixed text, so the tag was read as markup.',
 break:(s,c)=>run(c).parts?'The renderer escaped the value part, so the tag showed as text and did nothing.':'An f-string keeps no separate parts. The question asks for parts that stay apart.',
};
