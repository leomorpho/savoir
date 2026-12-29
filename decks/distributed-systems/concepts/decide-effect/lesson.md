# Decisions and effects

Code that is rebuilt by **replay** runs again from the start. **It must decide the same way every time, so anything that can change between two runs must come from the record.**

## More than dice

Random numbers are the obvious case. Many others hide:

- the clock: "if it is after noon"
- a setting or file that someone may edit
- a database or web service read directly
- the order of an unordered collection, such as a set
- which of two parallel things happens to finish first, if nothing records it

Each can differ on another day or machine. Then the code takes another branch, asks for other steps than the record holds, and the run cannot continue. It may work for months, until the first replay.

## Split the two jobs

Keep **decisions** in code that only looks at what has been recorded.

Put **effects**, everything that touches the outside world, in separate steps whose results are saved. The code then decides from the saved result.

For time and random numbers, use a replay-safe version that returns the recorded value.

![Two strips lie one behind the other. The back strip holds what the first run decided: the value it read and three commands in order. A worker repeats the program and fills the front strip. The value may come from the outside sign, which can have changed, or from the saved strip. The commands may come out in any order. Every place on the front strip that differs from the back strip turns red.](lab:trace)

## In Temporal

**Workflow** code decides and **activities** act: calls to the outside world go in activities, outside replay. For time and chance, the Python kit offers `workflow.now()` and `workflow.random()`.
