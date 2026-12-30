# Music

Study composition through the choices a musician makes. Build scales and chords, hear how they change, and apply them to melody, rhythm and form. Each review has a checkable answer. Where several solutions work, the question gives the constraints.

| Subject | Focus |
|---|---|
| Fundamentals | Pitch, rhythm, intervals, scales and triads |
| Harmony | Chords in context, cadences, voice leading, colour and modulation |
| Composition | Motifs, harmony under a melody, rhythm, counterpoint and form |
| Ear Training | Listening, recognition and dictation, studied in Anki only |
| Reading and Notation | Staff, rhythm, symbols, charts and piano roll |
| Sound | Acoustics, synthesis and recording |
| Styles and Traditions | Specific practices in different musical traditions |

## Build

The sound files, notation renderer and packages stay local. This build needs a library containing the original Music practice recordings, instrument samples and `_music_vexflow.js`. From the repository root, run the following with your media directory.

```sh
pnpm install
python3 decks/music/stage_media.py "/path/to/collection.media"
./check.sh music
```

The staging step checks the required names and copies those files into the ignored build directory. It leaves the original library untouched. The resulting `build/music/music.apkg` includes the media needed for offline study. Use `python3 push.py music` for later updates with Anki open. Keep shared recordings immutable and give a replacement a new filename.

## How to study

Study the parent deck to mix subjects in the order listed in [deck.json](deck.json), using ascending position in Anki. Open Ear Training alone for listening sessions. The ear cards and staff-dependent reading cards use the `app-only` tag. A tutor can ask the other questions from text alone.

71 lessons have an animation you can hear: voices as coloured threads, a melody as a shape that flips or stretches, or a rhythm as a wheel. Tap a choice and it plays. After a listening exercise, the back draws what you heard while it plays again, and most can also play the answer you gave or another choice. [How they work](anim/README.md).

The five keyboard lessons compare steps of a major scale, stacked thirds, inversions, common tones and cadence choices. Tap any key to play it, or a blue label to hear the marked keys together. Use play or scrub through the comparison. Purple keys keep the same pitch.

Each concept’s `sources` records which original Music concepts it draws from. An exercise can reuse a clip while asking a different question. Listen before revealing the answer. When a second play control appears on the back, it plays the comparison.

## Course index

<details>
<summary>01 Fundamentals · 45 cards</summary>

