// A copier reads a row at version v. Before it arrives, the source changes to v+1 and that change overtakes it.
// change: 'update' | 'delete'. rule: which writes the new store accepts.
// 'any': every write | 'newer': only if newer than the stored row | 'marker': the same, and a delete leaves its version behind.
import {C} from '../../../../cards/stage.js';
import {steps,choices,shown,place} from '../../../../cards/steps.js';
import {database,page,cross} from '../../../../cards/parts.js';
export function copy({rule,change}){
 const remembered=change==='update'||rule==='marker';   // is there anything to compare the late copy with?
 const accepted=rule==='any'||!remembered;
 return {remembered,accepted,correct:!accepted,revived:accepted&&change==='delete'};
}
const pick=(r,a)=>a[Math.floor(r()*a.length)];
export const tasks={
 fix:{
  make:r=>({task:'fix',v:pick(r,[3,4,7]),row:pick(r,['address','order']),change:'delete',rule:pick(r,['any','newer']),show:['rule']}),
  q:s=>'A copier read version '+s.v+' of an '+s.row+'. The '+s.row+' is then deleted, and the delete arrives first. Keep it deleted in the new store.',
  solved:(s,c)=>copy(c).correct,
  answer:()=>({rule:'marker'}),
  why:()=>'A delete mark keeps the newer version number, so the late copy is older than something and is refused.',
  real:'Keep delete marks at least until the history copy, and any retries of it, are over.'},
 break:{
  make:r=>({task:'break',v:pick(r,[3,4,7]),row:pick(r,['address','order']),change:'update',rule:'marker',show:['change','rule']}),
  q:s=>'Make a deleted '+s.row+' come back, although the new store does compare versions.',
  solved:(s,c)=>c.rule!=='any'&&copy(c).revived,
  answer:()=>({change:'delete',rule:'newer'}),
  why:()=>'The delete found no row and left no version behind. The late copy looked like a new row.',
  real:'A version check protects only what still has a version. A removed row has none.'},
};
export const figures={race:{v:4,row:'order',change:'delete',rule:'newer',show:['rule']}};
export const button='Let the copy arrive';
export const settings=s=>shown([
 choices('change','At the source',{update:'Row is updated',delete:'Row is deleted'}),
 choices('rule','New store accepts',{any:'Every write',newer:'Newer versions',marker:'Newer + delete marks'})
],s);
export function timeline(g,c){
 const r=copy(c),X=[-2.2,2.2],Z=-1.6,old='v'+c.v,next='v'+(c.v+1);
 X.forEach(x=>database(g,x,-5,C.sky,{r:1.1,step:.34}));
 g.label('Source',X[0],0,-7.7);g.label('New store',X[1],0,-7.7);
 const row=(x,z,col)=>page(g,x,.8,z,col,{w:1.3,h:1.5,ink:C.dark});
 const source=row(X[0],Z,C.white);
 let stored;
 const sourceTag=g.label(old,X[0]-1.5,0,Z);
 const storedTag=g.label('empty',X[1],0,Z+1.6);
 const courier=g.person(X[0],3.6,C.purple),carried=row(X[0]+1.1,3.6,C.white);
 g.label('Slow copy: '+old,0,0,5.8);
 const ok=c.task?tasks[c.task].solved(c,c):r.correct;
 return steps(r,ok,'A copier has read '+old+' of one '+c.row+' and is still on the way. Watch the source.',[
  a=>{
   if(c.change==='delete'){g.remove(source);cross(g,X[0],.15,Z,.9);sourceTag.set('deleted');return 'At the source, the '+c.row+' is now deleted.'}
   source.m.color.set(C.gold);sourceTag.set(next);
   return 'At the source, the '+c.row+' changes to '+next+'.';
  },
  a=>{
   if(c.change==='update'){
    stored=row(X[0],Z,C.gold);place(g,stored,X[1],.8,Z,a);storedTag.set(next);
    return 'The live change is fast: '+next+' reaches the new store first.';
   }
   if(c.rule==='marker'){
    stored=g.slab(X[1],Z,1.5,1.2,C.steel,.4);cross(g,X[1],.55,Z,.8);storedTag.set('delete mark '+next);
    return 'The delete arrives first and leaves a mark with its version, '+next+'.';
   }
   return 'The delete arrives first, finds no row, and leaves nothing behind.';
  },
  a=>{
   place(g,courier,X[1]-1.1,0,3.6,a);
   if(r.accepted){
    if(stored)g.remove(stored);
    place(g,carried,X[1],.8,Z,a);storedTag.set(old);
    return 'The late copy of '+old+' arrives, and the new store writes it.';
   }
   place(g,carried,X[1],.8,3.6,a);carried.m.color.set(C.mute);
   return 'The late copy is '+old+', older than '+next+'. The store refuses it.';
  },
  ()=>{
   if(r.accepted){
    carried.m.color.set(C.red);
    return r.revived?'The deleted '+c.row+' is back. The new store holds a row the source no longer has.':'Old data replaced new data. The new store is behind, and no error was raised.';
   }
   if(c.change==='update')stored.m.color.set(C.green);
   return c.change==='delete'?'The '+c.row+' stays deleted in both places.':'Both places hold '+next+'. The late copy did no harm.';
  },
 ],1100);
}
export const miss={
 fix:(s,c)=>c.rule==='any'?'Every write is accepted, so the late copy was written although the '+s.row+' had already been deleted.'
  :'The store compares versions only with a stored row. The delete left no row, so the late copy got in.',
 break:(s,c)=>c.change==='update'?'The row was updated, not deleted. Nothing that was removed could come back in this race.'
  :c.rule==='any'?'The '+s.row+' came back, but this store does not compare versions at all. Keep the check and still break it.'
  :'The delete mark kept the newer version, so the late copy was refused and the row stayed deleted.',
};
