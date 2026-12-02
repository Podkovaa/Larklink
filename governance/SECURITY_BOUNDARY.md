# Larklink Security Boundary

## Data sources and access limits

- The pilot reads Ethereum feeds on demand using defined lookups. Send only the parameters needed to read the feed to public RPC providers. Keep client names, request records, valuation balances, private system addresses, and credentials within the approved boundary.
- The client API (INT-01) uses a separate key for each client. Request payloads include client data such as request IDs, policy IDs, and feed parameters. Store them in the approved request store. Remove client information from API logs before exporting evidence.
- Collection wallets (QĐ-08) may disclose the wallet address in sales material. Keep private keys and seed phrases out of Git and project messaging channels.
- Use sample or anonymized data in source and analysis files. Keep original client documents in approved storage. Grant only the access needed for the request. Verify viewing permissions before using a portal with multiple clients.
- CRE engineers receive API sources and access instructions within the scope approved by the client. Share credentials through the appropriate secret store. Remove tokens, sensitive headers, and client data before exporting evidence or logs.
- The pilot covers feed reads, the read-only client API (INT-01), and CRE simulation. On-chain writes, broader access, automated payments, and production deployment require separate decisions.

## Data and infrastructure failures

| Situation | Handling |
| --- | --- |
| RPC or feed is unreadable | Record the source error, retain the run record, and route it to review or an approved retry. |
| Feed is stale or the unit is wrong | Assign the appropriate status. Leave valuation empty or mark the threshold result undetermined. |
| Evidence is missing or the supply scope is unclear | Record the open question and route it to the operator before confirming collateral sufficiency. |
| A delivered result needs correction | Issue a new version, record the reason, and link the original delivery. |

Before granting client access or releasing a build, verify data separation, connection boundaries, failure scenarios, and delivery evidence traceability. [Founder authority](FOUNDER_AUTHORITY.md) · [Artifact lineage](ARTIFACT_LINEAGE.md)
