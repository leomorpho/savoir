# Detection evidence

**An alert is evidence to investigate, not a verdict.** When incidents are rare, a small false-alarm rate can still produce mostly harmless alerts.

## Who is really behind an alert?

The detector is wrong about only a few ordinary events. Watch what lands in the alert tray as the number of ordinary events grows.

![Pick how busy the day is. Red is the one real incident, gold events only look odd, and grey events are ordinary.](lab:example)

The same error rate on more ordinary events makes more false alarms, while the number of real incidents stays the same.

Write down what a detection is for, which telemetry it needs and what it cannot see. A rule that cannot observe an event cannot show that it never happened. Make missing or late telemetry visible; do not read it as safety.

## Apply it

Version and review detection rules, and test them on both incidents and ordinary behaviour. Check them again after the logging pipeline changes, since field names and data quality differ between systems.

Linking related events can give stronger evidence than each event alone. The link needs a reason: a shared identity or resource and a plausible order matter more than closeness in time. Record what investigations found, so that tuning follows real usefulness and a workload the analysts can handle.
