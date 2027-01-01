import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
const words={straw:['straw','berry'],rasp:['rasp','berry']};
export function run({word,form}){
 const w=words[word].join('');
 let pieces;
 if(form==='plain')pieces=words[word];
 else if(form==='caps')pieces=word==='straw'?['st','raw','ber','ry']:['ra','sp','ber','ry'];
 else pieces=[...w];
 if(form==='caps')pieces=pieces.map(p=>p.toUpperCase());
 return {w,pieces,count:pieces.length};
}
const forms={plain:'lowercase',caps:'CAPITALS',spaced:'s p a c e d'};
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['form'],word:r()<.5?'straw':'rasp',form:'plain'}),
  q:s=>'Give the model every r as its own separate piece.',
  solved:(s,c)=>c.form==='spaced',
  answer:s=>({form:'spaced'}),
  why:s=>'Spaced letters are cut one by one, so each r arrives alone.',
  real:'For exact character work, use code or spell the text out, and verify.'},
 break:{
  make:r=>({task:'break',show:['form'],word:r()<.5?'straw':'rasp',form:'plain'}),
  q:s=>'Make this word cost the model exactly 4 tokens.',
  solved:(s,c)=>run(c).count===4,
  answer:s=>({form:'caps'}),
  why:s=>'The capitals are cut into four pieces, unlike the two in lowercase.',
  real:'Count tokens with the tokenizer of the model you use.'}
};
export const figures={demo:{show:['form'],word:'straw',form:'plain'}};
export const button='Cut the word';
export const settings=s=>shown([choices('form','Written as',forms)],s);
export function timeline(g,c){
 const t=run(c),n=t.w.length,dx=.86,x=i=>(i-(n-1)/2)*dx;
 const letter=i=>c.form==='caps'?t.w[i].toUpperCase():t.w[i];
 const tiles=[...t.w].map((_,i)=>g.slab(x(i),-3.4,.78,1.2,C.pale,.3));
 const names=[...t.w].map((_,i)=>g.label(letter(i),x(i),.35,-3.4,'pill'));
 g.label('Text',0,1.2,-6.6);
 g.slab(0,3.2,8.8,2.4,C.floor,.2);
 g.label('What the model gets',0,0,5.6);
 const spans=[];let at=0;
 for(const p of t.pieces){spans.push([at,at+p.length-1]);at+=p.length}
 const id=p=>[...p].reduce((v,ch)=>(v*31+ch.charCodeAt(0))%900,7)+100;
 return steps(t,c.task?tasks[c.task].solved(c,c):t.count<n,'Watch where the cuts fall in this made-up tokenizer.',[
  a=>{spans.slice(1).forEach(([s])=>{const bx=x(s)-dx/2,o=g.group(bx,a?2.4:0,-3.4);g.box(o,.1,1.1,1.6,.03,g.mat(C.dark),0,.55,0);place(g,o,bx,0,-3.4,a)});
   return 'The text is cut into '+t.count+' pieces.'},
  a=>{spans.forEach(([s,e],k)=>{const w=(e-s+1)*dx-.14,cx=(x(s)+x(e))/2;
    const block=g.slab(a?cx:(k-(t.count-1)/2)*(t.count>5?.88:1.9),a?-3.4:3.2,Math.min(w,t.count>5?.8:1.7),1.2,C.purple,.5);
    const tx=(k-(t.count-1)/2)*(t.count>5?.88:1.9);
    const tz=t.count>5?(k%2?4:2.5):3.2;place(g,block,tx,.2,tz,a);
    g.label(String(id(t.pieces[k])),tx,.8,tz,'pill')});
   return 'Each piece becomes one ID number. It is not one input per letter.'},
  a=>{tiles.forEach((o,i)=>{if(t.w[i]==='r')o.m.color.set(c.form==='spaced'?C.green:C.gold)});
   return c.form==='spaced'?'Each r went in as its own piece, so it can be counted.':'Several letters share one ID. The model gets '+t.count+' IDs.'}
 ],1200);
}
export const miss={
 fix:(s,c)=>'Here several letters share one piece, so the model gets one number and no separate r.',
 break:(s,c)=>'This spelling is cut into '+run(c).count+' pieces, not 4. Token counts follow the cuts.'
};
