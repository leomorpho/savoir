import {loop,figures,LIMIT,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(setup=>values.map(([value])=>({...setup,[key]:value}))),[{}]);
const run=(f,c)=>loop({...figures[f],...c});
export const claims=[
 ['without a fresh start, coming back rereads every round',run('grow').pages===11&&run('grow').slow],
 ['a fresh start leaves few pages to reread',run('grow',{every:4}).pages===3&&run('grow',{every:4}).ok],
 ['past the limit the system ends the run',run('grow',{rounds:LIMIT+1}).ended],
 ['what is not handed over is gone: the total',run('forget').sum<11&&run('forget',{total:true}).ok],
 ['what is not handed over is gone: the waiting order',!run('grow',{every:4,order:false}).handled],
 ['handing over the old pages makes the record long again',run('grow',{every:4,past:true}).pages===11],
];
