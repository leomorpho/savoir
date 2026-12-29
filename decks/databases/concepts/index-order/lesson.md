# The order of columns in an index

**An index on several columns is sorted by the first, then by the second within it. It narrows a search well only from the left.**

## Like a phone book

A phone book is sorted by surname, then by first name. Finding everyone with one surname is quick. Finding one surname and first name is quicker still. Finding everyone with one first name means leafing through the whole book, because those people are scattered under every surname.

An index on columns (A, B) behaves the same way. It serves searches on A, and on A with B. It is usually of little help for B alone.

## Ranges

An **equality** test asks for one exact value. A **range** test asks for everything between two points, such as "after Monday".

After the first column tested by a range, later columns narrow little: within a stretch of many values, their matches are spread all through it. So put columns tested for equality first, and the range column after them.

## Choosing

Choose the order from the searches you really run. An index on (B, A) is a different index from one on (A, B), though both hold the same data.


![Index entries stand like books in sorted order, with the wanted ones in front. Change the column order and the search, and see whether the reader takes one neighbouring run or walks the whole shelf.](lab:trace)

## In PostgreSQL

In a B-tree index, equality tests on the leading columns, plus a range on the next one, limit how much is scanned. Since version 18, a "skip scan" can also help when a skipped leading column has few distinct values.
