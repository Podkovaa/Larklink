# Larklink

Follow the [repository instructions](AGENTS.md), including the English-language requirement for project work and customer deliverables. The [Larklink system specification](docs/governance/LARKLINK_SYSTEM_SPEC.md) and the [deployment plan](docs/products/DEPLOYMENT_PLAN.md) govern current product work.

## Operating principles

1. The Founder decides product direction, budget, scope of customer data use, and release. Agents propose or perform assigned work and record evidence. See [Founder authority](docs/governance/FOUNDER_AUTHORITY.md).
2. Maintain a durable record of important implementation decisions. Link the specification, runs, QA results, and deliverable using the same function ID or request ID.
3. Keep reconciliation, calculation, and freshness rules testable. Surface the correct status when evidence is missing, data is stale, or a source is unreadable.
4. Apply least privilege and separate access to data by role. Keep credentials, sensitive documents, and customer data out of Git. See the [security boundary](docs/governance/SECURITY_BOUNDARY.md).
5. Deliver results within the scope tested. Describe Larklink as an independent Chainlink integration service. Claims involving collateralization, audits, release authority, or partnerships require evidence and Founder approval.
6. The Founder approves releases after reviewing acceptance results, resolved or documented exceptions, and security and compliance for the intended use.
