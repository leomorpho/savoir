# Attention needs position

**Attention selects information by content. It needs position information to distinguish the same pieces in different orders.**

## How it works

Each token's vector is projected into a **query**, **key** and **value**. A query is compared with keys to make scores. Normalized scores weight the values, whose weighted sum becomes an output. High attention is a routing weight, not proof that a statement is true.

## The same words, swapped

This toy has no attention mask. Links show where one word looks; thickness shows how much it takes. Each bar shows the mix by word, with illustrative weights.

![Two sentences with the same words in opposite order, with links from one word and the mix it takes. Switch position tags on or off.](lab:demo)

Without position tags the mixes match; only their places change. Position tags let the links and mixes depend on order.

## What to check

With no position signal or mask, self-attention is permutation equivariant: reordering tokens just reorders their outputs. Position encodings or position-dependent operations supply that information. For next-token generation, a causal mask also prevents looking ahead.

A transformer block combines attention, a token-wise feed-forward network and shortcut connections that add a sublayer's input to its output. Attention mixes information between positions; the feed-forward part transforms each position's representation.

Dense attention compares pairs of positions, so the number of comparisons grows quadratically with context length. That is a compute cost, distinct from the usually linear growth of the cached keys and values used during generation.
