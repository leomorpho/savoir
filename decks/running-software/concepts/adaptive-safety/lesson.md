# Correct parts can still be unsafe together

**Safety depends on interactions, feedback and safety margins, not only on each part being correct.** A controller can act correctly on a reading that is already old.

## Acting on old news

A person fills a tank and stops when the gauge shows the line. The sensor, the person and the tap all do their job. Watch the tank when the gauge is one pour behind.

![A person fills a tank from a gauge in big pours. Change whether the gauge is up to date or one pour old.](lab:lag)

With the old reading the person pours after the line is already reached, and the tank overflows. Smaller steps, a fresher reading or more spare room would each absorb the delay. So ask which actions are unsafe, under which conditions, and which feedback or limits prevent them.

## Margins wear away

Work often goes on around a known fault, with people quietly making up for it. Success then makes the fault feel normal, though nobody decided to accept it. Cost and time pressure push practice towards the edge.

So keep spare capacity, clear ways to call for help, and a way to change your assumptions. In a review after an incident, ask why the action made sense at the time, not whom to blame. Before injecting faults on purpose, write down what normal looks like and what you expect to happen.
