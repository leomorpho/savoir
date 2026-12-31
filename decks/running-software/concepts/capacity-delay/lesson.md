# Scale ahead of the limiting queue

**Scale from the resource that limits completed work, allowing for the full delay before capacity becomes useful.** A scaling decision is only the start.

## The delay

Autoscaling adds workers when load grows. Measuring, deciding, starting and getting ready all take time. Watch who is still waiting when the new worker arrives.

![Change Plan between Scale, Spare and Limit. Customers rush a counter, and a worker serves them in turns.](lab:rush)

A sudden burst can be over, or have done its damage, before new capacity is ready. So keep spare capacity, or refuse excess work on purpose.

## Pick the right signal

For queued work, backlog age and completion rate show whether workers keep up. A service waiting on external calls can show low CPU while its connections are used up.

Adding copies can also multiply connections to a shared database until it fails. Check downstream limits before raising the maximum, and wait before removing capacity again.
