# Tenant authority

**Check what the caller may do with this particular record.** Authentication tells you who signed in. Authorisation decides whether that person can read an invoice or edit a field.

## Whose rights count?

A tenant is a customer whose data a service keeps separate from other customers. Oak and Elm share a billing service. Its clerk can read both invoices. Watch which owner field the rule compares for a reader who works only for Oak.

![Change whose rights are compared with each invoice’s owner. Matching rows move into the response.](lab:export)

The clerk needs broad access to do its work. It must still check the caller’s rights on every invoice it releases.

## Where to check

Get the caller’s tenant and permissions from trusted identity and policy records. A tenant name in a request is just a claim. List which fields a user may change so a profile edit cannot grant a new role.

In shared storage, use tenant-specific credentials or database rules where possible. Check every route to the data, including background jobs and exports.

Giving each tenant separate storage can improve isolation at extra cost. Some systems use both layouts. Even a dedicated store still needs rules about who may edit or read each record.