1. [Pitch and pitch class](concepts/fund-pitch-class/lesson.md)
2. [Keyboard steps](concepts/fund-keyboard-steps/lesson.md)
3. [Semitones and whole tones](concepts/fund-semitone-tone/lesson.md)
4. [Octave distance](concepts/fund-octave/lesson.md)
5. [Sharps, flats and naturals](concepts/fund-accidental-pitch/lesson.md)
6. [Same key, different spelling](concepts/fund-enharmonic/lesson.md)
7. [Scale, key and home note](concepts/fund-tonic/lesson.md)
8. [The major scale pattern](concepts/fund-major-scale/lesson.md)
9. [Degrees are relative to a tonic](concepts/fund-degrees/lesson.md)
10. [Intervals are distances](concepts/fund-interval-distance/lesson.md)
11. [Count both letter endpoints](concepts/fund-interval-number/lesson.md)
12. [Number and quality work together](concepts/fund-interval-quality/lesson.md)
13. [Major and minor intervals](concepts/fund-major-minor-interval/lesson.md)
14. [Triads are stacked thirds](concepts/fund-triad-stack/lesson.md)
15. [The third sets major or minor](concepts/fund-major-minor-triad/lesson.md)
16. [Stable notes and tendencies](concepts/fund-scale-tendency/lesson.md)
17. [Natural minor](concepts/fund-minor-scale/lesson.md)
18. [Relative and parallel keys](concepts/fund-relative-parallel/lesson.md)
19. [Raised notes in minor](concepts/fund-minor-variants/lesson.md)
20. [Changing the fifth of a triad](concepts/fund-diminished-augmented/lesson.md)
21. [Tempo and the beat unit](concepts/fund-tempo/lesson.md)
22. [Beat and subdivision](concepts/fund-beat-subdivision/lesson.md)
23. [Beats grouped into bars](concepts/fund-meter/lesson.md)
24. [The perfect interval family](concepts/fund-perfect-interval/lesson.md)
25. [Move every note by one interval](concepts/fund-transpose/lesson.md)
26. [Simple meter](concepts/fund-simple-meter/lesson.md)
27. [Compound meter](concepts/fund-compound-meter/lesson.md)
28. [Six eighths, two groupings](concepts/fund-six-eight/lesson.md)
29. [Silence keeps its place](concepts/fund-rests/lesson.md)
30. [Extending a duration](concepts/fund-dots-ties/lesson.md)
31. [Three in the space of two](concepts/fund-triplets/lesson.md)
32. [Accent against the beat](concepts/fund-syncopation/lesson.md)
33. [Straight and swung subdivision](concepts/fund-swing/lesson.md)
34. [Starting before beat one](concepts/fund-pickup/lesson.md)
35. [Changing tempo deliberately](concepts/fund-changing-tempo/lesson.md)
36. [Exact pitch names](concepts/fund-octave-labels/lesson.md)
37. [Chromatic steps](concepts/fund-chromatic/lesson.md)
38. [Equal steps are equal ratios](concepts/fund-equal-temperament/lesson.md)
39. [Choose a playable register](concepts/fund-range/lesson.md)
40. [Augmented and diminished intervals](concepts/fund-altered-interval/lesson.md)
41. [Build an interval with letters and steps](concepts/fund-build-interval/lesson.md)
42. [Turn an interval around](concepts/fund-interval-inversion/lesson.md)
43. [Intervals beyond an octave](concepts/fund-compound-interval/lesson.md)
44. [Five-note scale choices](concepts/fund-pentatonic/lesson.md)
45. [Blues notes and inflection](concepts/fund-blues-notes/lesson.md)

</details>

<details>
<summary>02 Harmony · 65 cards</summary>

