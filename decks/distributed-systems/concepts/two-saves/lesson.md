# Saving in two places

A program often has to change its database and also tell another system. **No ordinary step does both or neither, so save the message with the data, and send it afterwards.**

## The gap

Say an order is saved, then a message is sent through a **broker**, a service that passes messages on. A crash between the two leaves an order nobody hears about. Retrying the send does not help: the program that would retry is gone.

Send first, and the gap turns round: others hear about an order that was then never saved. Place an order, then tap the program to change what it writes first.

![Interactive model: a program saves an order and sends a message to a warehouse, and crashes between the two. You set the order of the steps, the crash, and whether the warehouse skips repeats.](lab:gap)

## The outbox

A **transaction** is a group of database changes that all happen or none do. In one transaction, save the order **and** a row saying "send this message". That table is the **outbox**.

A separate process, the **relay**, reads the unsent rows, sends them and marks them sent.

The relay can crash after sending and before marking. It will send again. So the message is **sooner or later** delivered, **possibly twice**, and receivers must cope with a repeat. Place an order, then tap the warehouse.

![Interactive model: the relay crashes after sending and before marking, so it sends again and the warehouse ships twice. A warehouse that skips repeats ships once.](lab:outbox)

## In Temporal

Saving a row and starting a workflow (a program that Temporal runs to the end) are also two saves. A relay can start it from an outbox row, with a **Workflow ID** built from the row. Only one open workflow can have a given ID, so a repeat does not start a second one while the first runs. After it has ended, settings decide whether the ID may be used again.
