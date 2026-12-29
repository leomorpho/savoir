import {pay,figures,ids,saves,faults} from './model.js';
export const settings=s=>(s.lock==='id'?[s.id]:ids).flatMap(id=>(s.lock==='save'?[s.save]:saves).flatMap(save=>faults.map(fault=>({id,save,fault}))));
const run=(f,c)=>pay({...figures[f],...c}).charges;
export const claims=[
 ['charged, then crashed before noting the ID: the repeat acts again',run('crash')===2],
 ['noted, then crashed before charging: the work is never done',run('crash',{save:'note'})===0],
 ['saved in one step, a crash leaves exactly one charge',run('crash',{save:'one'})===1],
 ['a new ID on every try charges twice, the same ID once',run('reply')===2&&run('reply',{id:'same'})===1],
 ['with no ID a repeat is charged again',faults.every(fault=>run('reply',{id:'none',fault})===2)],
 ['only the same ID saved in one step survives both troubles',ids.flatMap(id=>saves.map(save=>({id,save}))).filter(c=>faults.every(fault=>pay({...c,fault}).charges===1)).map(c=>c.id+c.save).join()==='sameone'],
];