1. [Chords inside a major key](concepts/harmony-diatonic-major/lesson.md)
2. [Roman numerals describe a chord in a key](concepts/harmony-roman-numerals/lesson.md)
3. [Tonic is a role, not just a note list](concepts/harmony-tonic-function/lesson.md)
4. [Dominant function points toward home](concepts/harmony-dominant-function/lesson.md)
5. [Predominants prepare the dominant](concepts/harmony-predominant-function/lesson.md)
6. [A cadence needs a phrase ending](concepts/harmony-cadences/lesson.md)
7. [Perfect and imperfect authentic cadences](concepts/harmony-authentic-cadence/lesson.md)
8. [An ending can postpone tonic](concepts/harmony-open-and-deceptive/lesson.md)
9. [Closure can use other root relationships](concepts/harmony-plagal-and-flat-seven/lesson.md)
10. [Transpose relationships, not letter names](concepts/harmony-transpose-harmony/lesson.md)
11. [Natural minor gives its own chord palette](concepts/harmony-minor-diatonic/lesson.md)
12. [Minor keys can raise degree seven](concepts/harmony-minor-dominant/lesson.md)
13. [A loop can continue without a final cadence](concepts/harmony-loop-harmony/lesson.md)
14. [The first chord does not guarantee home](concepts/harmony-loop-tonic/lesson.md)
15. [Chord changes have their own rhythm](concepts/harmony-harmonic-rhythm/lesson.md)
16. [Root motion is different from bass motion](concepts/harmony-root-motion/lesson.md)
17. [Inversion depends on the bass](concepts/harmony-inversions/lesson.md)
18. [A slash names the bass separately](concepts/harmony-slash-chords/lesson.md)
19. [Figures describe intervals above the bass](concepts/harmony-inversion-figures/lesson.md)
20. [Keep a shared pitch in the same voice](concepts/harmony-common-tones/lesson.md)
21. [Follow each voice across chords](concepts/harmony-smooth-voice-leading/lesson.md)
22. [Voicing changes layout without changing identity](concepts/harmony-voicing-and-spacing/lesson.md)
23. [Inversions can connect a bass line](concepts/harmony-bass-line-inversions/lesson.md)
24. [A tonic shape can decorate dominant function](concepts/harmony-cadential-six-four/lesson.md)
25. [Tendency tones describe contextual destinations](concepts/harmony-resolution-tendencies/lesson.md)
26. [The triad and seventh jointly name a seventh chord](concepts/harmony-seventh-quality/lesson.md)
27. [A chord type is not a guaranteed function](concepts/harmony-dominant-seventh/lesson.md)
28. [Half-diminished and fully diminished are different](concepts/harmony-diminished-sevenths/lesson.md)
29. [A scale determines seventh-chord qualities](concepts/harmony-diatonic-sevenths/lesson.md)
30. [Thirds and sevenths identify harmonic quality](concepts/harmony-guide-tones/lesson.md)
31. [Add9 does not imply a seventh](concepts/harmony-add-and-extended/lesson.md)
32. [Added sixths and suspended thirds are different operations](concepts/harmony-sixth-and-suspension/lesson.md)
33. [An extension label does not require every lower tone](concepts/harmony-upper-extensions/lesson.md)
34. [An alteration changes a named degree](concepts/harmony-altered-extensions/lesson.md)
35. [Omitting the root requires context](concepts/harmony-rootless-voicings/lesson.md)
36. [A mode needs a tonal centre](concepts/harmony-modal-centre/lesson.md)
37. [Dorian has a natural sixth above a minor tonic](concepts/harmony-dorian-harmony/lesson.md)
38. [Mixolydian lowers the seventh of major](concepts/harmony-mixolydian-harmony/lesson.md)
39. [Characteristic tones distinguish modal colours](concepts/harmony-lydian-and-phrygian/lesson.md)
40. [A modal vamp must support its intended centre](concepts/harmony-locrian-and-modal-vamps/lesson.md)
41. [Not all harmony relies on dominant resolution](concepts/harmony-modal-and-tonal/lesson.md)
42. [Outside the scale does not mean outside the key](concepts/harmony-chromatic-chords/lesson.md)
43. [Borrow from the parallel mode](concepts/harmony-modal-borrowing/lesson.md)
44. [Borrowed iv has a specific altered tone](concepts/harmony-minor-four/lesson.md)
45. [Flat roots and lowercase qualities mean different things](concepts/harmony-borrowed-six-and-seven/lesson.md)
46. [A final major tonic need not change the whole key](concepts/harmony-picardy-third/lesson.md)
47. [A secondary dominant targets a local chord](concepts/harmony-secondary-dominants/lesson.md)
48. [Read the target after the slash](concepts/harmony-applied-dominant-target/lesson.md)
49. [A local tonic is not necessarily a new key](concepts/harmony-tonicization/lesson.md)
50. [An applied leading-tone chord targets by semitone](concepts/harmony-secondary-leading-tone/lesson.md)
51. [ii–V–I describes a functional route](concepts/harmony-major-two-five-one/lesson.md)
52. [Minor ii–V–i often mixes minor-scale resources](concepts/harmony-minor-two-five-one/lesson.md)
53. [A sequence repeats a root relationship](concepts/harmony-fifths-sequences/lesson.md)
54. [A turnaround connects back to an opening](concepts/harmony-turnaround/lesson.md)
55. [Blues can make a seventh chord home](concepts/harmony-blues-home/lesson.md)
56. [Third-related roots can connect chromatically](concepts/harmony-chromatic-mediants/lesson.md)
57. [A diminished chord can connect neighbours](concepts/harmony-passing-diminished/lesson.md)
58. [A dominant substitute can retain guide-tone pitch classes](concepts/harmony-tritone-substitution/lesson.md)
59. [The backdoor route differs from V–I](concepts/harmony-backdoor-harmony/lesson.md)
60. [Modulation establishes a new home](concepts/harmony-modulation/lesson.md)
61. [A pivot chord has two valid roles](concepts/harmony-pivot-modulation/lesson.md)
62. [A key change does not need a shared chord](concepts/harmony-direct-and-common-tone/lesson.md)
63. [A moving inner or bass line need not change tonic](concepts/harmony-chromatic-bass/lesson.md)
64. [Chord shapes can move without functional syntax](concepts/harmony-planing-and-quartal/lesson.md)
65. [A chord symbol does not choose one unique scale](concepts/harmony-chord-scale-context/lesson.md)

