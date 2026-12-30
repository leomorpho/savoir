import * as model from './model.js';
import {checks} from '../../keyboard.js';
export const {settings, claims} = checks(model);
for (const [kind, count] of [['one', 1], ['two', 2]]) {
  for (let row = 0; row < 3; row++) {
    const ex = model.row({kind, row});
    ex.choices.forEach(([name, notes], i) => {
      const held = notes.filter(p => ex.reference[1].includes(p));
      claims.push([ex.reference[0] + ' to ' + name, (held.length === count) === (i === ex.answer)]);
    });
  }
}
