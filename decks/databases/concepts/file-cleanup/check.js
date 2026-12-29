import {simulate} from './model.js';
export {settings} from '../../storage.js';
export const claims=[['equal merge capacity keeps up',simulate({a:1,b:2}).backlog===0],['writes above merge capacity accumulate debt',simulate({a:2,b:1}).backlog===8],['turning merging off reclaims nothing',simulate({a:0,b:0}).reclaimed===0]];
