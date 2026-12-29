# Copies that fail together

**A spare copy only helps if whatever breaks one does not also break the other.**

![Two copies on their racks and ground. Change where they are placed and how an update rolls out, then watch a bad update and a power cut hit them.](lab:flow)

## The false sum

If one server is down 1 day in 100, two seem to be both down 1 day in 10,000. That holds only if their failures have nothing to do with each other.

Copies often share something:

- the same power, network, rack or data centre
- the same software, with the same bug
- the same setting, pushed to all at once
- the same service they depend on, such as logins
- the same bad request, which crashes one copy, is retried, and crashes the next

## Separating them

Put copies in different places. Roll out changes to one first and watch. Ask of each pair: what single event takes both?

Also leave room. If each of two copies is busy enough that one cannot carry both loads, losing one still takes the service down. Spare room should be there already, because starting more during a failure may itself fail.
