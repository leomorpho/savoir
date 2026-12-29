import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["address alone confuses callers with different answers",run(0,0).wrong],
 ["answer inputs allow safe reuse",!run(1,0).wrong&&run(1,0).keys===2],
 ["irrelevant request data splits identical copies",run(2,2).keys===6]
];
