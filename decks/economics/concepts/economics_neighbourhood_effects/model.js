// A childhood as eighteen blocks, and families who move by choice or by lot. Pure rules, then the scene.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {pick} from '../../kit.js';
// age: the child’s age at a move. years: childhood years left in the new area.
export const years=age=>Math.max(0,18-age);
// how: who gets to move. compare: which groups are set side by side. Movers by choice start ahead.
export function study({how='choose',compare='all'}){
 const head=how==='choose'?2:0,mix=compare==='all'?1:0,gain=1;
 return {gain,head,shown:gain+head+mix,clean:how==='lottery'&&compare==='lost'};
}
// help: support with moving. wait: years before moving.
export function move({help=false,wait=0,age=4}){return {moved:help,years:help?years(age+wait):0}}
export const tasks={
 lottery:{
  make:r=>({task:'lottery',sample:pick(r,['One city','Another city']),how:'choose',compare:'all',show:['how','compare']}),
  q:s=>s.sample+' wants to know what moving to a better area itself does to children. Choose who gets to move, and whom to compare them with.',
  solved:(s,c)=>study(c).clean,
  answer:()=>({how:'lottery',compare:'lost'}),
  why:()=>'A draw makes winners and losers alike on average, so a later gap can be traced to the move.',
  real:'Winning the chance to move is not the same as moving, which studies have to allow for.'},
 timing:{
  make:r=>({task:'timing',age:pick(r,[4,6,8]),help:false,wait:5,show:['help','wait']}),
  q:s=>'A family with a '+s.age+'-year-old wants to move but finds searching and renting hard. Give the child the most childhood years in the better area.',
  solved:(s,c)=>c.help&&c.wait===0,
  answer:()=>({help:true,wait:0}),
  why:()=>'Help with search, money and landlords lets the move happen, and moving sooner gives more childhood years.',
  real:'Family nearby can be a good reason to stay, so not every stay is a failure.'},
};
export const figures={
 age:{at:15,show:['at']},
 draw:{how:'choose',compare:'lost',show:['how']},
};
export const button='Follow the families';
export const settings=s=>shown([
 ['at','Age at the move',[[5,'5'],[10,'10'],[15,'15']]],
 ['how','Who moves',[['choose','Who chooses to'],['lottery','Lottery winners']]],
 ['compare','Compare with',[['all','All who stayed'],['lost','Who lost the draw']]],
 ['help','Moving support',[[false,'Voucher only'],[true,'Search help too']]],
 ['wait','Move',[[0,'Now'],[5,'In 5 years']]],
],s);
const row=(g,z)=>Array.from({length:18},(_,i)=>{const o=g.group(-4.25+i*.5,0,z);o.m=g.mat(C.grey);g.box(o,.42,.4,1.1,.05,o.m,0,.2,0);return o});
function childhood(g,c){
 const age=c.task?c.age+c.wait:c.at,moved=c.task?c.help:true,n=moved?years(age):0;
 const blocks=row(g,0);
 g.label('Birth',-4.2,0,1.5);g.label('Age 18',4,0,1.5);
 g.label('<span style="color:'+C.grey+'">■</span> old area',-2.5,0,-3);g.label('<span style="color:'+C.green+'">■</span> better area',2.2,0,-3);
 const child=g.person(-4.25,-1.4,C.cyan);
 const first=c.task?c.age:0;
 const tag=g.label('',0,0,3.2,'num none');
 const X=a=>-4.25+Math.min(17,a)*.5;
 const events=[
  a=>{place(g,child,X(c.task?c.age:age),0,-1.4,a);return c.task?'The child is '+c.age+' today.':'The family moves when the child is '+age+'.'},
  a=>{if(c.task&&!moved)return 'A voucher alone: finding and renting a home proves too hard, so the family stays.';
   place(g,child,X(age),0,-1.4,a);blocks.forEach((o,i)=>{if(i>=age){o.m.color.set(C.green);if(a)g.hop(o)}});return c.task?(c.wait?'Five years later the family moves, at age '+age+'.':'With search help, the family moves now.'):'Every year after the move is spent in the better area.'},
  ()=>{tag.set(n+' childhood years in the better area','num');return n+' of 18 childhood years are in the better area.'},
 ];
 events.push(()=>c.task?(n?(c.wait?'Waiting used up years the child cannot get back.':'Help made the move possible while many years remain.'):'No move, so the child gains no years there.'):'The later the move, the fewer years are left to build a gain.');
 return steps({n},c.task?tasks.timing.solved(c,c):age<13,c.task?'Each block is one childhood year, from birth to 18.':'Each block is one year of a childhood, from birth to 18.',events,900);
}
export function timeline(g,c){
 if(!('how' in c))return childhood(g,c);
 const r=study(c),task=tasks[c.task],choose=c.how==='choose';
 g.slab(-2.5,-1,4.3,3.4,C.mist,.1);g.slab(2.5,-1,4.3,3.4,C.mint,.1);
 g.label('Stays',-2.5,0,-3.6);g.label('Moves',2.5,0,-3.6);
 // gold families had more to start with
 const fam=Array.from({length:8},(_,i)=>g.person(-3.9+(i%4)*.95,-1.8+Math.floor(i/4)*1.5,i%2?C.gold:C.purple));
 g.label('<span style="color:'+C.gold+'">●</span> more means at the start',0,0,1.9);
 const bars=[-2.5,2.5].map((x,i)=>{const o=g.group(x,0,3.4);o.m=g.mat(i?C.green:C.steel);g.box(o,1.6,1,.6,.04,o.m,0,.5,0);o.scale.y=.001;o.visible=false;return {o,x,tag:g.label('',x,0,4.6,'num none')}});
 const who=choose?[1,3,5,7]:[0,1,4,5];
 const events=[
  a=>{who.forEach((k,i)=>place(g,fam[k],1.2+(i%2)*1.6,0,-1.8+Math.floor(i/2)*1.5,a));return choose?'Families who choose to move go. Here they had more to start with.':'Names are drawn at random. Both groups start alike.'},
  a=>{const vals=[1,1+r.shown];bars.forEach((b,i)=>{b.o.visible=true;const h=vals[i]*.35;if(a)g.tween(500,q=>{b.o.scale.y=h*q||.001});else b.o.scale.y=h;b.tag.set(i?'+'+r.shown:'Base','num')});return 'Years later, the movers’ children earn '+r.shown+' units more than the comparison group.'},
 ];
 events.push(()=>r.clean?'The groups differed only by the draw, so the gap is the move.':c.how==='choose'?'Part of the gap came from the families, not the place.':'Mixing in families who never entered the draw brings other differences back.');
 return steps(r,task?task.solved(c,c):c.how==='lottery','Eight similar-looking families. The colour shows what they start with.',events,1000);
}
export const miss={
 lottery:(s,c)=>study(c).clean?'':c.how==='choose'?'Families who chose to move differ from those who stayed, so the gap mixes the family with the place.':'A lottery was used, but the comparison includes families who never entered it. Compare winners with losers.',
 timing:(s,c)=>tasks.timing.solved(s,c)?'':!c.help?'With a voucher alone this family cannot find and rent a home there, so the child spends no years in the better area.':'The move happens, but waiting five years leaves fewer childhood years in the better area.',
};