</details>

<details>
<summary>03 Composition · 40 cards</summary>

1. [Keep an idea recognisable](concepts/comp-motif/lesson.md)
2. [Change one feature deliberately](concepts/comp-variation/lesson.md)
3. [Shape a line before decorating it](concepts/comp-melodic-shape/lesson.md)
4. [Judge a melody note against its chord](concepts/comp-chord-fit/lesson.md)
5. [Stretch an idea or take a fragment](concepts/comp-rhythmic-development/lesson.md)
6. [Fit note rhythm and word stress](concepts/comp-melodic-rhythm/lesson.md)
7. [Anchor the pulse and place the accents](concepts/comp-groove-roles/lesson.md)
8. [Move the second subdivision consistently](concepts/comp-swing/lesson.md)
9. [Preserve intentional timing and accent](concepts/comp-timing-dynamics/lesson.md)
10. [Shift a pattern without speeding it up](concepts/comp-displacement/lesson.md)
11. [Repeat a pattern at new levels](concepts/comp-sequence/lesson.md)
12. [Reverse direction or reverse order](concepts/comp-motif-transforms/lesson.md)
13. [Plan the usable register and peak](concepts/comp-range-climax/lesson.md)
14. [Connect notes or return to one](concepts/comp-passing-neighbour/lesson.md)
15. [Delay a prepared note’s resolution](concepts/comp-suspension/lesson.md)
16. [Arrive before the harmony](concepts/comp-anticipation/lesson.md)
17. [Distinguish a leaning note from an escape](concepts/comp-accented-tension/lesson.md)
18. [Aim decoration at a landing](concepts/comp-target-notes/lesson.md)
19. [Choose harmony from structural notes](concepts/comp-harmonize/lesson.md)
20. [Separate chord pace from note pace](concepts/comp-harmonic-rhythm/lesson.md)
21. [Give the bass a clear job](concepts/comp-bass-design/lesson.md)
22. [Write across time as well as in stacks](concepts/comp-independent-lines/lesson.md)
23. [Delay a copy and check the overlap](concepts/comp-imitation/lesson.md)
24. [Use an exercise’s limits explicitly](concepts/comp-counterpoint-constraints/lesson.md)
25. [Let the second line use the gaps](concepts/comp-countermelody/lesson.md)
26. [Keep a repeating part useful](concepts/comp-riff-ostinato/lesson.md)
27. [Make an ending more than a barline](concepts/comp-phrase-boundaries/lesson.md)
28. [Answer across separate sources](concepts/comp-call-response/lesson.md)
29. [Pair an open ending with closure](concepts/comp-period/lesson.md)
30. [Develop after the repeated opening](concepts/comp-sentence/lesson.md)
31. [Track what returns in full](concepts/comp-recurring-form/lesson.md)
32. [Give each section a distinct job](concepts/comp-section-functions/lesson.md)
33. [Plan what a return resolves](concepts/comp-return-and-development/lesson.md)
34. [Write an exit for material that can repeat](concepts/comp-open-and-adaptive/lesson.md)
35. [Reserve contrast for the intended peak](concepts/comp-tension-curve/lesson.md)
36. [Assign jobs before instruments](concepts/comp-arrangement-roles/lesson.md)
37. [Count independent lines, not players](concepts/comp-texture/lesson.md)
38. [Clear competing parts at the source](concepts/comp-register-space/lesson.md)
39. [Distinguish reinforcement from independence](concepts/comp-doubling-color/lesson.md)
40. [Mark the change and preserve its arrival](concepts/comp-transitions/lesson.md)

