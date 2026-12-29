# Goroutines are not free capacity

**Cheap goroutines reduce scheduling cost; they do not remove limits on CPU, operating-system threads or network connections.**

## Three different waits

CPU work needs execution capacity. A network wait can park a goroutine while a poller watches the socket. A blocking system call may occupy an operating-system thread until the call returns.

The runtime can schedule other goroutines on other threads. That does not make thousands of blocked calls free. Measure thread count and downstream limits as well as goroutine count.

Preemption helps a busy goroutine give other goroutines turns. It does not make a shared-data race safe or cancel arbitrary work on demand.

## In Go

`GOMAXPROCS` limits how many threads execute Go code simultaneously; it does not cap the total number of OS threads. Network I/O commonly uses the runtime poller, while blocking ordinary file operations can occupy threads.

Connection reuse has its own capacity. A small HTTP per-host idle pool may discard surplus connections after a burst, forcing the next burst to dial again. Increase useful idle reuse only after considering server capacity and connection lifetime. More goroutines alone cannot fix that churn.
