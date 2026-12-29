# Fast queries, slow page

**A page can be slow although every query is fast, because it sends very many of them.** Fetch related rows together.

## The pattern

A page loads a list with one query. Then, for each item, it asks one more: the author of this post, the items of that order. A list of 200 makes 201 queries.

Each query costs a **round trip**: the request travels to the database, waits its turn and travels back. A few milliseconds, repeated hundreds of times in a row, becomes seconds.

## Why it hides

- No single query is slow, so a list of slow queries shows nothing.
- With five items in development it feels instant. It grows with the data.
- Code that loads related data on first use sends these queries without any visible loop of queries.

Count the queries and add up their time for one page view.

## The fix

Ask for everything at once. Either combine the tables in one query (a **join**), or fetch the list and then all its related rows in one second query. The number of queries then stays the same however long the list is.

![Orders sit at the left and the database at the right. Each horizontal request line is one real trip. Choose a separate lookup per order, a batch, or a join; compare the exact trip counts for the list size.](lab:main)

## In Django

`select_related` uses a join to bring in a single related object, through a foreign key or one-to-one link. `prefetch_related` runs a separate query per relationship and combines the results in Python, which also covers many related objects.
