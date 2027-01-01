// The same yearly returns in two orders, with money taken out at the end of each year. Pure rules, then the two paths.
import {Mesh,Shape,ShapeGeometry,Vector2,Vector3} from 'three';
import {C} from '../../../../cards/stage.js';
import {shown,steps} from '../../../../cards/steps.js';
import {pick,money} from '../../kit.js';
const START=100,YEARS=4;
export const returns=(loss,early)=>early?[-loss,15,15,15]:[15,15,15,-loss];
// take: money removed each year. reserve: one year of spending kept aside as cash and spent first. trim: after a losing year, take half.
export function path({loss,early,take,reserve=false,trim=false}){
 let cash=reserve?take:0,invested=START-cash,spent=0;
 const values=[START],marks=[{before:START,cash}];
 returns(loss,early).forEach(r=>{
  invested*=1+r/100;
  const before=invested+cash;
  const want=trim&&r<0?take/2:take;
  const fromCash=Math.min(cash,want);cash-=fromCash;
  const fromInvested=Math.min(invested,want-fromCash);invested-=fromInvested;
  spent+=fromCash+fromInvested;
  values.push(invested+cash);marks.push({before,cash});
 });
 return {values,marks,end:values[YEARS],spent};
}
export function sim(c){
 const a=path({...c,early:true}),b=path({...c,early:false});
 return {early:a,late:b,gap:b.end-a.end};
}
const gapAt=(loss,take)=>sim({loss,take}).gap;
// Each survive round asks for a different balance of money left and money spent, so a different change answers it.
const GOALS=[{left:60,spend:40,reserve:true,trim:false},{left:62,spend:35,reserve:false,trim:true},{left:66,spend:35,reserve:true,trim:true}];
export const tasks={
 same:{
  make:r=>{const loss=pick(r,[30,40]),target=pick(r,[0,5,10]);return {task:'same',loss,gap:Math.round(gapAt(loss,target)),take:target===10?0:10,show:['take']}},
  q:s=>'Two savers get the same four returns, one with a '+s.loss+'% loss first and one with it last. '+(s.gap?'Find the yearly spending that leaves loss first about $'+s.gap+' behind.':'Make them finish equal.'),
  solved:(s,c)=>Math.abs(gapAt(c.loss,c.take)-c.gap)<1,
  answer:s=>({take:[0,5,10].find(take=>Math.abs(gapAt(s.loss,take)-s.gap)<1)}),
  why:()=>'Without withdrawals the same factors give the same result in any order. The more money leaves between returns, the wider the gap.',
  real:'The same holds for money paid in: cash flows make the order of returns matter.'},
 survive:{
  make:r=>({task:'survive',loss:30,goal:pick(r,[0,1,2]),early:true,take:10,reserve:false,trim:false,show:['reserve','trim']}),
  q:s=>'A 30% loss comes in the first year and the saver takes $10 a year. Finish with at least $'+GOALS[s.goal].left+' and still spend at least $'+GOALS[s.goal].spend+' over four years. The cash reserve here earns nothing.',
  goals:[
   {t:'finishes with enough left',ok:c=>path(c).end>=GOALS[c.goal].left},
   {t:'spends enough over four years',ok:c=>path(c).spent>=GOALS[c.goal].spend}],
  solved:(s,c)=>tasks.survive.goals.every(g=>g.ok(c)),
  answer:s=>({reserve:GOALS[s.goal].reserve,trim:GOALS[s.goal].trim}),
  why:()=>'Both avoid selling as much after the loss. A reserve keeps spending whole, while spending less leaves more money but buys less.',
  real:'A reserve is finite, and what it earns matters. It helps only for a while and belongs inside the whole spending plan.'},
};
export const figures={
 order:{loss:30,take:10,show:['take']},
};
export const button='Run both orders';
export const settings=s=>shown([
 ['take','Yearly spending',[[0,'$0'],[5,'$5'],[10,'$10']]],
 ['reserve','Cash reserve',[[false,'None'],[true,'One year']]],
 ['trim','After a loss',[[false,'Spend same'],[true,'Spend half']]],
],s);
// A flat drawing that faces the camera: x goes right and y up, in board units from the middle.
function sheet(g){
 const root=g.group(0,.55,0);root.quaternion.copy(g.cam.quaternion);root.translateZ(8);root.updateMatrixWorld(true);
 const live=g.group(0,0,0,root),mats={};
 const poly=(points,colour,z=0)=>{
  const o=new Mesh(new ShapeGeometry(new Shape(points.map(p=>new Vector2(...p)))),mats[colour]||=g.mat(colour));
  o.position.z=z;live.add(o);
 };
 const dot=(x,y,r,colour,z)=>poly(Array.from({length:20},(_,i)=>[x+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]),colour,z);
 const line=(points,w,colour,z=0)=>points.slice(1).forEach(([x,y],i)=>{
  const [a,b]=points[i],l=Math.hypot(x-a,y-b)||1,dx=(b-y)/l*w/2,dy=(x-a)/l*w/2;
  poly([[a+dx,b+dy],[a-dx,b-dy],[x-dx,y-dy],[x+dx,y+dy]],colour,z);
  dot(a,b,w/2,colour,z);dot(x,y,w/2,colour,z);
 });
 const world=(x,y)=>new Vector3(x,y,0).applyMatrix4(root.matrixWorld).toArray();
 const text=(s,x,y,cls='')=>{const t=g.label(s,...world(x,y),cls);t.to=(a,b)=>t.at(...world(a,b));return t};
 const clear=()=>{live.children.forEach(o=>o.geometry.dispose());live.clear()};
 return {poly,dot,line,text,clear};
}
// The money as a path through the years: a slope for what the market does, a red drop for what the saver takes.
const X=n=>-4.6+n*1.95;
export function timeline(g,c){
 const two=c.task!=='survive',task=tasks[c.task],d=sheet(g);
 const a=path({...c,early:true}),b=two?path({...c,early:false}):path({...c,early:true,reserve:false,trim:false});
 const top=Math.max(...a.marks.map(m=>m.before),...b.marks.map(m=>m.before),...a.values,100);
 const Y=v=>-3.9+v/top*6.4;
 const r=returns(c.loss,true);
 const captions=r.map((x,i)=>two
  ?'Year '+(i+1)+': blue '+(x<0?'\u2212':'+')+Math.abs(x)+'%, purple '+(returns(c.loss,false)[i]<0?'\u2212':'+')+Math.abs(returns(c.loss,false)[i])+'%. Then $'+c.take+' leaves.'
  :'Year '+(i+1)+': '+(x<0?'a loss of ':'a gain of ')+Math.abs(x)+'%, then the saver spends.');
 const ok=task?task.solved(c,c):Math.abs(b.end-a.end)<.5;
 const verdict=two
  ?(Math.abs(b.end-a.end)<.5?'Both end at '+money(a.end)+'. With nothing taken out, order did not matter.':'Loss first ends at '+money(a.end)+', loss last at '+money(b.end)+'. Early losses left less to recover.')
  :'You end with '+money(a.end)+' after spending '+money(a.spent)+'. Plain spending ends with '+money(b.end)+'.';
 const second=two?C.purple:C.mute,sides=[[b,second,.13],[a,C.blue,two?.13:.09]];
 const key=(colour,s)=>'<span style="color:'+colour+'">\u25cf</span> '+s;
 d.text(key(C.blue,two?'Loss first':'Your plan'),-3.4,4.75);
 d.text(key(second,two?'Loss last':'Plain spending'),.3,4.75);
 d.text(key(C.red,'taken out'),-3.4,4.05);
 if(c.reserve)d.text(key(C.green,'cash reserve'),.3,4.05);
 d.text('$100',-5.2,Y(100));
 for(let n=1;n<=4;n++)d.text('Year '+n,X(n-.5),-4.75);
 const ends=[d.text('',0,0,'num'),d.text('',0,0,'num')];
 const draw=p=>{
  d.clear();
  for(let x=-4.6;x<3.2;x+=.4)d.line([[x,Y(100)],[x+.18,Y(100)]],.05,C.mute);
  d.line([[X(0),Y(0)],[X(4),Y(0)]],.06,C.mute);
  // the cash set aside, spent first
  if(c.reserve)for(let n=0;n<=Math.floor(p);n++){const h=a.marks[n].cash;if(h>0)d.poly([[X(n)-.2,Y(0)],[X(n)+.2,Y(0)],[X(n)+.2,Y(h)],[X(n)-.2,Y(h)]],C.green,.01)}
  const now=sides.map(([run,colour,width],k)=>{
   let x=X(0),v=run.values[0];
   for(let n=0;n<4&&p>n;n++){
    const q=Math.min(1,p-n),before=run.marks[n+1].before,after=run.values[n+1];
    const slope=Math.min(1,q/.65),bite=Math.max(0,(q-.65)/.35),end=X(n)+(X(1)-X(0))*slope;
    const from=run.values[n],reached=from+(before-from)*slope;
    d.line([[X(n),Y(from)],[end,Y(reached)]],width,colour,.02+k*.01);
    x=end;v=reached;
    if(bite>0){
     v=before+(after-before)*bite;
     if(before-after>.01){
      // the two drops stand side by side, so that neither hides the other
      const at=X(n+1)+(k?-.09:.09);
      d.line([[at,Y(before)],[at,Y(v)]],.16,C.red,.04);
      d.dot(X(n+1),Y(v),width*.9,colour,.05);
     }
    }
   }
   d.dot(x,Y(v),.17,colour,.07);
   return {x,v,colour};
  });
  let [second_,first]=now,ya=Y(first.v),yb=Y(second_.v);
  if(Math.abs(ya-yb)<.85){const mid=(ya+yb)/2,up=ya>=yb?1:-1;ya=mid+up*.45;yb=mid-up*.45}
  [[first,ya],[second_,yb]].forEach(([s,y],k)=>{
   ends[k].set('<span style="color:'+s.colour+'">\u25cf</span> '+money(s.v),'num');
   ends[k].to(Math.min(4.55,s.x+1.3),y);
  });
 };
 draw(0);
 const events=captions.map((text,i)=>anim=>{
  if(anim)g.tween(900,q=>draw(i+q));else draw(i+1);
  return text;
 });
 events.push(()=>verdict);
 return steps({a,b},ok,two?'The same returns, in opposite order. Guess if both paths end alike.':'The loss comes first. Watch what your choices leave.',events,1200);
}
