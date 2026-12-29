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

![Numbered blocks compare original input with the value supplied during replay, then show iteration order and emitted commands. A live changed value changes its block; an unordered collection permutes the command sequence. Recording the input and using stable order make both sides agree despite a later outside-world change.](lab:trace)

## In Temporal

**Workflow** code decides and **activities** act: calls to the outside world go in activities, outside replay. For time and chance, the Python kit offers `workflow.now()` and `workflow.random()`.
