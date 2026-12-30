import {fileURLToPath} from 'node:url';
import {checkContent} from '../../../cards/content.js';
checkContent(fileURLToPath(new URL('../', import.meta.url)).replace(/\/$/, ''));

import fs from 'node:fs';
import assert from 'node:assert/strict';
const read = path => JSON.parse(fs.readFileSync(new URL('../' + path, import.meta.url)));
const deck = read('deck.json'), ear = '04 Ear Training';
assert.equal(deck.subject_options[ear].app_only, true);
const unique = new Set();
let listening = 0;
for (const cid of deck.concepts) {
  const data = read('concepts/' + cid + '/exercises.json');
  const inEar = deck.subjects[ear].includes(cid);
  assert(data.sources?.length, cid);
  for (const {id, ...x} of data.exercises) {
    assert(x.why && x.q, id);
    if (x.type === 'mcq') assert(x.options.length > 2, id + ' has only two answers to choose from');
    assert(!/\[fr:|\(snd:|\(fig:|\[sound:/.test(JSON.stringify(x)), id);
    if (x.staff) assert.equal(data.app_only, true, id);
    if (!inEar) continue;
    assert.notEqual(data.app_only, false, id);
    assert(x.audio, id);
    const fingerprint = JSON.stringify(x);
    assert(!unique.has(fingerprint), id + ' duplicates an existing listening drill');
    unique.add(fingerprint);
    for (const a of [x.audio, x.answer_audio].filter(Boolean)) {
      if (typeof a === 'string') {
        assert(/^_music_[\w-]+\.mp3$/.test(a), id);
        continue;
      }
      if (a === x.audio) assert(a.root && (typeof a.root === 'string' || a.root.min && a.root.max), id);
      assert(a.notes.length && a.notes.every(chord => chord.length && chord.every(Number.isFinite)), id);
    }
    listening++;
  }
}
console.log(deck.subjects[ear].length, 'app-only ear cards,', listening, 'listening prompts');
import './animations.js';
import './reveals.js';
