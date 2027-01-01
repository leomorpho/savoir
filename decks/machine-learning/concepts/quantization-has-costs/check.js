import {run,settings as fields} from './model.js';
export const settings=s=>fields(s).reduce((setups,[key,,values])=>
 setups.flatMap(setup=>values.map(([value])=>({...setup,[key]:value}))),[{}]);
const at=(big,levels='few',scale='shared')=>run({big,levels,scale});
export const claims=[
 ['with an ordinary largest value all five stay different',!at('ordinary').merged],
 ['one huge value on a shared scale merges small values',at('huge').merged&&at('huge').kept===2],
 ['a scale of its own for the huge value avoids that',!at('huge','few','own').merged],
 ['more levels avoid it too, at more bits',!at('huge','many').merged],
];
