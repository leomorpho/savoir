import {sim,move,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['charging the guests drives them away',sim(figures.fee).leaves],
 ['letting guests in free and charging organisers keeps both',!sim({...figures.fee,payer:'organisers'}).leaves],
 ['a second app gives a way out and a loyalty reward weakens it',move({second:true}).switch&&!move({second:true,reward:true}).switch&&!move(figures.two).switch],
];
