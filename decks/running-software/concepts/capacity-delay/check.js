import {rush,settings as controls} from './model.js';
export const settings=s=>controls(s).reduce((setups,[key,,values])=>
 setups.flatMap(c=>values.map(([value])=>({...c,[key]:value}))),[{}]);
export const claims=[
 ['a worker started when the line grows comes too late for part of a sudden rush',rush({plan:'scale'}).lost===2],
 ['spare capacity serves the whole rush and costs money when idle',rush({plan:'spare'}).served===6&&rush({plan:'spare'}).idle],
 ['admission limits keep waits short by refusing work',rush({plan:'limit'}).lost===0&&rush({plan:'limit'}).refused===2],
];
