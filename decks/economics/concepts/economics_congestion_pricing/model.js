// A rush-hour road that fills with the trips delay had held back. Pure rules, then the cars.
import {C} from '../../../../cards/stage.js';
import {steps,shown,place} from '../../../../cards/steps.js';
import {badge} from '../../../../cards/parts.js';
import {pick} from '../../kit.js';
// A lane carries 4 cars. wanted: trips people would make on a free, empty road. charge: rush-hour fee.
export function sim({lanes=2,charge=0,wanted=20}){
 const trips=Math.round(wanted*[1,.7,.4][charge]),room=lanes*4;
 // delay holds back whatever does not fit, up to one car per lane waiting
 const on=Math.min(trips,room+lanes);
 return {room,trips,on,queue:Math.max(0,on-room),held:trips-on};
}
// fee: whether the charge is on. spend: what its money does. route: whether a bus can serve the workers.
export function fair({fee=false,spend='general'}, route){
 const flows=fee,helped=spend===(route?'bus':'discount');
 return {flows,helped};
}
export const tasks={
 clear:{
  make:r=>({task:'clear',wanted:pick(r,[18,20]),lanes:2,charge:0,show:['lanes','charge']}),
  q:s=>'A two-lane road jams at rush hour: '+s.wanted+' trips would be made if it were empty. Clear the queue for the long run without building more lanes.',
  solved:(s,c)=>c.lanes===2&&!sim(c).queue,
  answer:()=>({lanes:2,charge:2}),
  why:()=>'A charge stays on each trip after the road clears. Extra lanes lower the delay and draw the held-back trips out.',
  real:'A charge can hit some drivers harder and needs workable alternatives.'},
 fair:{
  make:r=>{const route=pick(r,[true,false]);return {task:'fair',route,fee:false,spend:'general',show:['fee','spend']}},
  q:s=>(s.route?'Workers with no bus today could be served by a new route.':'Workers live too scattered for any bus route to serve.')+' Clear the road without leaving them to pay with no way out.',
  solved:(s,c)=>{const r=fair(c,c.route);return r.flows&&r.helped},
  answer:s=>({fee:true,spend:s.route?'bus':'discount'}),
  why:s=>'The charge thins traffic. '+(s.route?'A new bus gives these workers another way to travel.':'Where no bus can reach, a discount protects those without a choice.'),
  real:'Public support can grow after people see the faster streets, but not everywhere.'},
};
export const figures={
 lanes:{lanes:2,charge:0,wanted:20,show:['lanes']},
 toll:{lanes:2,charge:0,wanted:20,show:['charge']},
};
export const button='Open at rush hour';
export const settings=s=>shown([
 ['lanes','Lanes',[[2,'2'],[3,'3'],[4,'4']]],
 ['charge','Rush charge',[[0,'None'],[1,'Small'],[2,'High']]],
 ['fee','Road charge',[[false,'None'],[true,'At rush hour']]],
 ['spend','Money goes to',[['general','General fund'],['bus','A new bus'],['discount','Low-pay discount']]],
],s);
const car=(g,x,z,col)=>{const o=g.group(x,0,z);g.box(o,.75,.28,.48,.1,g.mat(col),0,.34,0);g.box(o,.4,.24,.42,.08,g.mat(C.white),-.05,.58,0);for(const d of [-.24,.24])g.box(o,.18,.18,.54,.07,g.mat(C.dark),d,.18,0);return o};
const lane=i=>-2.6+i*.85;
function road(g,lanes){
 for(let i=0;i<lanes;i++)g.slab(0,lane(i),9.6,.78,C.steel,.08);
}
function workers(g,c){
 const r=fair(c,c.route);
 road(g,2);
 const cars=Array.from({length:10},(_,i)=>car(g,-3.9+Math.floor(i/2)*1.75,lane(i%2),i<2?C.gold:C.sky));
 g.slab(0,1.6,9.6,1.6,C.mist,.08);
 const who=[0,1,2].map(i=>g.person(-3.6+i*.9,1.6,C.gold));
 g.label('Workers with no bus',-2.7,0,3.2);g.label(c.route?'A route is possible':'No route can reach them',2.4,0,3.2);
 const note=g.label('Road jammed',0,0,-4,'num bad');
 const events=[
  a=>{if(c.fee){cars.slice(7).forEach(o=>o.visible=false);note.set('Road flowing','num')}return c.fee?'The rush-hour charge is on. Some drivers change time, route or mode.':'No charge. The road stays full.'},
  a=>{if(!c.fee)return 'No charge, so no money is collected.';
   if(c.spend==='bus'){if(c.route){const bus=g.group(-6,0,1.6);g.box(bus,2,.7,.8,.15,g.mat(C.green),0,.55,0);place(g,bus,1,0,1.6,a);who.forEach(p=>p.visible=false);cars.slice(0,2).forEach(o=>o.visible=false);return 'The new bus picks them up.'}return 'Money goes to a bus, but no route can reach these workers.'}
   if(c.spend==='discount'){badge(g,'tag',-1,1.6,1.6,'green');who.forEach(p=>p.m.color.set(C.green));return 'Those on low pay get a discount on the charge.'}
   return 'The money goes to the general fund. These workers pay in full.'},
 ];
 events.push(()=>!c.fee?'Without a charge the jam stays, and nobody is protected or helped.':r.helped?'Traffic thins and these workers have a fair way through.':'Traffic thins, but these workers carry the charge with no way out.');
 return steps(r,tasks.fair.solved(c,c),'Gold marks the workers who must drive today.',events,1000);
}
export function timeline(g,c){
 if('fee' in c)return workers(g,c);
 const {lanes,charge,wanted}=c,r=sim(c),task=tasks[c.task];
 road(g,lanes);
 // the first two lanes’ worth of cars are on the road before anything changes
 const spot=i=>[3.9-Math.floor(i/lanes)*1.75,lane(i%lanes)];
 const now=sim({lanes:2,charge:0,wanted}).on;
 let cars=Array.from({length:now},(_,i)=>car(g,3.9-Math.floor(i/2)*1.75,lane(i%2),i<8?C.sky:C.red));
 g.label('<span style="color:'+C.red+'">■</span> queueing',0,0,-4.1);
 const held=Array.from({length:wanted-now},(_,i)=>g.person(-4.4+(i%10)*.95,2.3+Math.floor(i/10)*1.1,C.grey));
 g.label('Trips put off',-3,0,4.6);
 const tag=g.label(sim({wanted}).queue+' cars queue',2.8,0,4.6,'num bad');
 const draw=(n,animate)=>{cars.forEach(o=>g.remove(o));cars=Array.from({length:n},(_,i)=>{const [x,z]=spot(i);return car(g,x,z,i<r.room?C.sky:C.red)});if(animate)cars.forEach(o=>g.hop(o))};
 const people=n=>held.forEach((p,i)=>p.visible=i<n);
 const events=[
  a=>{const first=Math.min(sim({wanted}).on,r.room);draw(first,a);tag.set(Math.max(0,first-r.room)+' cars queue','num');return lanes>2?'New lanes open and the road runs freely for a while.':charge?'The rush-hour charge starts.':'The road opens as it is.'},
  a=>{draw(r.on,a);people(wanted-r.on);return charge?(r.trips+' trips still seem worth the fee.'):lanes>2?'Faster travel draws out trips that delay had held back.':'Every trip that can bear the delay gets on.'},
  ()=>{tag.set(r.queue+' cars queue','num'+(r.queue?' bad':''));return r.queue?'The queue is back: '+r.queue+' cars wait.':'No queue. Each trip still carries its cost.'},
 ];
 events.push(()=>r.queue?(charge?'This charge is too small: the road still fills past its room.':lanes>2?'More lanes carried more cars, and the jam returned.':'Free road space fills until delay holds people back.'):lanes>2?'The road flows, with new lanes and fewer trips.':'A charge cleared the road without a new lane.');
 return steps(r,task?task.solved(c,c):!r.queue,'Red cars are waiting. Grey figures are trips people put off because of delay.',events,1000);
}
export const miss={
 clear:(s,c)=>tasks.clear.solved(s,c)?'':c.lanes>2?'Building lanes was ruled out, and new room draws out trips that delay had held back.':c.charge?'A small charge leaves more trips than the road can carry, so a queue remains.':'With no charge, the road fills with every trip that can bear the delay.',
 fair:(s,c)=>tasks.fair.solved(s,c)?'':!c.fee?'With no charge the road stays jammed, whatever is done with money.':c.spend==='general'?'The road clears, but these workers pay the full charge and have no other way to travel.':c.route?'A discount softens the charge, but a route was possible and would give them another way to travel.':'A bus cannot reach these scattered homes, so the money spent on it leaves them paying in full.',
};
