import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {page} from '../../../../cards/parts.js';

const records={north:{code:'N7',name:'Jo'},south:{code:'S4',name:'Lin'}};
export function link({visit,list}){
 const row=records[visit],entry=records[list];
 return {row,entry,linked:row.code===entry.code};
}
const other=id=>id==='north'?'south':'north';
function round(r,task){
 const visit=r()<.5?'north':'south';
 return {task,visit,list:task==='fix'?visit:other(visit),show:['list']};
}
export const tasks={
 fix:{
  make:r=>round(r,'fix'),
  q:s=>'The visit has code '+records[s.visit].code+'. Send one list without naming this visitor. North lists N7 and South lists S4.',
  solved:(s,c)=>!link(c).linked,
  answer:s=>({list:other(s.visit)}),
  why:s=>'The other list has no entry for '+records[s.visit].code+'. That rules out this direct match only.',
  real:'Other details can still identify a person. Check what the recipient can combine.'},
 break:{
  make:r=>round(r,'break'),
  q:s=>'A coded visit says '+records[s.visit].code+'. North lists N7 and South lists S4. Make the name recoverable.',
  solved:(s,c)=>link(c).linked,
  answer:s=>({list:s.visit}),
  why:s=>'The same code, '+records[s.visit].code+', connects the visit to '+records[s.visit].name+'.',
  real:'A substitute code can link two files for anyone allowed to see both.'}
};
export const figures={example:{visit:'north',list:'north',show:['list']}};
export const button='Compare the codes';
export const settings=s=>shown([choices('list','Send name list',{north:'North',south:'South'})],s);
export function timeline(g,c){
 const r=link(c),sheet=(x,z,col)=>page(g,x,1,z,col,{w:2,h:2.2,ink:C.dark});
 sheet(-2.8,-2.6,C.lilac);
 g.label('Visit '+r.row.code,-2.8,0,-1);
 const label=g.label('',2.8,0,-1),result=g.label('Analyst',0,0,6);
 const analyst=g.person(0,4.6,C.cyan);
 let names;
 return steps(r,c.task?tasks[c.task].solved(c,c):!r.linked,'The visit carries a code instead of a name. Can the analyst name the visitor?',[
  a=>{names=sheet(2.8,-5,C.white);place(g,names,2.8,1,-2.6,a);label.set(r.entry.code+' = '+r.entry.name);return 'The analyst gets a second file with a name and a code.'},
  a=>{if(r.linked)g.link([-1.75,-2.6],[1.75,-2.6],C.red,.25);
   else place(g,names,2.8,1,-3.7,a);
   return r.linked?'Both files use '+r.row.code+'. The analyst can join the rows.':'The lists use different codes. This lookup has no match.'},
  a=>{if(r.linked){const copy=sheet(0,-2.6,C.blush);place(g,copy,-1.7,1,4.5,a);result.set(r.row.name+' visited');analyst.m.color.set(C.red)}
   else result.set('No match');
   return r.linked?'The analyst can name '+r.row.name+' as the visitor, even though the visit file hid the name.':'No name matches this code here. Other information could still identify the visitor.'}
 ],1300);
}
export const miss={
 fix:(s,c)=>'The list links '+link(c).row.code+' to '+link(c).row.name+', so the analyst can identify this visitor.',
 break:(s,c)=>'The list has '+link(c).entry.code+' but the visit has '+link(c).row.code+'. There is no matching name in that list.'
};
