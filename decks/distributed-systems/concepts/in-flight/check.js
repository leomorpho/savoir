import {simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
const run=(f,c)=>simulate({...figures[f],...c});
export const claims=[
 ['at the same arrival pace, fast answers leave room and slow answers fill even a larger pool',
  !run('trace').full&&run('trace',{v0:1}).waiting&&run('trace',{v0:1,slots:8}).waiting],
 ['limiting starts keeps a slot free when the database is slow',
  run('limit').full&&run('limit',{v2:1}).active===3&&!run('limit',{v2:1}).waiting]
];
