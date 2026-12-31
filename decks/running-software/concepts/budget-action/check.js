import {sim,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
const rounds=[[3,2],[3,3],[4,2],[4,3]].map(([blip,bad])=>({blip,bad}));
const all=(window,test)=>rounds.every(c=>test(sim({...c,window})));
export const claims=[
 ['a short window pages for a blip',all('short',r=>r.onBlip&&!r.after)],
 ['a long window ignores the blip but pages after the fix',all('long',r=>!r.onBlip&&r.onOutage&&r.after)],
 ['both together page only for lasting trouble',all('both',r=>!r.onBlip&&r.onOutage&&!r.after)],
 ['both together page later than the short window',all('both',r=>r.pages.indexOf(true)>4)],
 ['either one keeps both faults',all('either',r=>r.onBlip&&r.after)],
];
