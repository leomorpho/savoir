# A bill follows its charging units

**Find the quantity that is charged before you change a resource.** A lower price per byte can still mean a higher total.

## How it works

Cold storage has a low rent, but charges for each file moved into it. The same data can be two big files or eight tiny ones. Watch the two bills.

![Change the files between two big ones and eight tiny ones. Both are moved to cold storage, and each move adds a coin to the new bill.](lab:fees)

Cold storage can also charge for reading back, for a minimum time kept and for extra space per file.

## What to check

- An idle machine that stays allocated still bills its full time. Stopping it when unused may save more than faster code.
- Functions usually charge per call and for memory multiplied by time, so more memory with a shorter run can cost the same.
- Traffic between zones, regions and the internet can be charged.
- Unused disk size, unused speed and old file versions are billed until removed.
- Compare the whole cost per finished piece of work. A total bill can rise while the cost per request falls.
