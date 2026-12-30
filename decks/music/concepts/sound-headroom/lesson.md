# Headroom belongs at each stage

**Leave headroom before a stage clips; lowering a later fader cannot undo earlier clipping.**

## Work through the case

A processor overloads and flattens peaks. The next output fader is reduced, so the final meter stays below its ceiling. The damaged waveform remains: the later fader scales the clipped signal rather than restoring the lost peaks.

## Apply the distinction

Check levels where overload can occur, including inputs to processors and outputs. In final digital delivery, reconstructed peaks between samples can exceed the sample peaks. A true-peak estimate addresses that separate issue; neither meter guarantees that every earlier stage stayed clean.
