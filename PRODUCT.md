# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS, and JavaScript without a build step (Founder decision, 27 November 2026). Open directly in a browser for the local-first workflow (QĐ-09). Connect INT-01 via `fetch` without rewriting the interface.

## Users

**Primary · Larklink operator.** The Founder or operator receives requests, validates feeds, reads run evidence, handles exceptions, exports reports, and reconciles fees. Long work sessions require quick status scanning and actions within the workspace.

**Secondary · Client staging engineer.** Engineers at prospective clients such as prospective clients, prospective clients, and prospective clients receive the feed-policy endpoint and report. They need to explain to stakeholders why the price was accepted or withheld. The workspace and client deliverables use English.

## Product Purpose

Larklink is an independent Chainlink integration and support service for Web3, finance, and RWA clients. It helps validate and integrate Data Feeds, Proof of Reserve, and CRE with a limited budget. The pilot covers one full service transaction through the API (QĐ-05), from intake through policy checks on source, decimals, and freshness, the five CORE-02 outcomes with evidence, generated reports, and fee reconciliation. Success requires a client to call the API, use a result in a real flow, repeat the process without manual rework, and reconcile a paid order end to end.

## Positioning

Verify Chainlink feed behavior against a client-approved policy. Deliver a reusable endpoint and reproducible evidence showing why a price was accepted or withheld. Describe Larklink as an independent service. Partnership, audit, and collateral claims require supporting evidence and approval.

## Operating Context

- The local system is authoritative. The Site is for demonstration (QĐ-09). The pilot runs in client staging and covers feed reads and CRE simulation.
- Link runs, evidence, and deliveries by function and request IDs (CORE/DF/PLT/INT/R/GR/QĐ) under the lineage rules.
- Set `maxAgeSec = min(heartbeat + grace, business limit)`.
- Same client, idempotency key, and payload return the same run ID (PLT-02). Fees attach to the order.
- Retain technical records for 90 days and backups for the following 30 days (CORE-05). Respond within three business days (QĐ-09).
- Pilot DF references **115 USDT** (about VND 3,000,000, QĐ-10). Collect VND bank transfers while R-02 is pending (QĐ-06).

## Capabilities and Constraints

- INT-01 accepts client requests with request and policy IDs and a client key. PLT-04 checks source, decimals, and freshness. PLT-02 stores runs and idempotency. PLT-03 captures chain, feed, round, block, times, and hash and generates reports and Ops views. INT-03 reconciles fees manually. On-chain writes, automatic billing, and production deployment require separate Founder decisions.
- Verify stale data, RPC failure, and configuration mismatch through the API using the specified status mapping.
- Keep client payloads, credentials, and wallet private keys and seed phrases outside Git. Only public collection addresses may be disclosed. [Security boundary](governance/SECURITY_BOUNDARY.md)
- Client commercial data, performance benchmarks, multi-RPC (INT-02 after pilot), and USDT/LINK terms (R-02 pending) remain open.

## Brand Commitments

- Use **Larklink** and **Independent Chainlink Integration & Support**. Use partner or agent titles only with written permission.
- The Founder approves releases and any statements about collateralization, audit, release authority, or partnerships.
- Identify demo data as simulated in the UI.

## Evidence on Hand

- [Baseline runtime](products/larklink/baseline/larklink-local.mjs) with SHA-256 `b75269ed03154fed229fbd83203b63bc0b33aa26a8012664f9cfeae76dc0550d`.
- The CORE-01/CORE-02/DF-01 specification, PLT-01–04 and INT-01–03 decomposition, and [30-day deployment plan](products/DEPLOYMENT_PLAN.md).
- Demo and evidence feeds are ETH/USD proxy `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419` and WBTC PoR `0xa81FE04086865e63E12dD3776978E49DEEa2ea4e`.
- Actual clients, case studies, and revenue await evidence.

## Product Principles

1. Prioritize platform and integration. Each order leaves a reusable asset across client systems, Chainlink, or payment systems (QĐ-04).
2. Require reproducible evidence. Show stale data, read failures, and configuration mismatches accurately.
3. Apply least privilege. Keep client data out of Git and read feeds without on-chain writes during the pilot.
4. Use local records as the source of truth. The workspace presents run records (QĐ-09).
5. The Founder approves releases and commercial statements. Agents propose or execute assigned work and record traceable evidence.
