# Find candidates, then verify the answer

**An index only narrows down the candidates.** Search every place a match can be, then check each candidate against the real condition.

## Cells on a map

A location index cuts the map into cells and finds everything in a cell fast. You want cafés within a short walk, and you stand near the edge of your cell.

![Change Search between your own cell and both cells, and see whether the café across the line is found.](lab:map)

Two places can be metres apart and still lie in different cells. So search every cell that the circle touches, then measure the real distance. Dense areas can use smaller cells, so that no cell holds too much.

## Text search

A text index keeps, for each word, a list of documents that contain it. For a query with two words joined by AND, keep only documents on both lists. Ranking comes after that. Scores computed on separate parts of an index can be hard to compare.

## The index is a copy

A record can be saved and still not be searchable for a moment, until the index takes it in. Decide whether that delay is acceptable, and how users find something they just created. Test cell edges, missed updates and crowded cells.
