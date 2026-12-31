# The same word can mean different things

**Share a model only where its meaning and rules agree.** The same word, such as customer, can name different things in different parts of a business.

## Draw the meaning border

For Support, a customer is a person with conversations. For Billing, it is the legal party that pays. Watch what a new Billing rule does.

![Billing adds a required tax number. Change whether the teams share one customer record or each have their own.](lab:customer)

One record for both spreads rules that fit only one team. A **bounded context** is the area where one model and its words have a clear meaning. At its border an adapter translates, for example the odd status codes of an old system, so they do not spread into your own code.

## Sharing has a price

A **shared kernel** is a small model that two teams own together. Every change needs coordination. A copy avoids that, but copies can drift when the rule really must be the same.

Within one context you choose identity. An **entity** stays the same thing as its attributes change. A **value** is just its contents. An address is a value in checkout and an entity in a property register.
