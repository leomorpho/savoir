# Ask others before calling it dead

You send a message and hear nothing. **One observer cannot tell a dead machine from its own bad link to it, so ask a few others to try before deciding.**

## A second opinion

A reply from another machine shows the target is alive. Your path may be broken. Even if nobody gets a reply, the target may still be alive.

![Your link to the target is cut. There is no wait after two misses. Send the second probe on the same path or through a helper.](lab:link)

## Who checks whom

Everyone could check everyone. That gives each death many witnesses, but checking work grows far faster than the group.

Instead, each member checks one other, picked at random, every round. What it learns rides along in the ordinary messages it sends anyway, and each receiver passes it on. This is called **gossip**. News reaches everyone quickly, and each member's work stays about the same as the group grows.

The price: for a moment, members disagree about who is alive.

## Suspect first

A busy or briefly stalled machine also fails to answer. So mark it **suspected** first and spread that. If it hears this, it can object and stay. Only if no objection comes in time is it declared **dead**. This is not proof: a longer pause or network split can still cause a false removal.

![The target is frozen, and the second probe goes through the helper. Choose whether to remove the target now or give it time to wake and reply.](lab:frozen)

## In HashiCorp Consul

Consul manages membership with Serf, a gossip protocol. When a random probe gets no reply, a few other random members are asked to probe the same node. If all fail, it is marked **suspicious**, and it is considered dead if it does not dispute this in time.
