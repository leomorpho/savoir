# Probabilities and decision costs

**A probability estimates what may happen. The action depends on the cost of being wrong.**

## How it works

A forecast is **calibrated** when events assigned similar probabilities occur at roughly that rate. Calibration is checked on representative held-out outcomes; a confident tone does not establish it.

## What to check

Proper scoring rules, including log loss and the Brier score, reward honest probabilities in expectation. A hard right/wrong score cannot distinguish a cautious mistake from unjustified certainty. Absolute error on binary probabilities is not a proper probability score: it favors committing to the more likely class instead of reporting its true chance.

For decisions with zero cost for correct choices, flag when the expected cost of a false alarm is less than the expected cost of a miss. Making missed positives more expensive lowers the appropriate threshold. One half is appropriate only for equal error costs under these assumptions.

Sampling changes calibration. Keeping all positives but randomly discarding most negatives makes positives appear more common. Probabilities calibrated to that training sample need population correction or calibration on representative data; ranking may survive even when probabilities do not.
