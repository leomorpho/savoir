import {sim,figures,settings as controls} from './model.js';
import {setups} from '../../kit.js';
export const settings=s=>setups(controls(s));
const run=(f,c)=>sim({...figures[f],...c});
export const claims=[
 ['a fuel engine needs far more energy at the start than an electric motor fed by fuel power',run('car').primary>run('car',{machine:'motor'}).primary],
 ['a heat pump takes less than a boiler or coil',run('home',{heater:'pump'}).primary<run('home').primary&&run('home',{heater:'pump'}).primary<run('home',{heater:'resistance'}).primary],
 ['a coil fed by fuel power takes more than a boiler',run('home',{heater:'resistance'}).primary>run('home').primary],
];
