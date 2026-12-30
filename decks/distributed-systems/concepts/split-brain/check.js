import {split,figures,settings as controls} from './model.js';
const rules=['silence','majority'];
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(setup=>values.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>split({...figures[f],...c});
export const claims=[
 ['taking over on silence gives two leaders that both save, wherever the cut is',[1,2,3,4].every(cut=>run('two',{cut}).saved===2)],
 ['with the majority rule only one side of 2 and 3 saves',run('two',{rule:'majority'}).saved===1],
 ['the cut-off old leader still leads but cannot save',run('two',{rule:'majority'}).sides[0].leader===0&&!run('two',{rule:'majority'}).sides[0].saves],
 ['two halves of 2 save nothing',run('halves').saved===0],
 ['a fifth node makes the middle cut 2 and 3, so one side can decide',run('halves',{n:5}).sides.map(s=>s.nodes.length).join()==='2,3'&&run('halves',{n:5}).saved===1],
 ['with the majority rule two sides never both save',[4,5].every(n=>[0,1,2,3,4].every(cut=>rules.every(rule=>rule==='silence'||split({n,cut,rule,lead:0}).saved<2)))],
];
