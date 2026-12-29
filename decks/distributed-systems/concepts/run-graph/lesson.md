# Running a graph

A job can be a **graph**: steps with arrows saying which needs which. **A step may start when everything it needs has finished, so track which steps have finished, not how many reports arrived.**

![Three branches, the join that keeps their reports and the gate to the next step. Change what the join keeps and the reports, then run.](lab:flow)

## Fan out, fan in

Several steps can start from one and run at the same time. That is **fan-out**. A later step that needs all of them is the **fan-in**: it waits for every one.

## Why counting reports fails

"Three branches, three reports, go" seems right. But a report can be delivered twice, when its sender was not sure it arrived. Then one branch counts for two, and the last step starts while another is still working.

Keep the **names** of finished branches. Hearing the same name again changes nothing.

## Finished is not only success

A branch can succeed, fail, or be **skipped** because its condition was not met. All three are over. The fan-in needs a rule saying what to do with each, or it can wait forever for a branch that will never run.

If steps can create new steps, set limits on how wide and deep the graph may grow.

## In Temporal

**Workflow** code can start several **activities** (steps doing outside work) at once and wait for all of them, in Python with `asyncio.gather()`.
