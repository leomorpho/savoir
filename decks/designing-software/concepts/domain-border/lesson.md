# The same word can mean different things

**Share a model only where its meaning and rules agree.** The same name can describe different things in different parts of a business.

## Draw the meaning boundary

A support customer may be a person with conversations. A billing customer may be the legal party responsible for invoices. Forcing both into one object creates optional fields and rules that apply only sometimes.

A bounded context is the area where one model and vocabulary have a clear meaning. Translate at its boundary. A legacy system's codes and inconsistent fields should be converted into your own concepts by an adapter, rather than becoming assumptions throughout your core.

## Sharing has a price

A shared kernel is a deliberately small piece of jointly owned model code. Its changes need coordination; sharing it does not make that cost vanish. Copying a representation is sometimes cheaper than sharing a policy that the teams need to evolve differently.

Within a context, identity is a modelling choice. An entity remains the same thing as its attributes change. A value is defined by its contents and can be replaced by another equal value. An address can be a value in checkout and a tracked entity in a property registry.
