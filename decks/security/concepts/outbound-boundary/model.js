import {C} from '../../../../cards/stage.js';
import {steps,shown,choices} from '../../../../cards/steps.js';

// Two public links have moved: one to a public address, one to a private address.
export function fetchBoth({rule}){
 return {news:rule!=='stop',secret:rule==='follow'};
}
const make=(r,task,rule)=>({task,site:r()<.5?'shop':'blog',rule,show:['rule']});
export const tasks={
 fix:{
  make:r=>make(r,'fix',r()<.5?'follow':'stop'),
  q:s=>'A preview server gets two links. The '+s.site+' moved to a new public address. The other link points on to a private page. Preview the '+s.site+' and keep the private page in.',
  solved:(s,c)=>{const r=fetchBoth(c);return r.news&&!r.secret},
  answer:()=>({rule:'check'}),
  why:()=>'Each new address is a new destination. Checking it lets the public move through and stops the private one.',
  real:'Apply the destination rule to every redirect and to the address actually connected to.'},
 audit:{
  make:r=>make(r,'audit',r()<.5?'check':'stop'),
  q:s=>'Two '+s.site+' links passed the first address check, yet a private page showed up in a preview. How were new addresses handled?',
  solved:(s,c)=>fetchBoth(c).secret,
  answer:()=>({rule:'follow'}),
  why:()=>'The first check says nothing about where the site sends the server next.',
  real:'A network rule that blocks private addresses gives a second barrier if the code misses one.'},
};
export const figures={fetch:{site:'shop',rule:'follow',show:['rule']}};
export const button='Fetch both links';
export const settings=s=>shown([choices('rule','On a new address',{follow:'Just follow',check:'Check it too',stop:'Never follow'})],s);
export function timeline(g,c){
 const r=fetchBoth(c),name=c.site;
 // the private network is a walled area, and the fetch server stands inside it
 g.slab(0,3.1,8.4,5.6,C.lilac,.06);
 g.slab(0,.3,8.4,.14,C.dark,.3);
 g.label('Private network',0,0,6.6);
 const node=(x,z,text,cls='')=>{g.slab(x,z,2.6,1.1,C.white,.2);return g.label(text,x,.3,z,'pill '+cls)};
 const server=[-2.4,3.6],admin=[2.4,3.6],link=[-2.4,-2],moved=[-2.4,-5],other=[2.4,-2];
 node(...server,'Fetcher','blue');node(...admin,'Admin page','gold');
 node(...link,name+'.example');node(...moved,name+' new');node(...other,'ads.example');
 // a route is drawn from one address to the next; part < 1 stops it on the way
 const route=(a,b,col,animate,part=1,w=.2)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),o=g.group(a[0],.2,a[1]);
  o.rotation.y=-Math.atan2(dz,dx);
  g.box(o,l*part,.1,w,.03,g.mat(col),l*part/2,0,0);
  if(animate){o.scale.x=.01;g.tween(500,q=>o.scale.x=Math.max(q,.01))}
  return o;
 };
 const ok=c.task?tasks[c.task].solved(c,c):r.news&&!r.secret;
 return steps(r,ok,'The fetcher stands inside the private network. It gets two public links.',[
  a=>{
   route(server,link,C.blue,a);route(server,other,C.blue,a);
   return 'Both first addresses are public, so both connections are allowed.';
  },
  a=>{
   route(link,moved,C.steel,a,1,.08);route(other,admin,C.steel,a,1,.08);
   g.label('moved ↑',-.7,.3,-3.5,'pill off');g.label('moved ↓',3.5,.3,1.4,'pill off');
   return 'Each site answers “go here instead”. One new address is inside the wall.';
  },
  a=>{
   if(r.news)route(link,moved,C.green,a);
   else g.label('✕',-2.4,.4,-3.5,'pill bad');
   if(r.secret){route(other,admin,C.red,a);route(admin,server,C.red,a)}
   else g.label('✕',2.4,.4,-.8,'pill bad');
   return r.secret?'The fetcher follows the public site straight back inside and takes the admin page.':r.news?
    'Each new address is checked. The public one passes and the inside one is refused.':'No new address is followed. The harmless move is lost too.';
  },
 ],1350);
}
export const miss={
 fix:(s,c)=>fetchBoth(c).secret?'The server followed both moves without looking, so the private page reached the user.':'Refusing every new address kept the private page in, but also lost the public page that moved.',
 audit:(s,c)=>fetchBoth(c).news?'With each new address checked, the private one is refused, so it could not appear in a preview.':'A server that never follows a move could not have reached the private page.',
};
