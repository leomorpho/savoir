# Keep evidence for questions not yet known

**Retain enough contextual evidence to connect symptoms to causes.** Totals answer known questions. Event records keep details for questions found later.

## The requests that vanish

Requests from two app versions reach a server, and some never finish. Watch what each way of recording can tell you afterwards.

![Change Keep between Count, On finish and Each try. Requests reach a server and what is kept about them piles up below.](lab:keep)

A record written only on success leaves out the failed work. A wide event, one record with request, version, timing and outcome, lets you compare stuck and healthy requests without guessing the grouping in advance. Mind sensitive fields, volume and how long you keep them.

## The cost of detail

Metrics are cheap for repeated numerical questions, but adding up discards detail. A label per customer may create a separate series for each one and raise cost sharply. A counter that only grows is read as a change over time.

A trace connects the timed steps of one request across services.
