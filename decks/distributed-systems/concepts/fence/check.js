import {trace,tasks,deliver} from './model.js';
export const settings=s=>s.choices?[-1,0,1].flatMap(a=>[-1,0,1].flatMap(b=>[-1,0,1].map(c=>({choices:[a,b,c]})))):[-1,0,1].map(pause=>({pause}));
const saves=(tokens,guard=true)=>trace({tokens,guard}).map(x=>x.stored).join(',');
export const claims=[
 ['a temporary overwrite is repaired by the last newest save',tasks.race.solved({tokens:[4,7,8],guard:false,transient:true},{pause:0})&&!tasks.race.solved({tokens:[4,7,8],guard:false,transient:true},{pause:1})],
 ['a storage guard prevents the requested overwrite',!tasks.race.solved({tokens:[4,7,8],guard:false,transient:false},{pause:1,guard:true})],
 ['a delayed packet can overwrite the new holder',saves([4,8,7],false)==='4,8,7'],
 ['the store blocks a delayed save',saves([4,8,7])==='4,8,8'],
 ['a second old packet cannot lower the record',saves([8,4,7])==='8,8,8'],
 ['skips and repeats are accepted',trace({tokens:[4,7,7],guard:true}).every(e=>e.accept)]
];
