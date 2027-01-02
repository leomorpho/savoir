import {match,gap,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=setups(controls);
export const claims=[
 ['a bigger town gives a specialist a fit that a small one lacks',!match({size:1}).all&&match({size:3}).all],
 ['following movers gives less than the raw gap',gap({compare:'movers'}).read<gap({}).read&&gap({compare:'movers',when:'years'}).read<40],
 ['some of the gain builds over time',gap({compare:'movers',when:'years'}).read>gap({compare:'movers'}).read],
];
