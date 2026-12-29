# Find candidates, then verify the answer

**An index narrows the candidates; the application must still enforce the actual query meaning.** Boundaries and derived copies are common sources of missing or wrong results.

## Spatial and text candidates

A location prefix groups nearby coordinates into cells, but nearby points can lie on opposite cell boundaries. Search neighbouring cells that overlap the requested area, then compute the actual distance. An adaptive tree uses smaller regions in dense areas and larger ones in sparse areas to avoid an uneven fixed-grid workload.

A text index maps terms to lists of matching documents. An AND query intersects those lists rather than scanning every document. Ranking then applies scoring rules; local shard statistics can make independently computed scores hard to compare.

## The index is a copy

Newly committed source data may not be searchable until an index refresh or ingestion step. Define whether search may lag and how a user finds a just-created record when freshness matters.

An efficient index is only correct relative to its coverage, update process and final predicate. Test cell edges, missing updates and skew rather than only points comfortably inside a region.
