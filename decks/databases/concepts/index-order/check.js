import {simulate} from './model.js';
export {settings} from '../../storage.js';
const run=(a,b)=>simulate({a,b,v:0});
export const claims=[
 ["equality before range makes a contiguous search",run(1,0).narrow],
 ["range before equality scatters matching groups",!run(0,0).narrow]
];