</details>

<details>
<summary>04 Ear Training · 100 cards</summary>

1. [Octave distance](concepts/ear-octave-distance/lesson.md)
2. [Hear home and its fifth](concepts/ear-degree-home-fifth/lesson.md)
3. [Hear half steps and whole steps](concepts/ear-interval-seconds/lesson.md)
4. [Hear major and minor thirds](concepts/ear-interval-thirds/lesson.md)
5. [Hear degrees 1, 3 and 5](concepts/ear-degree-tonic-triad/lesson.md)
6. [Hear major and minor triads](concepts/ear-chord-major-minor/lesson.md)
7. [Hear unstable neighbour degrees](concepts/ear-degree-neighbours/lesson.md)
8. [Hear major and minor in context](concepts/ear-degree-major-minor/lesson.md)
9. [Hear diminished and augmented triads](concepts/ear-chord-dim-aug/lesson.md)
10. [Identify four triad qualities](concepts/ear-chord-four-triads/lesson.md)
11. [Hear tonic versus dominant](concepts/ear-function-tonic-dominant/lesson.md)
12. [Hear predominant versus dominant](concepts/ear-function-predominant/lesson.md)
13. [Hear three harmonic functions](concepts/ear-function-three/lesson.md)
14. [Hear arrival versus a half cadence](concepts/ear-cadence-auth-half/lesson.md)
15. [Hear a deceptive cadence](concepts/ear-cadence-deceptive/lesson.md)
16. [Hear plagal versus authentic cadences](concepts/ear-cadence-plagal/lesson.md)
17. [Separate fourths and fifths](concepts/ear-interval-fourth-fifth/lesson.md)
18. [Name a pitch from a reference](concepts/ear-pitch-reference/lesson.md)
19. [Hear bass degree 1 versus 5](concepts/ear-bass-one-five/lesson.md)
20. [Hear bass degrees 1, 4 and 5](concepts/ear-bass-primary/lesson.md)
21. [Hear I, IV and V progressions](concepts/ear-primary-progressions/lesson.md)
22. [Dictate a stepwise melody](concepts/ear-melody-steps/lesson.md)
23. [Dictate melodic leaps](concepts/ear-melody-leaps/lesson.md)
24. [Separate two common four-chord loops](concepts/ear-loop-pair/lesson.md)
25. [Hear the distance between chord roots](concepts/ear-root-motion/lesson.md)
26. [Hear root position versus first inversion](concepts/ear-root-first/lesson.md)
27. [Hear all triad inversions](concepts/ear-triad-inversions/lesson.md)
28. [Hear pulse and subdivision](concepts/ear-rhythm-pulse/lesson.md)
29. [Hear beat grouping](concepts/ear-rhythm-meter/lesson.md)
30. [Hear pickups and syncopation](concepts/ear-rhythm-barline/lesson.md)
31. [Hear simple and compound subdivision](concepts/ear-rhythm-compound/lesson.md)
32. [Dictate rhythm cells](concepts/ear-rhythm-dictation/lesson.md)
33. [Hear simultaneous pulse layers](concepts/ear-rhythm-polyrhythm/lesson.md)
34. [Identify drum-pattern landmarks](concepts/ear-rhythm-grooves/lesson.md)
35. [Hear straight versus swung timing](concepts/ear-rhythm-swing/lesson.md)
36. [Locate the register](concepts/ear-octave-number/lesson.md)
37. [Hear sharp, flat and matching pitches](concepts/ear-tuning-direction/lesson.md)
38. [Locate the tritone](concepts/ear-interval-tritone/lesson.md)
39. [Hear major and minor sixths](concepts/ear-interval-sixths/lesson.md)
40. [Hear major and minor sevenths](concepts/ear-interval-sevenths/lesson.md)
41. [Hear seventh versus octave](concepts/ear-interval-seventh-octave/lesson.md)
42. [Identify mixed seconds and thirds](concepts/ear-interval-small-intervals/lesson.md)
43. [Identify fourths through sixths](concepts/ear-interval-middle-intervals/lesson.md)
44. [Hear all major scale degrees](concepts/ear-degree-major-all/lesson.md)
45. [Hear natural minor degrees](concepts/ear-degree-minor-all/lesson.md)
46. [Hear ninths and tenths](concepts/ear-interval-compound/lesson.md)
47. [Hear lowered degrees](concepts/ear-degree-lowered/lesson.md)
48. [Hear all twelve pitch positions](concepts/ear-degree-chromatic/lesson.md)
49. [Hear natural versus harmonic minor](concepts/ear-degree-minor-seventh/lesson.md)
50. [Hear three forms of minor](concepts/ear-degree-minor-sixth/lesson.md)
51. [Dictate four-note melodies](concepts/ear-melody-four/lesson.md)
52. [Dictate five-note melodies](concepts/ear-melody-five/lesson.md)
53. [Dictate repeated notes](concepts/ear-melody-repeats/lesson.md)
54. [Dictate minor-key melodies](concepts/ear-melody-minor/lesson.md)
55. [Hear major seventh versus dominant seventh](concepts/ear-chord-major-dominant-seventh/lesson.md)
56. [Hear six diatonic bass degrees](concepts/ear-bass-all/lesson.md)
57. [Hear minor seventh versus half-diminished](concepts/ear-chord-minor-half-diminished/lesson.md)
58. [Hear the fully diminished seventh](concepts/ear-chord-diminished-seventh/lesson.md)
59. [Identify five seventh-chord qualities](concepts/ear-chord-seventh-types/lesson.md)
60. [Distinguish seventh chords with a major third](concepts/ear-chord-seventh-major-frame/lesson.md)
61. [Distinguish seventh chords with a minor third](concepts/ear-chord-seventh-minor-frame/lesson.md)
62. [Hear seventh-chord inversions](concepts/ear-seventh-inversions/lesson.md)
63. [Hear major V versus minor v](concepts/ear-bass-minor/lesson.md)
64. [Identify four cadence types](concepts/ear-cadence-all/lesson.md)
65. [Hear added-sixth chords](concepts/ear-chord-sixths/lesson.md)
66. [Hear suspended chords](concepts/ear-chord-suspended/lesson.md)
67. [Hear sus2 versus sus4](concepts/ear-chord-sus-spacing/lesson.md)
68. [Hear major versus minor ii–V–I](concepts/ear-minor-cadence/lesson.md)
69. [Hear ii versus IV before V–I](concepts/ear-predominant-choice/lesson.md)
70. [Identify four-chord loops](concepts/ear-loop-four/lesson.md)
71. [Hear major and minor progressions](concepts/ear-progression-key/lesson.md)
72. [Identify minor-key loops](concepts/ear-minor-loops/lesson.md)
73. [Hear the Andalusian descent](concepts/ear-andalusian/lesson.md)
74. [Transcribe from a major tonic chord](concepts/ear-melody-major-reference/lesson.md)
75. [Transcribe from a minor tonic chord](concepts/ear-melody-minor-reference/lesson.md)
76. [Transcribe a four-note relative pattern](concepts/ear-melody-absolute/lesson.md)
77. [Transcribe a longer relative pattern](concepts/ear-melody-relative/lesson.md)
78. [Dictate three primary chords](concepts/ear-dictation-three/lesson.md)
79. [Dictate four diatonic chords](concepts/ear-dictation-four/lesson.md)
80. [Dictate minor-key harmony](concepts/ear-dictation-minor/lesson.md)
81. [Dictate three chords across registers](concepts/ear-dictation-three-transfer/lesson.md)
82. [Dictate the middle of a four-chord phrase](concepts/ear-dictation-four-inner/lesson.md)
83. [Dictate minor chords after transposition](concepts/ear-dictation-minor-transfer/lesson.md)
84. [Hear major modes](concepts/ear-scale-major-modes/lesson.md)
85. [Hear Dorian versus Aeolian](concepts/ear-scale-dorian/lesson.md)
86. [Hear Phrygian versus Aeolian](concepts/ear-scale-phrygian/lesson.md)
87. [Hear Locrian](concepts/ear-scale-locrian/lesson.md)
88. [Identify the seven modes](concepts/ear-scale-all-modes/lesson.md)
89. [Hear major and minor pentatonic](concepts/ear-scale-pentatonic-quality/lesson.md)
90. [Hear five-note versus seven-note scales](concepts/ear-scale-pentatonic-seven/lesson.md)
91. [Hear borrowed chords in major](concepts/ear-borrowed-chords/lesson.md)
92. [Hear the added blues-scale note](concepts/ear-scale-blues-scale/lesson.md)
93. [Hear the twelve-bar harmonic form](concepts/ear-blues-form/lesson.md)
94. [Hear the final blues turnaround](concepts/ear-blues-turnaround/lesson.md)
95. [Hear a ii–V resolve or hang](concepts/ear-jazz-resolution/lesson.md)
96. [Hear a changed tonal centre](concepts/ear-modulation/lesson.md)
97. [Hear waveform and spectral balance](concepts/ear-timbre-spectrum/lesson.md)
98. [Hear envelopes and effects](concepts/ear-timbre-time/lesson.md)
99. [Hear instrument families and playing methods](concepts/ear-timbre-instruments/lesson.md)
100. [Hear layers and independent lines](concepts/ear-timbre-texture/lesson.md)

