# Skipping files before a scan

**Group records so a common filter can rule out whole files.** The saving comes from data the reader can skip.

## A month of orders

If every file contains every day, each file’s earliest and latest dates span the month. A reader looking for Tuesday must check them all. If each file contains one day and the dates are recorded in metadata, the reader can skip other days before opening them.

## Watch the other queries

A customer’s full history may still cross every day. Making a separate file for every customer every minute could create so many tiny files that listing and opening them dominates the work. Measure which files real queries open and how many bytes they read.
