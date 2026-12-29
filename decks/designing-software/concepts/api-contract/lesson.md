# Clients need a stable contract

**An API promises behaviour that clients can depend on, including failures and repeated requests.** Internal convenience is not a complete contract.

## Define the observable result

An idempotent operation has the same intended effect when repeated; it need not return the same status every time. Deleting an already absent resource can return a different response without creating another deletion. Operations that create new work need an explicit duplicate-handling rule.

Prevent stale replacement by making an update conditional on the version the client read. On conflict, the client must fetch and reconsider rather than overwrite blindly.

An implementation replacing another must accept at least the inputs the contract allowed and deliver at least its promised results. Stronger requirements on callers break substitution.

## Make failure usable

Expose stable machine-readable error codes; human descriptions can change or be translated. Tell throttled clients when to try again, while distinguishing a client quota from total overload.

Accept a defined input grammar. Silently accepting malformed quirks turns accidental behaviour into a compatibility obligation. Reject unsupported filters explicitly. Every query option adds load, authorization and long-term support obligations; arbitrary field selection also creates response combinations that must be secured, tested and cached correctly.
