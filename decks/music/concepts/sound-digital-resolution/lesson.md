# Sampling rate and bit depth

**Sample rate concerns time sampling; bit depth concerns amplitude resolution.**

## Work through the case

A digital signal records amplitude measurements at regular instants. Sample rate sets how many measurements occur each second. Bit depth sets how finely amplitude can be represented at each measurement. They solve different limits.

## Apply the distinction

Frequencies above half the sampling rate cannot be represented unambiguously without suitable band limiting. Anti-alias filtering removes them before sampling. More bit depth can reduce quantization error and improve usable dynamic range; it does not extend the Nyquist limit.
