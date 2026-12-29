// Every concept in deck.json: exercise ids unique across all decks, answers in range, no duplicate options,
// and at least one right and one wrong option in each multi_select.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const deckDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = fs.existsSync(path.resolve(deckDir, '../..', 'build.py'))
  ? path.resolve(deckDir, '../..')
  : process.cwd();
const deckJson = JSON.parse(fs.readFileSync(path.join(deckDir, 'deck.json'), 'utf8'));

let bad = 0;
const fail = (...args) => {
  bad++;
  console.error('BAD', ...args);
};

const seenIds = new Map();
const decksDir = path.join(repoRoot, 'decks');
if (fs.existsSync(decksDir)) {
  for (const d of fs.readdirSync(decksDir, { withFileTypes: true })) {
    if (!d.isDirectory()) continue;
    const otherDeck = path.join(decksDir, d.name);
    if (path.resolve(otherDeck) === path.resolve(deckDir)) continue;
    const conceptsDir = path.join(otherDeck, 'concepts');
    if (!fs.existsSync(conceptsDir)) continue;
    for (const c of fs.readdirSync(conceptsDir, { withFileTypes: true })) {
      if (!c.isDirectory()) continue;
      const exFile = path.join(conceptsDir, c.name, 'exercises.json');
      if (!fs.existsSync(exFile)) continue;
      const data = JSON.parse(fs.readFileSync(exFile, 'utf8'));
      for (const x of data.exercises || []) {
        if (x.id) seenIds.set(x.id, `${d.name}/${c.name}`);
      }
    }
  }
}

const inRange = (i, n) => Number.isInteger(i) && i >= 0 && i < n;
const hasDups = arr => new Set(arr).size !== arr.length;

let totalExercises = 0;
for (const cid of deckJson.concepts) {
  const exPath = path.join(deckDir, 'concepts', cid, 'exercises.json');
  const data = JSON.parse(fs.readFileSync(exPath, 'utf8'));
  for (const x of data.exercises || []) {
    totalExercises++;
    if (!x.id || typeof x.id !== 'string') {
      fail(cid, 'missing exercise id');
    } else if (seenIds.has(x.id)) {
      fail(cid, x.id, `duplicate exercise id (already in ${seenIds.get(x.id)})`);
    } else {
      seenIds.set(x.id, `${path.basename(deckDir)}/${cid}`);
    }

    const t = x.type;
    if (t === 'mcq' || t === 'passage' || t === 'missing_step') {
      if (!Array.isArray(x.options) || x.options.length < 2 || hasDups(x.options)) fail(cid, x.id, 'bad options');
      else if (!inRange(x.answer, x.options.length)) fail(cid, x.id, 'answer out of range', x.answer);
    } else if (t === 'find_error') {
      if (!Array.isArray(x.steps) || x.steps.length < 2 || hasDups(x.steps)) fail(cid, x.id, 'bad steps');
      else if (!inRange(x.wrong, x.steps.length)) fail(cid, x.id, 'wrong step out of range', x.wrong);
    } else if (t === 'multi_select') {
      if (!Array.isArray(x.options) || x.options.length < 2 || hasDups(x.options)) fail(cid, x.id, 'bad options');
      else if (!Array.isArray(x.answers) || hasDups(x.answers) || !x.answers.every(a => inRange(a, x.options.length))) {
        fail(cid, x.id, 'answers out of range', x.answers);
      } else if (x.answers.length < 1 || x.answers.length >= x.options.length) {
        fail(cid, x.id, 'multi_select needs at least one right and one wrong option', x.answers);
      }
    } else if (t === 'match') {
      const pairs = x.pairs || [], extra = x.extra || [];
      const lefts = pairs.map(p => p[0]), rights = [...pairs.map(p => p[1]), ...extra];
      if (pairs.length < 2 || hasDups(lefts) || hasDups(rights)) fail(cid, x.id, 'bad match pairs');
    } else if (t === 'odd_one_out') {
      if (!Array.isArray(x.items) || x.items.length < 2 || hasDups(x.items)) fail(cid, x.id, 'bad items');
      else if (!inRange(x.odd, x.items.length)) fail(cid, x.id, 'odd out of range', x.odd);
    } else if (t === 'best_worst') {
      if (!Array.isArray(x.options) || x.options.length < 2 || hasDups(x.options)) fail(cid, x.id, 'bad options');
      else if (!inRange(x.best, x.options.length) || !inRange(x.worst, x.options.length) || x.best === x.worst) {
        fail(cid, x.id, 'best/worst out of range', x.best, x.worst);
      }
    } else if (t === 'sequence') {
      if (!Array.isArray(x.steps) || x.steps.length < 2 || hasDups(x.steps)) fail(cid, x.id, 'bad steps');
    } else if (t === 'categorize') {
      if (!Array.isArray(x.categories) || x.categories.length < 2 || hasDups(x.categories)) fail(cid, x.id, 'bad categories');
      else if (!Array.isArray(x.entries) || hasDups(x.entries.map(e => e.text)) || !x.entries.every(e => inRange(e.cat, x.categories.length))) {
        fail(cid, x.id, 'bad entries');
      }
    } else if (t === 'qa') {
      if (!x.q || !x.a) fail(cid, x.id, 'missing q or a');
    } else if (t === 'cloze') {
      if (!x.text) fail(cid, x.id, 'missing cloze text');
    } else {
      fail(cid, x.id, 'unknown exercise type', t);
    }
  }
}

console.log(`${path.basename(deckDir)}: ${deckJson.concepts.length} concepts, ${totalExercises} exercises${bad ? `, ${bad} problems` : ' ok'}`);
if (bad) process.exit(1);
