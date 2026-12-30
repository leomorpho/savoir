import {figures,simulate,setups} from './model.js';
export const settings=s=>setups(s);
const {link,frozen}=figures;
const failed=(c,step)=>simulate(c).steps[step].bad;
export const claims=[
 ["the same path misses twice and the healthy target is removed",failed(link,0)&&failed(link,1)&&failed(link,2)],
 ["the helper bypasses a cut link and keeps the target",simulate({...link,v0:1}).steps[1].text==='target replies'&&!failed({...link,v0:1},2)],
 ["neither probe gets a reply from the frozen target",failed(frozen,0)&&failed(frozen,1)],
 ["only suspicion gives the frozen target time to stay",failed(frozen,2)&&!failed({...frozen,v1:1},2)]
];
