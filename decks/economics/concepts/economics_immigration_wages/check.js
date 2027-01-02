import {sim,pressure,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['counting only job seekers, the queue grows',sim({spend:false}).waiting===4],
 ['new demand and investment open places',sim({}).waiting===0],
 ['an average can barely move while a close group loses',pressure('cooks').average<.2&&pressure('cooks').earlier===1],
];
