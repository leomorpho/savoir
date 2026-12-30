import {simulate,figures,setups} from './model.js';
export const settings=s=>setups(s);
export const claims=[
 ['raising leaves the other booking running',simulate(figures.trace).steps[1].text==='still running'],
 ['cancelling stops the other booking',simulate({...figures.trace,v0:1}).ok],
 ['independent letters need collection',simulate({...figures.reply,v2:1}).ok&&!simulate({...figures.reply,v0:1,v2:1}).ok&&!simulate({...figures.reply,v0:0,v2:1}).ok],
 ['repeating after no reply can send a letter twice',simulate(figures.reply).summary==='Unknown result repeated blindly'],
 ['looking up the letter avoids repeating it',simulate({...figures.reply,v2:1}).summary==='Others kept, nothing sent twice']
];
