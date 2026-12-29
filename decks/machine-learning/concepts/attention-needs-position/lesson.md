# Attention needs position

**Attention selects information by content. It needs position information to distinguish the same pieces in different orders.**

## How it works

Each token's vector is projected into a **query**, **key** and **value**. A query is compared with keys to make scores. Normalized scores weight the values, whose weighted sum becomes an output. High attention is a routing weight, not proof that a statement is true.

## What to check

Without position information, rearranging tokens does not give ordinary self-attention an inherent sense of which came first. Position encodings or position-dependent operations supply that information. For next-token generation, a causal mask also prevents looking ahead.

A transformer block combines attention, a token-wise feed-forward network and shortcut connections that add a sublayer's input to its output. Attention mixes information between positions; the feed-forward part transforms each position's representation.

Dense attention compares pairs of positions, so the number of comparisons grows quadratically with context length. That is a compute cost, distinct from the usually linear growth of the cached keys and values used during generation.
