import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
const eta={small:.1,mid:.4,big:1.1};
export function run({curve,step,start}){
 const a=curve==='steep'?3:1,r=1-2*eta[step]*a,xs=[start];
 for(let i=0;i<3;i++)xs.push(xs[i]*r);
 return {r,xs,reaches:Math.abs(r**3)<.1,grows:Math.abs(r)>1};
}
const sizes={small:'Small',mid:'Medium',big:'Large'};
export const tasks={
 fix:{
  make:r=>({task:'fix',show:['step'],curve:r()<.5?'steep':'gentle',start:2.4,step:'big'}),
  q:s=>'The curve is '+s.curve+'. Get the ball near the bottom within three steps.',
  solved:(s,c)=>run(c).reaches,
  answer:s=>({step:s.curve==='steep'?'small':'mid'}),
  why:s=>s.curve==='steep'?'On a steep curve the slope is large, so only a small step size stays in the valley.':'The medium step is long enough to arrive and short enough not to jump past.',
  real:'Tune the step size to how sharply the loss curves.'},
 break:{
  make:r=>({task:'break',show:['step'],curve:'gentle',start:r()<.5?2.4:-2.4,step:'small'}),
  q:s=>'Every jump heads downhill. Make the loss grow anyway.',
  solved:(s,c)=>run(c).grows,
  answer:s=>({step:'big'}),
  why:s=>'The large step passes the bottom and lands higher on the other side.',
  real:'A rising training loss often means the learning rate is too high.'}
};
export const figures={demo:{show:['step'],curve:'gentle',start:2.4,step:'big'}};
export const button='Take three steps';
export const settings=s=>shown([choices('step','Step size',sizes)],s);
export function timeline(g,c){
 const t=run(c),k=c.curve==='steep'?.4:.2,edge=4.2,y=x=>k*x*x;
 const surface=g.mat(C.pale);
 for(let i=0;i<34;i++){const a=-4.25+i*.25,b=a+.25,o=g.box(g.group(),Math.hypot(.25,y(b)-y(a))+.04,.2,2.4,.04,surface,0,0,0);
  o.position.set((a+b)/2,(y(a)+y(b))/2,0);o.rotation.z=Math.atan2(y(b)-y(a),.25)}
 const at=x=>{const v=Math.max(-edge,Math.min(edge,x));return [v,y(v)+.46,0]};
 const ball=g.ball(...at(t.xs[0]),C.purple,.38);
 g.label('Lowest loss',0,0,2.6);
 g.label(c.curve==='steep'?'Steep curve':'Gentle curve',0,c.curve==='steep'?7:5.2,0);
 const jump=i=>a=>{
  const p=at(t.xs[i-1]),q=at(t.xs[i]),off=Math.abs(t.xs[i])>edge;
  g.ball(...p,C.lilac,.17);
  for(let n=1;n<10;n++){const u=n/10;g.ball(p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u+Math.sin(Math.PI*u)*.9,0,C.mute,.07)}
  place(g,ball,q[0],q[1],q[2],a);
  if(off)ball.m.color.set(C.red);
  const higher=Math.abs(t.xs[i])>Math.abs(t.xs[i-1]);
  if(i<3)return off?'The jump flies off the board, far higher than before.':higher?'It jumps past the bottom and lands higher than it started.':'It lands lower on the curve.';
  ball.m.color.set(t.reaches?C.green:C.red);
  return t.reaches?'Three steps reach the bottom.':t.grows?'Each jump set off downhill, yet the loss kept growing.':'Still far up the slope. The steps are too short.';
 };
 return steps(t,c.task?tasks[c.task].solved(c,c):t.reaches,'The ball is the current weight. Height is its loss.',[jump(1),jump(2),jump(3)],1100);
}
export const miss={
 fix:(s,c)=>run(c).grows?'The step is too long here. The ball passes the bottom and lands higher each time.':'The step is too short. After three jumps the ball is still high on the slope.',
 break:(s,c)=>'This step is short enough that every jump lands lower, so the loss falls instead of growing.'
};
