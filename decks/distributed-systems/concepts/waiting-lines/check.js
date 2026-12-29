import {sim,figures,loads,work} from './model.js';
const L=['calm','busy','rush'],K=[2,3,4],D=['quick','slow'];
export const settings=s=>(s.lock==='load'?[s.load]:L).flatMap(load=>K.flatMap(k=>(s.lock==='db'?[s.db]:D).map(db=>({load,k,db}))));
const run=c=>sim({limit:6,...c});
export const claims=[
 ['a worker busy half the time clears every bunch at once',run({load:'calm',k:2,db:'quick'}).busy===50&&run({load:'calm',k:2,db:'quick'}).wait===0],
 ['a small rise from busy to very busy adds a large delay',run({load:'rush',k:2,db:'quick'}).wait>=2*run({load:'busy',k:2,db:'quick'}).wait&&run({load:'busy',k:2,db:'quick'}).late===0&&run(figures.busy).late===3],
 ['one more worker shortens the line enough to be in time',run({...figures.busy,k:3}).late===0],
 ['the work itself takes the same time with any number of workers',K.every(k=>run({load:'rush',k,db:'quick'}).jobs.every(j=>j.end-j.start===work.quick))],
 ['with slow work every job is late however many workers there are',K.every(k=>run({...figures.slow,k}).late===loads.calm.length)],
 ['with a quick database the slow figure is in time',run({...figures.slow,db:'quick'}).late===0],
];
