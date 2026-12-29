# Outbound boundary

**A server fetching a user-selected URL lends its network reach to that request.** Internal services and platform identity endpoints may trust that reach. Treat outbound connections as an authority boundary.

## The boundary

Prefer an allowlist of destinations required by the feature, along with restricted schemes, ports and methods. Enforce egress policy outside the application too. If the feature must fetch arbitrary public destinations, use a dedicated fetch service with no internal reach or workload secrets.

## Apply it

Checking a hostname once is insufficient if the eventual connection uses a different resolution or follows an unchecked redirect. Apply the destination policy to the actual connection and every redirect. A maintained networking component should handle connection details while preserving certificate and hostname verification.

Also bound response sizes, decompressed output, time and redirects. Destination safety does not imply resource safety. Log approved request metadata without recording credentials or sensitive URL parameters.
