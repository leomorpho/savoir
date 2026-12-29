# Stopping cleanly

**Cancelling is a request, not a switch. The work stops when it notices, and it needs time to clean up.**

![A worker on its steps, a stop request and a call already sent. Change how you stop it and whether it checks, then run.](lab:flow)

## What happens after "cancel"

The request has to reach the running code. That code sees it only at certain points, such as when it next waits or checks. A long calculation may not look for a while. A call already sent to another service carries on there.

So a step can still finish, and have its effect, **after** you cancelled. Check what happened.

## Let it clean up

Good code catches the request, releases what it holds, undoes what it must, and then stops. Protect that cleanup from being cut off.

Catching the request and carrying on is a bug: whoever asked is left waiting.

Killing the process skips all cleanup. Keep it for when asking has failed.

## Shutting down a worker

A **worker** is a process that runs jobs. To restart it: stop taking new jobs, give running ones a limited time, then leave the rest to be run again elsewhere. That time must end before the machine is switched off.

## In Temporal

**Cancel** lets **workflow** code run cleanup. **Terminate** gives it no chance. A running **activity** (a step doing outside work) must heartbeat, sending "still here", to receive a cancellation.
