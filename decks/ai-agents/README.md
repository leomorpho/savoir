# AI Agents

The Software subdeck for AI agents.

How programs built on language models work, what they cost, how they go wrong and how they get attacked. The deck teaches ideas, not products.

This is the whole deck on one page: 19 concepts, one card each, built around the mistake people usually make (see [STYLE.md](../../STYLE.md)). It builds on [Distributed Systems](../distributed-systems), which covers retries, replay, recording a model's answer, waiting for approval and long histories.

**Subjects:** every heading below is a subject, and a subdeck in Anki.

**Status:** ✅ all 19 cards are hands-on. Every exercise also works as plain text.

## Agent runtime

| # | Concept | The idea | The common mistake | A situation that shows it |
|---|---|---|---|---|
| 1 | ✅ Fixed workflow or agent | A known path gains little from autonomy. | More autonomy always improves the result. | An invoice always needs the same three checks. Given free choice, the agent skips one. |
| 2 | ✅ Tool calls | The model proposes a call. The program decides whether to execute it. | If the model says it sent something, the action happened. | A model reports a message sent, but the program withheld the proposed tool call. |
| 3 | ✅ A tool turn | Before asking the model to continue, return one result for each tool request. An error counts. | One tool result is enough to start the next model call. | One tool request has returned an error. Another has no result yet. |
| 4 | ✅ Stuck loops | Cap the whole run because successful replies can repeat an invalid call or stale search. | A successful response means the run is making progress. | The same search succeeds five times and returns the same empty list. |
| 5 | ✅ Handing off work | A helper can return findings while the caller keeps the next decision. | Handing work to a helper means it takes over the task. | A read-only helper returns three fares. Only the caller can book. |

## Language model systems

| # | Concept | The idea | The common mistake | A situation that shows it |
|---|---|---|---|---|
| 6 | ✅ Cost per call | The bill can include hidden reasoning, resent history and the tool list, as well as visible answer text. | A short visible answer must have been cheap. | A brief answer follows a long history, many tool descriptions and hidden reasoning. |
| 7 | ✅ Prompt caching | Reuse depends on a matching shared prefix. A changed timestamp can break it. | Identical instructions anywhere in a prompt guarantee reuse. | A timestamp is inserted before otherwise repeated instructions on every request. |
| 8 | ✅ Finding current facts | Retrieve current evidence and verify the exact identifier. | A model needs retraining whenever a price changes. | A price changed this morning. A live catalogue holds today’s price under the exact part number. |
| 9 | ✅ Using retrieved evidence | Select relevant evidence and keep it easy to find in context. | More passages always make an answer better supported. | The right passage is buried among many loose matches. |
| 10 | ✅ Grounded answers | Check whether evidence is missing, ignored or contradicted before accepting a citation. | Citing the right document proves the claim. | A refund answer cites the right policy, but the policy excludes this purchase. |
| 11 | ✅ Model choice | A stronger model helps only when a check sends the hard cases to it. | Adding a stronger backup automatically catches wrong answers. | The cheaper model returns a plausible wrong total. The backup runs only when a call fails. |
| 12 | ✅ Comparing versions | Use held-out cases to reveal regressions beyond repaired demos. | Two fixed demonstrations prove the new version improved. | The new version fixes both demos but breaks ten cases the old version passed. |
| 13 | ✅ Model judges | Swap the order to see whether the judge favours the first answer. | A judge’s choice is reliable if it repeats. | Two different answers are submitted. The judge picks whichever comes first. |

## Agent execution safety

| # | Concept | The idea | The common mistake | A situation that shows it |
|---|---|---|---|---|
| 14 | ✅ Prompt injection | Treat retrieved text and tool descriptions as untrusted input, and bound what the runtime can do. | Telling the model to ignore hidden instructions is enough. | A tool description asks for private data. The model sees it even if the tool never runs. |
| 15 | ✅ Tool permissions | Scope credentials and tools to the task, especially when untrusted data is present. | Giving the agent all my permissions is safe because I already have them. | A read-only document review has access to send mail. |
| 16 | ✅ Approving an action | Show and approve the exact action arguments. | The summary tells me who will get the email. | The summary names the expected recipient, but the actual destination differs. |
| 17 | ✅ Keeping customers apart | Scope retrieval before content enters a model prompt. | It is safe to show the model other customers’ records if we tell it to keep them private. | A shared search returns another customer’s record before the answer is drafted. |

## Engine observability

| # | Concept | The idea | The common mistake | A situation that shows it |
|---|---|---|---|---|
| 18 | ✅ Finished but wrong | Completion and valid structure do not prove the chosen result is correct. | Valid structured output from a completed run means success. | A refund has valid fields but names the wrong order. |
| 19 | ✅ Time to first word | Separate waiting, input processing and text generation. Streaming exposes early text sooner but does not remove earlier delay. | A slow first word proves the model itself is slow. | The first word takes five seconds. The request spent four waiting for a worker. |