</details>

<details>
<summary>05 Reading and Notation · 25 cards</summary>

1. [Treble staff landmarks](concepts/read-treble/lesson.md)
2. [Bass staff landmarks](concepts/read-bass/lesson.md)
3. [Read beyond five lines](concepts/read-ledger-lines/lesson.md)
4. [Two staves, one pitch system](concepts/read-grand-staff/lesson.md)
5. [Read the octave as well as the letter](concepts/read-staff-octaves/lesson.md)
6. [The C clef locates middle C](concepts/read-c-clefs/lesson.md)
7. [Read the accidental at its position](concepts/read-accidentals/lesson.md)
8. [A key signature applies across octaves](concepts/read-signature-pitches/lesson.md)
9. [Read a sharp key signature](concepts/read-sharp-signatures/lesson.md)
10. [Read a flat key signature](concepts/read-flat-signatures/lesson.md)
11. [A signature leaves two tonal candidates](concepts/read-minor-signatures/lesson.md)
12. [Read letter distance on the staff](concepts/read-staff-intervals/lesson.md)
13. [Accidentals change interval quality](concepts/read-interval-accidentals/lesson.md)
14. [Read duration in the stated meter](concepts/read-rhythm-values/lesson.md)
15. [Find where each note starts](concepts/read-onsets/lesson.md)
16. [Beams reveal beat groups](concepts/read-beams/lesson.md)
17. [Read compound beats](concepts/read-compound-counting/lesson.md)
18. [Follow repeats and endings](concepts/read-repeat-roadmap/lesson.md)
19. [Read triad symbols](concepts/read-chord-symbols/lesson.md)
20. [Read seventh-chord symbols](concepts/read-seventh-symbols/lesson.md)
21. [Melody and chord symbols have different jobs](concepts/read-lead-sheets/lesson.md)
22. [Numbers preserve chords through a key change](concepts/read-number-charts/lesson.md)
23. [Read pitch, onset and length in a piano roll](concepts/read-piano-roll/lesson.md)
24. [Tab and chord grids encode physical positions](concepts/read-tab-grids/lesson.md)
25. [Written and sounding pitch can differ](concepts/read-written-sounding/lesson.md)

