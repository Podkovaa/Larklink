# Larklink System Specification

Larklink manages and delivers Chainlink integration services. It is the project, product, and service brand of One Person Company. This document defines the pilot scope for the Founder, operators, and engineers.

## Positioning

- **Brand.** Larklink. The project and customer materials use English. The tagline is **Independent Chainlink Integration & Support**.
- **Customers.** Web3 teams integrating feeds, finance teams with on-chain assets, real-world asset (RWA) teams using reserve feeds, and teams with an API source that want to evaluate a CRE workflow.
- **First offer.** Acceptance testing of one Chainlink Data Feed before launch. Larklink and the client's engineer test one staging flow and deliver a report with evidence for each scenario.
- **Pilot revenue.** Customers pay for agreed deliverables. Budget zero revenue from Chainlink rewards, grants, or commissions. Any official partner or reseller status requires Chainlink confirmation.

## Four services in one workflow

DF is the first offer after Founder approval. VAL is an add-on to DF. RES and CRE must meet the rehearsal criteria in the deployment plan before accepting orders.

| Code | Service | Pilot deliverable |
| --- | --- | --- |
| DF | Data Feed acceptance testing | Feed observations and a scenario-by-scenario report. Mark client application scenarios without access or evidence as Not checked. |
| VAL | Valuation report | Client-provided ETH balance, a fresh ETH/USD price, USD value, and observation timestamp. If a suitable price is unavailable, leave valuation empty and record the reason. |
| RES | RWA reserve feed monitoring | One on-demand Proof of Reserve observation with source, unit, update timestamp, and threshold result. A collateral sufficiency conclusion also requires the corresponding supply data. |
| CRE | Chainlink workflow simulation | Input record, test cases, CLI simulation results, and open issues. The prototype prepares the handoff record. |

The shared workflow follows **intake → validate inputs → execute the service → review evidence → deliver a report version**. The Founder may also operate the pilot and coordinate technical work. Clients confirm their intended use and supplied inputs.

## Pilot architecture

1. **Request records** hold the request ID, service, agreed input, owner, and status. One request can have multiple runs.
2. **Chainlink reads** are shared by DF, VAL, and RES. Start with Ethereum, one feed per scenario, and current data. Each observation records the chain ID, feed address, value and unit, feed update time, read time, and status.
3. **CRE coordination** collects inputs and hands them to the engineer. The initial version uses the CLI per request. The operator records simulation results with the request.
4. **Delivery** links the result, evidence, version, and reviewer. Successful reads, stale data, invalid data, and source failures have distinct statuses.

The coffee reconciliation demo illustrates the reserves workflow. Real warehouse integration requires agreement on the source, supporting documents, and authorized confirmer. Multi-client portals, background alerts, historical valuation, multiple networks, automated payments, and production CRE deployments are for post-pilot evaluation.

## Implementation references

- [Functional decomposition](../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) defines the CORE, DF, VAL, RES, and CRE function IDs.
- [Deployment plan](../products/DEPLOYMENT_PLAN.md) sets the sequence, acceptance goals, and VND 10,000,000 cap.
- [Product record](../products/larklink/README.md) describes what the prototype implements and where the source lives.
- [Growth direction](../products/GROWTH_DIRECTION.md) covers revenue channels, USDT/LINK payment options, and the post-pilot roadmap.
