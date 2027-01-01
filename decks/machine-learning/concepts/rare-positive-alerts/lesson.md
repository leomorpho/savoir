# Rare positives and false alarms

**When the event is rare, a tiny fraction of the large negative class can produce more alerts than all the true positives.**

## How it works

A detector catches positives and raises false alarms on negatives. **Recall** is the fraction of actual positives caught. **Precision** is the fraction of alerts that really are positive. They answer different questions.

## One review queue

The detector catches every fault here. It also flags one in every hundred sound parts. Watch what reaches the inspector.

![Vary the number of faults among 300 sound parts. True and false alarms travel to the same review desk.](lab:demo)

With one fault, three of the four alerts waste a review. With five faults, most alerts are useful. The detector has not changed.

## What to check

A low false-positive rate divides false alarms by all actual negatives. That denominator can be enormous. A detector can have high recall and a low false-positive rate while still wasting most reviewers' time.

Evaluate precision and recall at the operating threshold, not only a ranking score such as area under the ROC curve. For rare events, a precision-recall view is often more informative about the alert queue.

Use realistic class prevalence in evaluation, or account for the sampling scheme. A test set enriched with positives can make precision look far better than production. Under a change only in class prevalence, with class-conditional behavior fixed, recall and false-positive rate remain stable while precision changes.
