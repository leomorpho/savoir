// A method is drawn as a block. A socket in its top means it takes one argument. The call drops the argument onto it.
// obj: the method the object really has. check: 'names' is isinstance with a protocol, 'shape' also compares the parameters.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
export function run({obj,check}){
 const named=obj!=='other',takes=obj!=='none';
 const passes=named&&(check==='names'||takes);
 return {named,takes,passes,runs:passes&&takes,crash:passes&&!takes};
}
export const tasks={
 fix:{
  make(r){const by=r()<.5?'check':'obj';
   return {task:'fix',by,obj:'none',check:'names',show:[by]}},
  q:s=>s.by==='check'?'The object\'s send() takes no argument, yet isinstance says it matches. Choose a check that refuses it before the call.'
   :'Only isinstance guards this call. Choose an object that passes it and also survives send("hi").',
  solved:(s,c)=>s.show[0]==='check'?!run(c).crash:run(c).runs,
  answer:s=>s.by==='check'?{check:'shape'}:{obj:'text'},
  why:s=>s.by==='check'?'Comparing the parameters shows that the argument has nowhere to go. isinstance reads only the member names.'
   :'isinstance looks only at the name, so the method itself must be able to take the argument.',
  real:'A runtime protocol check is a presence check. Validate what matters at the boundary.'},
 break:{
  make:r=>({task:'break',word:r()<.5?'alert':'order',obj:'text',check:'shape',show:['obj','check']}),
  q:s=>'Get an object past the check and then make the send of the '+s.word+' fail with a TypeError.',
  solved:(s,c)=>run(c).crash,
  answer:()=>({obj:'none',check:'names'}),
  why:()=>'The name matches, so isinstance passes. The call then gives an argument to a method that takes none.',
  real:'Code that trusts isinstance with a protocol can still fail at the call.'},
};
export const figures={demo:{obj:'none',check:'names',show:['obj']}};
export const button='Check, then call';
export const settings=s=>shown([
 choices('obj','Object has',{text:'send(text)',none:'send()',other:'post(text)'}),
 choices('check','Check',{names:'isinstance',shape:'Signature too'}),
],s);
export function timeline(g,c){
 const r=run(c),method=c.obj==='other'?'post':'send',word=c.word||'hi';
 g.label('call: obj.send("'+word+'")',0,0,-5.9,'pill');
 const arg=g.ball(0,.55,-3.6,C.gold,.55);
 // the method: a block with a U socket when it takes an argument, a flat top when it does not
 const M=2.6,parts=[];
 const block=(x,z,w,d)=>{const o=g.slab(x,z,w,d,C.cyan,.55);parts.push(o);return o};
 if(r.takes){block(-1.55,M,1.7,2.4);block(1.55,M,1.7,2.4);block(0,M+.75,1.4,.9)}
 else block(0,M,4.8,2.4);
 const name=g.label('def '+method+'(self'+(r.takes?', text':'')+')',0,.6,M+2.1,'pill blue');
 const gate=g.slab(0,-.4,5.4,.5,C.steel,.4);
 const rule=g.label(c.check==='names'?'isinstance(obj, P)':'signature check',0,.4,-1.55,'pill');
 const found=g.label('',0,0,6.3,'pill none');
 const open=a=>{place(g,gate,4.9,0,-.4,a)};
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.crash,
  'The protocol P asks for send. A socket in the block means the method takes one argument.',[
  a=>{if(a)g.hop(gate);
   if(c.check==='names'){name.set(name.el.textContent,'pill '+(r.named?'green':'bad'));
    return r.named?'isinstance finds a member called send. It does not look inside.':'isinstance finds no member called send.'}
   parts.forEach(p=>p.m.color.set(r.takes&&r.named?C.green:C.red));
   return !r.named?'The signature check finds no send at all.':r.takes?'The signature check sees a place for one argument.':'The signature check sees no place for the argument.'},
  a=>{if(r.passes){open(a);return 'The check passes, so the gate opens.'}
   gate.m.color.set(C.red);if(a)g.shake(gate);return 'The check refuses the object. The gate stays shut.'},
  a=>{
   if(!r.passes){found.set('refused before the call','pill gold');return 'No call is made. The problem is caught at the boundary.'}
   if(r.runs){place(g,arg,0,.35,M-.45,a);parts.forEach(p=>p.m.color.set(C.green));found.set('send runs','pill green');return 'The argument fits the socket and the method runs.'}
   place(g,arg,0,1.15,M,a);if(a)g.hop(arg);
   parts.forEach(p=>p.m.color.set(C.red));found.set('TypeError','pill bad');return 'The argument has nowhere to go: the call raises TypeError.'},
 ],1300);
}
export const miss={
 fix:(s,c)=>{const r=run(c);
  if(s.show[0]==='check')return 'isinstance only saw the name send, let the object through, and the call raised TypeError.';
  return r.crash?'The name matched but the method takes no argument, so the call raised TypeError.':'This object has no member called send, so isinstance refused it.'},
 break:(s,c)=>{const r=run(c);return r.runs?'This method takes the argument, so the call simply ran.':!r.named?'No member is called send, so either check refuses the object before any call.':'The signature check saw that no argument fits and stopped the object at the gate.'},
};
