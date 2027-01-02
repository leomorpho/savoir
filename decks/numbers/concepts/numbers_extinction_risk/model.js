// A field of species: a small checked patch, a share spread over the rest, and the line a mass extinction needs.
import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
const ALL=100,CHECKED=20,AT_RISK=5;
export function field({base='checked',label='counted'}){
 return {risk:base==='all'?AT_RISK*ALL/CHECKED:AT_RISK,honest:base==='all'?label==='estimated':label==='counted'};
}
export function mass({lost=2,measure='rate',call='yes'}){return {happened:lost>75,ok:measure==='total'&&call==='no'}}
export const tasks={
 state:{
  make:r=>({task:'state',want:pick(r,['checked','all']),base:'checked',label:'estimated',show:['base','label']}),
  q:s=>s.want==='all'?'State how large the problem may be across all species, and say how you know.':'State how many species were checked and found at risk, and say how you know.',
  solved:(s,c)=>c.base===s.want&&field(c).honest,
  answer:s=>({base:s.want,label:s.want==='all'?'estimated':'counted'}),
  why:s=>s.want==='all'?'The large figure applies a share from checked groups to all species, so it is an estimate.':'Only the checked species were looked at one by one, so that figure is a count.',
  real:'Only a small fraction of species has been assessed.'},
 mass:{
  make:r=>({task:'mass',lost:pick(r,[2,4]),measure:'rate',call:'yes',show:['measure','call']}),
  q:()=>'Losses are running far faster than usual. Decide, from the right measure, whether a mass extinction has happened.',
  solved:(s,c)=>mass(c).ok,
  answer:()=>({measure:'total',call:'no'}),
  why:()=>'A mass extinction means more than three quarters of species lost. A fast rate warns where things may go.',
  real:'Threatened species are mostly still alive and can still be saved.'},
};
export const miss={
 state:(s,c)=>c.base!==s.want?(s.want==='all'?'That gives only the species actually checked, which is not the size across all species.':'That is the figure scaled up to all species. Nobody checked that many one by one.')
  :s.want==='all'?'A scaled figure was called a count, as if every one of those species had been checked.':'These species were checked one by one, so calling the figure an estimate misstates it.',
 mass:(s,c)=>c.measure==='rate'?'A rate says how fast losses happen now, not how many species are gone in total.'
  :'The total lost is far below three quarters, so the threshold has not been reached.',
};
export const figures={spread:{base:'checked',label:'counted',show:['base']}};
export const button='Light the field';
export const settings=s=>shown([
 choices('base','Figure covers',{checked:'Checked only',all:'All species'}),
 choices('label','Call it',{counted:'A count',estimated:'An estimate'}),
 choices('measure','Judge by',{rate:'Speed of loss',total:'Total lost'}),
 choices('call','Mass extinction?',{yes:'Happened',no:'Not yet'}),
],s);
const dots=(g,col)=>Array.from({length:ALL},(_,i)=>g.disc(-4.05+(i%10)*.9,.02,-2.5+Math.floor(i/10)*.55,.22,.14,col));
const isChecked=i=>i%10<5&&i<40;
function spread(g,c){
 const r=field(c),d=dots(g,C.night);
 g.label('Dark: never checked',0,0,3.6);
 const tag=g.label('',0,0,-3.9,'num none');
 const events=[
  a=>{d.forEach((o,i)=>{if(isChecked(i)){o.m.color.set(C.white);if(a)g.hop(o)}});return 'Only a small patch has been assessed.'},
  a=>{let n=0;d.forEach((o,i)=>{if(isChecked(i)&&i%4===0&&n<AT_RISK){n++;o.m.color.set(C.red);if(a)g.hop(o)}});tag.set(AT_RISK+' of '+CHECKED+' at risk','num');return 'Some of the checked species are at risk.'},
  a=>{if(c.base!=='all')return 'The count stays within what was checked.';
   d.forEach((o,i)=>{if(!isChecked(i)&&i%4===0){o.m.color.set(C.blush);if(a)g.hop(o)}});tag.set('About '+r.risk+' of '+ALL,'num');return 'Pale red applies the same share to the unchecked rest.'},
  ()=>r.honest?c.base==='all'?'An estimate of scale, not a checked list.':'A checked count, and only of what was checked.':'The words claim more, or less, than the figure can bear.',
 ];
 return steps(r,c.task?tasks.state.solved(c,c):true,'Each disc stands for a group of species. Most have never been checked.',events,1100);
}
function threshold(g,c){
 const r=mass(c),d=dots(g,C.white);
 const tag=g.label('',0,0,-3.9,'num none');g.label('Dark: lost',0,0,3.6);
 const events=[
  a=>{d.slice(0,c.lost).forEach(o=>{o.m.color.set(C.off);if(a)g.hop(o)});return c.lost+' of '+ALL+' are lost, many times faster than usual.'},
  ()=>{d.slice(0,75).forEach((o,i)=>{if(i>=c.lost)o.m.color.set(C.pale)});return 'Blue shows how many a mass extinction would have to exceed.'},
  ()=>{tag.set(c.measure==='rate'?'Fast rate':c.lost+' of '+ALL,'num');return c.measure==='rate'?'Speed alone says nothing about the total gone.':c.call==='no'?'The total is nowhere near the line. The warning still stands.':'The total is far short of the line.'},
 ];
 return steps(r,c.task?tasks.mass.solved(c,c):true,'A mass extinction needs more than three quarters of species gone.',events,1100);
}
export const timeline=(g,c)=>c.task==='mass'?threshold(g,c):spread(g,c);
