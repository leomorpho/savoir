// An account is disabled at minute 0, just after it got an access token. The user keeps calling the API.
// life: minutes the access token lasts. check: 'token' (the API only reads the token) or 'ask' (it asks the account
// server on every call). refresh: after expiry, whether the user can still get a new access token.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {page,brick,cross,clock} from '../../../../cards/parts.js';
export const VISITS=[5,30,70];
export function visits({life,check,refresh}){
 const got=VISITS.map(t=>check==='token'&&(t<life||refresh==='works'));
 return {got,count:got.filter(Boolean).length,at30:got[1],at5:got[0]};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make(r){const want=pick(r,['now','local']);return {task:'fix',want,life:60,check:want==='now'?'token':'ask',refresh:'cancelled',show:['life','check']}},
  q:s=>'A user is disabled at minute 0. '+(s.want==='now'?'They must get no data from then on, and the API may ask the account server.':'The API must not ask the account server on calls. By minute 30 the user must get nothing.'),
  solved:(s,c)=>s.want==='now'?!visits(c).got.some(Boolean):c.check==='token'&&!visits(c).at30,
  answer:s=>s.want==='now'?{check:'ask'}:{life:15,check:'token'},
  why:s=>s.want==='now'?'A token the API only reads stays good until it expires. To stop it at once, the API has to look up the account or a list of cancelled tokens.'
   :'Without a lookup, only expiry ends an issued token. A short lifetime keeps that wait short.',
  real:'Short access tokens are the usual compromise: no lookup on each call, and a small window after an account is disabled.'},
 stay:{
  make(r){const want=pick(r,['cancelled','short']);
   return want==='cancelled'?{task:'stay',want,life:15,check:'token',refresh:'cancelled',show:['life','check']}
    :{task:'stay',want,life:15,check:'token',refresh:'cancelled',show:['refresh']}},
  q:s=>'A user is disabled at minute 0. '+(s.want==='cancelled'?'Their refresh token, which fetches new access tokens, is cancelled. Make them still get data at minute 30.'
   :'The API only reads the token, which lasts 15 minutes. Make the user still get data at minute 30.'),
  solved:(s,c)=>visits(c).at30,
  answer:s=>s.want==='cancelled'?{life:60,check:'token'}:{refresh:'works'},
  why:s=>s.want==='cancelled'?'Cancelling the refresh token stops new tokens only. A 60-minute token already issued keeps working if the API only reads it.'
   :'A short token expires, but a refresh token that still works fetches the next one. Disabling must cancel it too.',
  real:'Disabling an account has two parts: stop it getting new tokens, and decide how long the issued ones may still work.'},
};
export const figures={disabled:{life:60,check:'token',refresh:'cancelled',show:['check']}};
export const button='Disable the account';
export const settings=s=>shown([
 ['life','Token lasts',[[15,'15 min'],[60,'60 min']]],
 ['check','API',[['token','Reads token'],['ask','Asks server']]],
 ['refresh','Refresh token',[['cancelled','Cancelled'],['works','Works']]]
],s);

export function timeline(g,c){
 const r=visits(c);
 // the account server: a board with the user's picture crossed out
 const board=brick(g,-2.6,1.15,-4.6,2.4,2.3,.25,C.white);
 g.person(-2.6,-4.3,C.blue).scale.set(.75,.75,.75);
 const x=cross(g,-2.6,1.5,-3.8,1.7);x.rotation.x=Math.PI/2;
 g.label('Account server',-2.6,0,-2.9);
 // the data, and the API that guards it
 g.slab(2.4,-4.6,3.2,1.8,C.pale,.3);
 const files=[0,1,2].map(i=>page(g,1.45+i*.95,.95,-4.6,C.sky,{w:.8,h:1.1,ink:C.dark}));
 const guard=g.person(1,-.7,C.night);
 brick(g,1,.4,.35,2.6,.8,.5,C.wood);
 g.label('API',3.4,.4,0);
 const watch=clock(g,3.4,2.2,{r:.7});
 const time=g.label('Minute 0',3.4,0,3.7);
 const user=g.person(-1.6,5,C.blue);
 g.label('Disabled user',-2.2,0,6.8);
 const token=g.group(-.6,1,5);
 g.box(token,1,.65,.12,.05,g.mat(C.white),0,0,0);const stripe=g.mat(C.green);g.box(token,1,.2,.14,.03,stripe,0,.2,.01);
 let taken=0;
 const visit=(i,a)=>{
  const t=VISITS[i],expired=t>=c.life,fresh=expired&&c.refresh==='works',ok=r.got[i];
  time.set('Minute '+t);if(a)watch.turn(600);
  stripe.color.set(expired&&!fresh?C.grey:C.green);
  place(g,token,.2,1.15,1,a);
  if(c.check==='ask'){
   if(i===0)g.link([-2.2,-3.6],[.6,-1.1],C.sky,.25);
   if(a)g.hop(board);
   guard.m.color.set(C.red);if(a)g.shake(token);
   return 'Minute '+t+': the API asks the account server, hears “disabled” and refuses.';
  }
  if(!ok){guard.m.color.set(C.red);if(a)g.shake(token);return 'Minute '+t+': the token has expired, and no new one can be fetched. Refused.'}
  guard.m.color.set(C.green);
  const f=files[taken];place(g,f,0+taken*.95,.55,5.4,a);f.m.color.set(C.red);taken++;
  return 'Minute '+t+': '+(fresh?'the refresh token fetched a new token. ':'the token looks fine. ')+'Data goes to the disabled user.';
 };
 const end=()=>c.check==='ask'?' The account change takes effect at once.':!r.count?'':r.got[2]?' A refresh token that works keeps them in.':r.got[1]?' The issued token outlived the account.':' Expiry was the only thing that stopped it.';
 const first='Minute 0: the account is disabled, just after it got a '+c.life+'-minute token. Watch the calls.';
 const ok=c.task?tasks[c.task].solved(c,c):!r.count;
 return steps(r,ok,first,[
  a=>visit(0,a),
  a=>visit(1,a),
  a=>visit(2,a)+end(),
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  const r=visits(c);
  if(s.want==='now')return 'The API only read the token, so the disabled user still got data until the token expired at minute '+c.life+'.';
  if(c.check==='ask')return 'The user is out at once, but the API asked the account server on every call, which this API must not do.';
  return r.at30?'A 60-minute token is still good at minute 30, and nothing without a lookup can take it back.':'';
 },
 stay:(s,c)=>{
  if(s.want==='short')return 'The token expired at minute 15, and with the refresh token cancelled no new one could be fetched.';
  return c.check==='ask'?'The API asked the account server, learned that the account was disabled and refused every call.':'The token expired at minute 15, and the cancelled refresh token could not fetch a new one.';
 },
};
