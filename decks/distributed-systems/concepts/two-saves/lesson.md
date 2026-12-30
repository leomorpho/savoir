# Saving in two places

A program may need to change its database and tell another system. A crash can split those steps. **Save a note to send with the data, then send the message.**

## The gap

Say an order is saved, then a message is sent through a **broker**, a service that passes messages on. A crash between the two leaves an order nobody hears about. Retrying the send does not help: the program that would retry is gone.

Send first, and others hear about an order that was never saved. What does the crash leave behind in each case?

![Change Program between Save first and Send first. It always crashes between the two steps. The warehouse ships for every message.](lab:gap)

## The outbox

A **transaction** is a group of database changes that all happen or none do. In one transaction, save the order **and** a row saying "send this message". That table is the **outbox**.

A separate process, the **relay**, reads the unsent rows, sends them and marks them sent.

The relay can crash after sending and before marking. It will send again. The message arrives **sooner or later**, **possibly twice**. How can the warehouse ship only once?

![The relay always crashes after sending but before marking the message sent. Change Repeats between Ship again and Skip and watch the parcels.](lab:outbox)

## In Temporal

Saving a row and starting a workflow (a program that Temporal runs to the end) are also two saves. A relay can start it from an outbox row, with a **Workflow ID** built from the row. Only one open workflow can have a given ID, so a repeat does not start a second one while the first runs. After it has ended, settings decide whether the ID may be used again.
