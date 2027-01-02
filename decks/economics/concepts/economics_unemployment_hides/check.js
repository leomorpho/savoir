import {town,slump,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ["stopping the search lowers the rate without jobs",town({stop:2,hired:0}).rate<town({stop:0,hired:0}).rate&&town({stop:2,hired:0}).working===12],
 ["keeping staff on the books hides lost work",slump({scheme:'keep',demand:'collapse'}).jobless===0&&slump({scheme:'keep',demand:'collapse'}).lost>0],
];