</details>

<details>
<summary>06 Sound · 25 cards</summary>

1. [Frequency and pitch](concepts/sound-frequency/lesson.md)
2. [Level is not perceived loudness](concepts/sound-level-loudness/lesson.md)
3. [Harmonics and partials](concepts/sound-harmonic-series/lesson.md)
4. [An implied fundamental](concepts/sound-missing-fundamental/lesson.md)
5. [Timbre has a time dimension](concepts/sound-timbre/lesson.md)
6. [Waveform shape and spectrum](concepts/sound-waveforms/lesson.md)
7. [Envelope stages do different jobs](concepts/sound-envelope/lesson.md)
8. [Choose a filter by what passes](concepts/sound-filter-types/lesson.md)
9. [Resonance emphasizes the boundary](concepts/sound-filter-resonance/lesson.md)
10. [Adding and subtracting partials](concepts/sound-building-spectra/lesson.md)
11. [Audio-rate modulation creates sidebands](concepts/sound-fm/lesson.md)
12. [A modulation destination matters](concepts/sound-lfo/lesson.md)
13. [Sample speed links pitch and duration](concepts/sound-sample-playback/lesson.md)
14. [Sampling rate and bit depth](concepts/sound-digital-resolution/lesson.md)
15. [Polarity is not every phase shift](concepts/sound-phase/lesson.md)
16. [Close frequencies beat](concepts/sound-beating/lesson.md)
17. [EQ changes overlapping spectra](concepts/sound-eq-masking/lesson.md)
18. [Headroom belongs at each stage](concepts/sound-headroom/lesson.md)
19. [Compression reacts to level](concepts/sound-compression/lesson.md)
20. [Compressor timing shapes transients](concepts/sound-compressor-timing/lesson.md)
21. [Detector and processed signal can differ](concepts/sound-sidechain/lesson.md)
22. [Distortion creates new spectral content](concepts/sound-distortion/lesson.md)
23. [Delay time and feedback](concepts/sound-delay/lesson.md)
24. [Reverb and distance cues](concepts/sound-reverb-depth/lesson.md)
25. [Stereo position and width](concepts/sound-stereo-space/lesson.md)

