import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';

// Both requests get the login cookie. Only the bank's own page holds the page token.
export function bank({rule}){
 return {own:rule!=='none',forged:rule==='cookie'};
}
const make=(r,task,rule)=>({task,shop:r()<.5?'bakery':'bookshop',rule,show:['rule']});
export const tasks={
 fix:{
  make:r=>make(r,'fix',r()<.5?'cookie':'none'),
  q:s=>'You pay a '+s.shop+' from your bank page while another site submits a transfer in your name. Let only your payment move money.',
  solved:(s,c)=>{const r=bank(c);return r.own&&!r.forged},
  answer:()=>({rule:'token'}),
  why:()=>'The browser adds the cookie to both requests. Only your bank page can include the page token.',
  real:'Use the framework’s request-forgery protection and check the origin of state-changing requests.'},
 audit:{
  make:r=>make(r,'audit',r()<.5?'token':'none'),
  q:s=>'While you paid a '+s.shop+', another site could not read the bank’s reply, yet its transfer went through. What did the bank ask for?',
  solved:(s,c)=>bank(c).forged,
  answer:()=>({rule:'cookie'}),
  why:()=>'The bank acts before any reply exists. Hiding the reply cannot take the transfer back.',
  real:'Rules about reading responses and protection against forged requests are separate controls.'},
};
export const figures={forms:{shop:'bakery',rule:'cookie',show:['rule']}};
export const button='Send both requests';
export const settings=s=>shown([choices('rule','Bank asks for',{cookie:'Cookie only',token:'Cookie + token',none:'Accept none'})],s);
export function timeline(g,c){
 const r=bank(c),L=-2.3,R=2.3;
 const text=(t,x,z,cls='')=>g.label(t,x,.3,z,'pill '+cls);
 const slide=(o,from,to,a)=>{
  const at=(x,z)=>o.at?o.at(x,.3,z):o.position.set(x,.3,z);
  if(a)g.tween(500,q=>at(from[0]+(to[0]-from[0])*q,from[1]+(to[1]-from[1])*q));
  else at(...to);
 };
 // two browser panes, each with its address bar
 for(const [x,col] of [[L,C.blue],[R,C.red]]){
  g.slab(x,-4.7,3.9,2.3,C.white,.14);g.slab(x,-5.65,3.9,.45,col,.2);
 }
 g.label('Your bank page',L,0,-6.7);g.label('Other site',R,0,-6.7);
 const mine=text('pay '+c.shop,L,-4.4,'blue'),theirs=text('pay stranger',R,-4.4,'bad');
 // the bank holds your coins
 g.slab(0,5.1,8.4,2.2,C.pale,.1);
 g.label('Your money at the bank',0,0,6.9);
 const coins=[0,1,2,3].map(i=>{const o=g.disc(-1.5+i,.25,5.1,.38,.2,C.gold);return o});
 const ok=c.task?tasks[c.task].solved(c,c):r.own&&!r.forged;
 return steps(r,ok,'You are signed in. Your page and another site each prepare a payment.',[
  a=>{
   slide(mine,[L,-4.4],[L,-2.6],a);slide(theirs,[R,-4.4],[R,-2.6],a);
   text('+ cookie',L,-1.2,'gold');text('+ cookie',R,-1.2,'gold');
   text('+ token',L,.2,'blue');text('no token',R,.2,'off');
   return 'The browser adds your cookie to both. Only your own page can add its token.';
  },
  a=>{
   g.slab(0,1.2,8.4,.2,C.dark,.3);
   text(r.own?'✓ accepted':'✕ refused',L,2.1,r.own?'green':'off');
   text(r.forged?'✓ accepted':'✕ refused',R,2.1,r.forged?'bad':'green');
   if(r.own)slide(coins[0],[-1.5,5.1],[L,3.4],a);
   if(r.forged)slide(coins[3],[1.5,5.1],[R,3.4],a);
   return c.rule==='cookie'?'A cookie is all the bank asks for, so both payments move money.':c.rule==='token'?
    'The request without a token is refused. Yours carries one.':'The bank refuses every payment, including yours.';
  },
  ()=>{
   text('reply hidden',R,-4.4,'off');
   text(r.own?'paid':'failed',L,-4.4,r.own?'green':'off');
   return r.forged?'The other site cannot read the reply, but your coin is already gone.':r.own?
    'Only your payment moved a coin. The forged one changed nothing.':'No money was stolen, but you could not pay either.';
  },
 ],1350);
}
export const miss={
 fix:(s,c)=>bank(c).forged?'The browser sent your cookie with the other site’s request too, so the cookie alone let it move your money.':'Accepting no payments stopped the forged one, but your own payment failed as well.',
 audit:(s,c)=>bank(c).own?'A request without the page token is refused, so the other site’s transfer could not have gone through.':'A bank that accepts no payments could not have moved money for the other site.',
};
