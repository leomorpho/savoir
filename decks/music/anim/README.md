# Sounding animations

A picture that plays. The picture and the sound come from one score, so what you see is always what you hear. One play button, a slider, one caption and **at most one lever**.

An animation belongs to a lesson. Its settings are data in `exercises.json`, so most cards need no code.

```json
"format": "animated/1",
"animations": {"paths": {"kind": "threads", "lever": "How F is voiced", "options": [
  {"label": "Smooth", "say": "One short caption.", "...": "settings of the kind"}]}}
```

In `lesson.md`, on its own line: `![What it shows and what can be changed, 15 words or more](anim:paths)`. That text is all an AI tutor gets.

- An option inherits everything set beside `options`. Without a lever, leave `options` out and put `say` beside `kind`.
- `label`: at most 16 characters. `say`: at most 28 words. Say what to listen for or what changed, never how it should feel.
- A lever changes one thing. The options have to sound different.
- 3 to 12 seconds is right. Pitches are names such as `"Eb4"`, spelled as the key asks, from C2 to E6.
- The first option is the one the lesson talks about, or the plain case that the others change.
- Play tries the mistake too: if the lesson names one, let one option be that mistake and say what goes wrong.

## Kinds

### `threads` · voices through time (harmony, two or more parts)
Higher is higher. A held note stays flat, a moving voice bends.

| Setting | |
|---|---|
| `labels` | `[["C", 2], ["G7", 2]]`: text over the picture and its beats. A chord symbol is checked against the notes. |
| `voices` | low to high, each a list of `[pitch or null, beats]`. All last as long as the labels. The same pitch twice in a row is held; `[pitch, beats, "again"]` strikes it again. |
| `beat` | seconds per beat, `0.7` unless set |
| `inst` | `piano`, `epiano`, `nylon`, `strings` or `organ` |
| `free` | the reason why notes outside a named chord are meant, such as `"suspension"` |

### `motif` · a short melody as one object (composition, melody, rhythm)
One block per note, held together as one shape. When the lever moves, every block travels to its new place: a flip looks like a flip. Then it plays. An outline stays where notes were before the change. All options share one scale, so a stretched motif is really wider.

| Setting | |
|---|---|
| `notes` | `[["G4", 0.5], [null, 1]]`: pitch or null, beats. Three to six notes work best. |
| `statements` | the copies played one after the other, each a list of operations. `[[]]`, the motif once, unless set. `[[], [["up", 2]]]` is the motif and a copy two semitones higher. |
| `gap` | beats of rest between statements, `0` unless set |
| `lead` | beats of silence before the first statement |
| `grid` | beats in a bar. Draws bars and beats, and clicks on each beat, stronger on beat 1. |
| `beat` | seconds per beat, `0.45` unless set |
| `inst` | as in `threads` |
| `names` | `false` hides the note names. A name that does not fit its block is left out. |

| Operation | |
|---|---|
| `["up", n]` | n semitones higher, or lower when negative |
| `["step", n, "C major"]` | n scale steps higher in a major or natural minor key |
| `["invert"]` | mirrored around the first pitch in semitones. `["invert", "C major"]` mirrors in scale steps. |
| `["reverse"]` | backward, each note with its duration |
| `["reverse-pitches"]` | pitches backward, durations in the old order: a mistake worth showing |
| `["stretch", x]` | every duration times x |
| `["keep", from, to]` | a fragment. Notes count from 0, and `to` is not included. |
| `["change", i, pitch, beats]` | replaces note i |
| `["add", i, pitch, beats]` | a new note before note i. Shorten a neighbour with `change` to keep the length. |

Operations run in order, so an index counts the notes that the earlier ones left. The outline shows the first option if that is the plain motif, otherwise `notes`. A sequence starts with its original and has no outline.

### `wheel` · one bar or cycle as a circle (rhythm, meter, groove)
It starts at the top and runs clockwise. The hand sounds each dot it passes. Equal speed round the circle, so keep `turn / steps` the same across options unless speed is the point.

| Setting | |
|---|---|
| `steps` | number of equal positions, drawn as ticks on the rim |
| `turn` | seconds for one revolution |
| `cycles` | revolutions to play, `2` unless set |
| `rings` | 1 to 3 layers, outer to inner: `{"name": "Kick", "hits": [0, 3, 6], "sound": "low", "shape": true, "accents": [0]}`. Hits may be fractions (swing). `sound`: `low`, `high`, `snare`, `hat` or `tick`. `shape` joins the hits into a polygon. `accents` are bigger and louder. Names show in a legend when there are two or more rings |
| `ties` (in a ring) | `[[from, to]]`: the hit at `from` sounds as a held piano note until `to`. `pitch` sets it, `C5` unless set |
| `count` | `[[0, "1"], [1, "&"]]`: text round the rim, the current one lit |
| `groups` | lengths in steps that add up to `steps`, such as `[2, 2, 3]`: arcs outside the rim |
| `silent` | positions drawn as hollow dots on the outer ring, without sound |
| `centre` | a few letters in the middle, such as `"6/8"` |

## The back of listening exercises

After the answer, `reveal.js` lets the clip draw itself. It needs nothing in the cards: the card template calls it for every exercise with `audio`, only on the back, and nothing plays by itself.

- **Generated audio** is drawn from its notes (`heard.js`). One lever changes to the learner's own answer when it was wrong, else to the option closest to what was played. Dashed outlines show where the two differ, up to four notes.
- **Where the other notes come from** (`derive.js`): a rule turns the text of an option into notes. It counts only if it turns the text of the *right* option into exactly the notes that were played, and only with voicings the deck plays somewhere. No rule, no lever. Never add one that guesses. What an option does not mention stays as it was played.
- **Recordings** are measured in the browser when the card has time (`print.js`): notes and overtones, hits in three bands, loudness, or the pitch of a pair. `FAMILIES` picks one by file name. The captions say what can be seen, not which notes they are. `UNCLEAR` lists recordings whose hits do not match the answer; they get no drawing. Add a file there when its picture misleads.

`checks/reveals.js` tests every generated exercise and compares the derived notes with the written explanations; `--cards` lists the levers of each card. `checks/anim.py ear-interval-thirds` saves pictures of up to six exercises, answered right and wrong in turn.

## Look and check

```sh
uv run --with genanki --with markdown python build.py music
node decks/music/checks/animations.js <concept>
uv run --with anki==26.9.4 --with playwright==1.65.1 python decks/music/checks/anim.py <concept>
```

The last one plays every option and saves `build/music/anim/<concept>.png`, light and `-night`. Look at both. With `--serve` you can try them by hand.
