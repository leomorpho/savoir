# Stopping cleanly

**Cancelling is a request, not a switch. The work stops when it notices, and it needs time to clean up.**

## What happens after "cancel"

The request has to reach the running code. That code sees it only at certain points, such as when it next waits or checks. A long calculation may not look for a while. A call already sent to another service carries on there.

So a step can still finish, and have its effect, **after** you cancelled. Check what happened.

![A worker holds a lock and gets a stop request after step 1. Change Between steps and watch whether it stops and frees the lock.](lab:flow)

## Let it clean up

Good code catches the request, releases what it holds, undoes what it must, and then stops. Protect that cleanup from being cut off.

Catching the request and carrying on is a bug: whoever asked is left waiting.

Killing the process skips all cleanup. Keep it for when asking has failed.

![The worker is set up to check and free its lock before stopping. Change How you stop it and see whether that code runs.](lab:stop)

## Shutting down a worker

A **worker** is a process that runs jobs. To restart it: stop taking new jobs, give running ones a limited time, then leave the rest to be run again elsewhere. That time must end before the machine is switched off.

## In Temporal

**Cancel** lets **workflow** code run cleanup. **Terminate** gives it no chance. A running **activity** (a step doing outside work) must heartbeat, sending "still here", to receive a cancellation.
