# Working in Larklink

Larklink is an independent Chainlink integration and support service. Read the [README](README.md), [system specification](docs/governance/LARKLINK_SYSTEM_SPEC.md), and [deployment plan](docs/products/DEPLOYMENT_PLAN.md) before changing scope or code. Use the function IDs in the [functional decomposition](Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) to link specifications, implementation, and acceptance evidence.

## Project language

- Use English for new and updated specifications, source comments, issues, PRs, runbooks, test descriptions, fixtures, and release notes.
- Use English for UI copy and accessibility labels, CLI help, human-readable API messages, templates, and customer deliverables, including PDF and JSON reports and the AC-23 appendix. Keep machine-readable keys, IDs, status codes, and interfaces stable.
- Author sample data and operator-entered report narrative in English. Preserve names, submitted source data, and original evidence verbatim. Keep released and delivered artifacts with their original bytes, hashes, IDs, and version history. Use a new version when issuing a translation of an existing deliverable.
- Verify English wording and layout for every new or changed customer export during acceptance. Include the generated PDF, JSON, and appendix wherever the function produces them.

## Scope and evidence

- The Founder determines scope, budget, and release. Agents may analyze, propose, implement, and test within the assigned scope.
- Start with CORE-01, CORE-02, and DF-01. Agree on inputs, outputs, exceptions, and acceptance scenarios before implementing a function.
- Use sample or anonymized data in the repository. Store credentials and actual customer records in approved storage. Record reviewed results by version and request ID.
- The pilot reads Ethereum feeds on demand. When a source fails or data is missing or stale, surface the corresponding status and route the case to the operator. Record CRE preparation, simulation results, and deployment status.
- Follow the [security boundary](docs/governance/SECURITY_BOUNDARY.md), [Founder authority](docs/governance/FOUNDER_AUTHORITY.md), and [artifact lineage](docs/governance/ARTIFACT_LINEAGE.md).
