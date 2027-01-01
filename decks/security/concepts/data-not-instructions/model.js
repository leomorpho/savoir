import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';

// In this toy printer a title can coincide with a print instruction.
export function print({title,slot}){
 return {copies:slot==='program'?title:1,printed:slot==='value',changed:slot==='program'};
}
const make=(r,task,slot)=>({task,title:r()<.5?2:3,slot,show:['slot']});
const title=c=>'“'+(c.title===2?'Two':'Three')+' copies”';
export const tasks={
 fix:{
  make:r=>make(r,'fix',r()<.5?'program':'drop'),
  q:s=>'A poster’s title is '+title(s)+'. Print it exactly as written on a single sheet.',
  solved:(s,c)=>print(c).printed&&print(c).copies===1,
  answer:()=>({slot:'value'}),
  why:()=>'The print plan asks for one sheet. Filling in a text field leaves the plan alone and preserves the title.',
  real:'Bind a search term to a parameter in a fixed query. Keep the query structure under the application’s control.'},
 audit:{
  make:r=>make(r,'audit',r()<.5?'value':'drop'),
  q:s=>'The printer was set for one sheet. A title of '+title(s)+' produced '+s.title+' sheets. Where did the title go?',
  solved:(s,c)=>print(c).copies===s.title,
  answer:()=>({slot:'program'}),
  why:s=>'The printer read '+title(s)+' as a new print order. Formatting the output later cannot undo that order.',
  real:'A template engine can interpret text as instructions before the result reaches a browser.'},
};
export const figures={printer:{title:2,slot:'program',show:['slot']}};
export const button='Print the poster';
export const settings=s=>shown([choices('slot','Use title as',{program:'Print order',value:'Title box',drop:'Leave out'})],s);
export function timeline(g,c){
 const r=print(c),order=c.slot==='program',skip=c.slot==='drop',words=title(c);
 const text=(t,x,z,cls='')=>g.label(t,x,.3,z,'pill '+cls);
 const slide=(l,from,to,a)=>{
  if(a)g.tween(450,q=>l.at(from[0]+(to[0]-from[0])*q,.3,from[1]+(to[1]-from[1])*q));
  else l.at(to[0],.3,to[1]);
 };
 // one command line, as the printer reads it: orders on the dark strip, a closed box for the title
 g.label('The printer reads this line',0,0,-3.3);
 g.slab(0,-1.1,8.4,2.6,C.dark,.12);
 g.slab(2.1,-1.4,3.6,1.45,C.white,.24);
 text('PRINT',-3.2,-1.4);
 const count=text('copies: 1',-1.2,-1.4);
 const hole=text('title: empty',2.1,-1.4,'off');
 const chip=text(words,0,-5,'blue');
 g.label('Poster title',0,0,-6.9);
 const ok=c.task?tasks[c.task].solved(c,c):r.printed;
 return steps(r,ok,'A poster title arrives. It happens to sound like a print order.',[
  a=>{
   if(skip){chip.set(words,'none');return 'The title is thrown away before the line is built.'}
   slide(chip,[0,-5],order?[-1.2,-.25]:[2.1,-1.4],a);
   if(!order)hole.set('','none');
   return order?'The title is pasted among the orders, as more of the line.':'The title is put inside the title box, outside the orders.';
  },
  ()=>{
   if(order){chip.set(words,'none');count.set('copies: '+c.title,'pill bad')}
   return order?'The printer reads the words as an order and rewrites the copy count.':skip?
    'The orders are intact, but the title box stays empty.':'The printer obeys the orders and never reads inside the box as one.';
  },
  a=>{
   const n=r.copies;
   for(let i=0;i<n;i++){
    const x=(i-(n-1)/2)*2.7;
    g.slab(x,4,2.4,3.4,r.printed?C.white:C.pale,.2);
    text(r.printed?words:'no title',x,4,r.printed?'green':'bad');
   }
   return r.printed?'One poster, with the exact words. They stayed data.':order?
    'The words became orders: '+n+' posters, and none has the title.':'One poster came out, but its title was lost.';
  },
 ],1350);
}
export const miss={
 fix:(s,c)=>print(c).changed?'The printer treated the title as an order. It printed extra sheets and lost the title.':'Discarding the title keeps the count at one, but the words never appear on the poster.',
 audit:(s,c)=>print(c).printed?'The title box keeps the original order of one sheet, even when the title sounds like an order.':'The printer never saw the words. It still had instructions for just one sheet.',
};
