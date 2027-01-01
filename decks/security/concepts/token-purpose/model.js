// A web app sends a token to an API. Every token here is genuine: signed by the trusted issuer and not expired.
// send: which token ('login' is addressed to the web app itself). check: 'sig' only, or the signature and the audience.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page,brick,cross} from '../../../../cards/parts.js';
export const NAME={login:'the web app',orders:'the Orders API',billing:'the Billing API'};
export const call=({api,send,check})=>({match:send===api,accepted:check==='sig'||send===api});
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const API={orders:'Orders',billing:'Billing'},other=api=>api==='orders'?'billing':'orders';
export const tasks={
 fix:{
  make(r){const api=pick(r,['orders','billing']);return {task:'fix',api,send:'login',check:'sig',show:['send','check']}},
  q:s=>'The web app must call the '+API[s.api]+' API for its user. Choose the token and the check, so that:',
  goals:[
   {t:'the API accepts the call',ok:c=>call(c).accepted},
   {t:'the API would refuse a genuine token meant for someone else',ok:c=>c.check==='aud'}],
  solved:(s,c)=>tasks.fix.goals.every(g=>g.ok(c)),
  answer:s=>({send:s.api,check:'aud'}),
  why:s=>'Get a token addressed to the '+API[s.api]+' API, and have the API check the audience, the name of who the token is for.',
  real:'Ask the issuer for a token for the API you are calling. Do not pass on whichever token you happen to hold.'},
 wrong:{
  make(r){const api=pick(r,['orders','billing']),bad=pick(r,['login',other(api)]);
   return {task:'wrong',api,bad,send:api,check:'aud',show:['send','check']}},
  q:s=>'Make the '+API[s.api]+' API accept '+(s.bad==='login'?'the web app’s login token.':'a token that was issued for the '+API[s.bad]+' API.'),
  solved:(s,c)=>c.send===s.bad&&call(c).accepted,
  answer:s=>({send:s.bad,check:'sig'}),
  why:s=>'With <kbd>Signature</kbd> only, any token the issuer signed gets in. The signature says who made it, not who it is for.',
  real:'An API that skips the audience check lets every other service that receives a token reuse it here.'},
};
export const figures={login:{api:'orders',send:'login',check:'sig',show:['check']}};
export const button='Send the token';
export const settings=s=>shown([
 choices('send','Token',{login:'Login',orders:'For Orders',billing:'For Billing'}),
 ['check','API checks',[['sig','Signature'],['aud','+ audience']]]
],s);

const COL={login:C.purple,orders:C.pink,billing:C.cyan};
export function timeline(g,c){
 const r=call(c),api=API[c.api],Z=-1.6;
 // the data behind the door
 g.slab(0,-5,5,1.8,C.pale,.3);
 const data=[-1.6,0,1.6].map(x=>page(g,x,1,-5,C.white,{w:1,h:1.3,ink:C.dark}));
 // the door, painted in the colour of the API's own name
 for(const x of [-1.5,1.5])brick(g,x,1.25,Z,.35,2.5,.35,C.steel);
 const hinge=g.group(-1.33,0,Z),leaf=g.mat(COL[c.api]);
 g.box(hinge,2.66,2.1,.16,.06,leaf,1.33,1.1,0);g.box(hinge,.22,.22,.12,.06,g.mat(C.white),2.3,1.05,.14);
 g.label(api+' API',-3.7,.8,Z-1.2);
 // the app and its token: the stripe says who it is for, the seal that it is signed
 const app=g.person(-1.6,5.2,C.blue);
 g.label('Web app',-3.4,.6,5.2);
 const env=g.group(.5,.55,4.6);
 g.box(env,2,1.25,.16,.06,g.mat(C.white),0,.62,0);
 g.box(env,2,.42,.18,.03,g.mat(COL[c.send]),0,1.03,.01);
 const seal=g.disc(.55,.28,.1,.2,.08,C.green);seal.children[0].rotation.x=Math.PI/2;seal.children[0].position.set(0,.1,0);env.add(seal);
 const tag=g.label('For '+({login:'web app',orders:'Orders',billing:'Billing'})[c.send],2.9,0,5.4);
 const move=(x,z,a)=>{place(g,env,x,.55,z,a);tag.at(x+2.4,0,z+.8)};
 const open=a=>{if(a)g.tween(500,q=>hinge.rotation.y=-1.9*q);else hinge.rotation.y=-1.9};
 const first='The token is signed and genuine. It is addressed to '+NAME[c.send]+'. Watch the door.';
 const ok=c.task?tasks[c.task].solved(c,c):!r.accepted||r.match;
 return steps(r,ok,first,[
  a=>{move(0,Z+1.3,a);return 'The token reaches the '+api+' API.'},
  a=>{
   if(a)g.hop(seal);
   if(c.check==='sig')return 'The API checks the signature: genuine. It never asks who the token is for.';
   return 'The signature is genuine. The API also reads the address: '+(r.match?'it is this API.':'not this API.');
  },
  a=>{
   if(r.accepted){
    open(a);
    data.forEach((p,i)=>place(g,p,-.2+i*1.15,.2,3,a));
    if(r.match)return 'Accepted. The token was made for this API, and the data goes to the caller.';
    data.forEach(p=>p.m.color.set(C.red));
    return 'Accepted, and the data flows out on a token that was made for '+NAME[c.send]+'.';
   }
   move(.5,4.6,a);if(a)g.shake(env);
   const x=cross(g,0,1.3,Z+.4,1.6);if(a)g.hop(x);
   return 'Refused: the token is genuine, but it was made for '+NAME[c.send]+'. The door stays shut.';
  },
 ],1500);
}
export const miss={
 fix:(s,c)=>{
  const r=call(c);
  if(!r.accepted)return 'The token is addressed to '+NAME[c.send]+', so the '+API[s.api]+' API refused it and the call failed.';
  return r.match?'The call works, but this API checks only the signature, so it would also accept tokens made for others.'
   :'The call was accepted only because the API never checks the audience. That token belongs to '+NAME[c.send]+'.';
 },
 wrong:(s,c)=>{
  if(c.send!==s.bad)return c.send===s.api?'That token was made for this API, so accepting it is right. The question asked for another token.':'That is not the token the question named. Send the other one to the door.';
  return 'The API checked the audience, saw that the token was made for '+NAME[c.send]+', and kept the door shut.';
 },
};
