// node --test prototypes/rules.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import {flagged, rising, crowd, honestAlert, swap, squares, distances, wait, steps, safe, migrate, arrived} from './rules.js';

test('most alarms are false although the scanner misses nobody', () => assert.ok(honestAlert(crowd) < .1));
test('only the name follows the swap', () => {
 assert.equal(swap.at(-1).byName, 'secret');
 assert.equal(swap.at(-1).byHandle, 'public');
});
test('one far point turns the squares line and leaves the distance line', () => {
 const p = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(x => [x, x * .5 + 1]), q = p.map(a => [...a]);
 q[8][1] = 0;
 assert.ok(Math.abs(squares(p)[0] - .5) < 1e-9 && Math.abs(distances(p)[0] - .5) < 1e-9);
 assert.ok(Math.abs(distances(q)[0] - .5) < 1e-9);
 assert.ok(squares(q)[0] < .3);
});
test('waiting doubles at half busy and is ten times at 90%', () => {
 assert.equal(wait(.5), 2);
 assert.ok(Math.abs(wait(.9) - 10) < 1e-9);
});
test('exactly one order of the six steps never breaks anything', () => {
 const all = a => a.length < 2 ? [a] : a.flatMap((x, i) => all([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
 const good = all(Object.keys(steps)).filter(safe);
 assert.deepEqual(good, [['add', 'both', 'copy', 'read', 'stop', 'drop']]);
 assert.ok(migrate(['add', 'copy', 'both', 'read']).at(-1).error.includes('never copied'));
});
test('small steps fall short, large ones leave the valley, some between arrive', () => {
 assert.equal(arrived(.03), 'short');
 assert.equal(arrived(.19), 'there');
 assert.equal(arrived(.28), 'out');
});
test('the picture contains ten distinct false alarms and one true alarm', () => {
 assert.equal(new Set(flagged).size, crowd.wrong);
 assert.ok(flagged.every(i => i >= 0 && i < crowd.n && i !== 87));
});
test('a tall final guess alone does not count as a queue curve', () => {
 assert.equal(rising([9, 2, 8, 10]), false);
 assert.equal(rising([3, 4, 5, 6]), false);
 assert.equal(rising([2.5, 3.3, 5, 10]), true);
});
