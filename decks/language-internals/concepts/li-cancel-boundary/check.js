import {run,settings as fields} from './model.js';
export const settings=s=>fields(s)[0][2].map(([mode])=>({mode}));
export const claims=[
 ["the plain wait forwards cancellation",run('plain').stopped&&!run('plain').direct],
 ["a shield blocks forwarding",!run('shield').stopped],
 ["a direct cancellation still reaches the task",run('direct').shield&&run('direct').stopped],
];
