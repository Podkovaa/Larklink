# Larklink Artifact Lineage

Trace each deliverable to its request, runs, and evidence. Use function IDs across development records and request IDs across the client workflow.

| Record | Required traceability |
| --- | --- |
| Request | Request ID, service, agreed inputs, owner, status, and deadline |
| Run | Run ID, request ID, configuration or workflow version, source, observation time, operator, and status |
| Evidence | Source record or sanitized log reference, test input, expected outcome, and observed outcome |
| Report | Version, contributing runs and evidence, assessment scope, exceptions, reviewer, and delivery time |
| Release | Source or configuration version, QA evidence, remaining risks, Founder decision, and release time |

A request can have multiple runs. Link revisions and reruns to the delivered version and record the reason. Store sensitive records in approved storage. The repository holds internal documents, anonymized evidence, and approved references. [Evidence index](../artifacts/README.md)

## Replay a report by request ID

1. Open the report version. Retrieve its run ID, configuration version, and client-approved freshness policy.
2. Open the build manifest for the run. It records the repository, full commit, source path, build ID, SHA-256 of the executed package, Node.js and CLI versions, command, and environment. Keep the package or reproducible source in controlled storage. Verify the hash for each release.
3. For each call, record the method, sanitized parameters, chain ID, proxy, shared block number and hash, round ID, decimals, raw response or error, UTC observation time, and endpoint used. Use a versioned alias or safe hostname for the endpoint. Record each attempt if the RPC changes. Remove keys, sensitive query strings, headers, and secret-bearing paths. If a failure prevents identifying the block or round, record why those fields are empty.
4. Verify the package SHA-256 and replay the original record at its `observedAt`. Compare the raw and scaled price, age, conclusion, and rule version. A network replay requires a node with historical data and a matching block hash. A read at `latest` creates a new observation. For an RPC failure, replay the stored log or response to verify handling. Record the reviewer, result, and replay limitations.
5. Keep originals, manifests, and report references in an access-controlled evidence store for the CORE-05 retention period. If the source version or evidence is missing, mark the gap and exclude the run from the replay acceptance criterion.

Historical ZIP files, browser history, and demo images support the specific behavior they recorded. Reads before the manifest process lack the evidence required for full replay. [Verified demo source](../products/larklink/README.md)
