# The growing generation cache

**Weights are shared across requests, but each growing conversation needs its own generation cache. Long contexts leave room for fewer simultaneous requests.**

## How it works

A causal decoder can reuse earlier **keys and values** because earlier token representations do not change when a later token arrives. Saving them avoids recomputing the whole prefix every step.

## What to check

The key-value cache stores vectors at each layer for each token. Its size grows roughly with sequence length, layer count, stored key-value heads, vector width and bytes per element. Sharing key-value heads among query heads reduces the stored vectors per token.

A fixed memory budget therefore supports fewer long sequences than short ones. Batching amortizes weight reads, but each sequence still reads its own cache; at long contexts, this traffic can dominate.

Allocating cache in small blocks on demand avoids reserving every request's maximum length up front. Some space remains unused in the last block, and metadata has a cost. Paging changes allocation efficiency, not the amount of key-value data each real token fundamentally needs.
