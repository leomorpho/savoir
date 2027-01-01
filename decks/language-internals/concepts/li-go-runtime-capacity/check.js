import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["CPU work shares the two slots",run('cpu').running===2&&run('cpu').ready===4],
 ["socket waits park without dedicated threads",run('socket').parked===2&&run('socket').threads===2],
 ["blocking calls retain extra threads",run('file').blocked===2&&run('file').threads>run('file').slots],
];
