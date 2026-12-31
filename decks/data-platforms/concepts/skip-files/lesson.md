# Skipping files before a scan

**Group records so a common filter can rule out whole files.** The saving comes from data the reader can skip.

## A few days of orders

Each sheet below is an order, coloured by day, and every file notes its date range. Watch which files a Tuesday report opens.

![Change Split between Mixed, By buyer and By date. A reader rules out files by their date range and opens the rest.](lab:group)

When every file holds every day, no range rules one out, however tidy the grouping. One day per file lets the reader skip most.

## Watch the other queries

A customer's full history may still cross every day. A separate file for every customer every minute could create so many tiny files that listing and opening them dominates. Measure which files real queries open and how many bytes they read.
