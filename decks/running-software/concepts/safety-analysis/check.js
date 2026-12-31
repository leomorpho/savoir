import {water,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,choices])=>
 setups.flatMap(setup=>choices.map(([value])=>({...setup,[key]:value}))),[{}]);
export const claims=[
 ['a second pump on the same power line does not survive a line failure',!water({fails:'line',spare:'pump'}).flows],
 ['a second pump survives a pump failure',water({fails:'pump',spare:'pump'}).flows],
 ['a part both pumps share is a single point of failure',!water({kind:'two',fails:'shared'}).flows],
 ['one broken pump of two is harmless',water({kind:'two',fails:'a'}).flows&&water({kind:'two',fails:'b'}).flows],
];