</details>

<details>
<summary>07 Styles and Traditions · 20 cards</summary>

1. [Independent voices in a convention](concepts/style-classical-voices/lesson.md)
2. [Cadential patterns have a context](concepts/style-classical-cadence/lesson.md)
3. [A seventh chord can be home](concepts/style-blues-function/lesson.md)
4. [Blues pitch is more than a scale list](concepts/style-blues-inflection/lesson.md)
5. [Modal rock need not imply dominant function](concepts/style-rock-modes/lesson.md)
6. [A riff can carry the structure](concepts/style-riff-texture/lesson.md)
7. [A loop and its center are different questions](concepts/style-pop-loops/lesson.md)
8. [A ii–V points to a local target](concepts/style-jazz-targets/lesson.md)
9. [Guide tones can carry chord identity](concepts/style-jazz-guide-tones/lesson.md)
10. [Tensions depend on voicing and treatment](concepts/style-jazz-tensions/lesson.md)
11. [A modal vamp shifts the source of motion](concepts/style-modal-improvisation/lesson.md)
12. [Sound change can shape a section](concepts/style-electronic-development/lesson.md)
13. [Recorded sound can become material](concepts/style-recorded-material/lesson.md)
14. [A shared timeline is more than a beat count](concepts/style-clave-alignment/lesson.md)
15. [Unequal groups can share an even pulse](concepts/style-additive-grouping/lesson.md)
16. [A raga is more than a note inventory](concepts/style-raga-framework/lesson.md)
17. [A cycle is more than its beat total](concepts/style-tala-cycle/lesson.md)
18. [Maqam needs a melodic path](concepts/style-maqam-path/lesson.md)
19. [An ensemble can define its own tuning](concepts/style-gamelan-context/lesson.md)
20. [A transcription preserves selected features](concepts/style-notation-limits/lesson.md)

</details>
