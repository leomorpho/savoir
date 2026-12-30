import {physics as simulate,figures,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((all,[key,,values])=>
 all.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['Python CPU threads do not overlap execution under the interpreter lock',!simulate(figures.trace).overlap],
 ['Separate processes overlap Python CPU work',simulate({...figures.trace,policy:2}).overlap],
 ['Threads overlap independent network waits without copying inputs',simulate({...figures.waiting,policy:1}).overlap&&!simulate({...figures.waiting,policy:1}).copy],
 ['A process worker requires input transfer even for tiny work',simulate({mode:2,policy:2}).copy],
 ['Threads reading list lengths take turns under the same lock',!simulate({mode:2,policy:1}).overlap],
];
