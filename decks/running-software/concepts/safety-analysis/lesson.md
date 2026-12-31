# Two of everything can still fail as one

**Look at how parts can fail together before you count spares or score risks.** Redundant parts that share one thing fail together when that thing fails.

## Spares and shared causes

Two pumps fill a fire tank, and either one is enough. Both are fed by one power line. Watch the water when one part breaks.

![Two pumps on one power line. Change which part breaks: a pump or the line.](lab:spare)

The spare pump covers a broken pump. It does nothing against the shared line, so that line is a **single point of failure**. A **fault tree** writes down which combinations of failures cause a loss. A **minimal cut set** is a smallest such combination: here the line alone is one.

Software can share too: two teams can write the same wrong requirement into two programs.

## Do not hide the worst case

A risk score multiplies ratings for severity, likelihood and detection. A rare catastrophe can then rank below a frequent nuisance. Review catastrophic outcomes on their own.

Voting between sensors trades errors: with two sensors, "either one stops the machine" catches more danger but stops it falsely more often. "Both must agree" does the reverse.

A backup that sleeps for months can be broken without anyone knowing. Test it on a schedule, through the whole chain.
