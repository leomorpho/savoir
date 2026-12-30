# Sample speed links pitch and duration

**Ordinary faster sample playback raises pitch and shortens duration together.**

## Work through the case

A sampler replays a recorded sound. With simple resampling, playing the stored waveform faster raises its frequencies and finishes it sooner. Playing slower lowers pitch and lengthens it. The recording itself need not change.

## Apply the distinction

Time-stretching and pitch-shifting algorithms can separate these controls, with possible artifacts. MIDI note messages instead describe performance instructions: changing the selected instrument can change the resulting audio even when the messages are identical.
