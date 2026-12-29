import {replay,figures} from './model.js';
export const settings=()=>['mid','swap','end'].flatMap(change=>['none','guard','old'].flatMap(protect=>['before','after'].map(run=>({change,protect,run}))));
const run=(f,c)=>replay({...figures[f],...c});
export const claims=[
 ['a step added before paying breaks the run that was already past it',run('deploy').at===1],
 ['swapping steps breaks it too',run('deploy',{change:'swap'}).at===0],
 ['a run started after the deploy replays fine',run('deploy',{run:'after'}).ok],
 ['with the guard, new runs take the new path and old runs the old one',!run('keep').old&&run('keep').ok&&run('keep',{run:'before'}).old&&run('keep',{run:'before'}).ok],
 ['keeping the old version running lets the old run finish',run('deploy',{protect:'old'}).ok],
 ['a step added where the run has not been yet does no harm',run('deploy',{change:'end'}).ok&&run('deploy',{change:'end'}).next[0]==='Survey'],
];
