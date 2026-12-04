# Feed Policy Check Pilot Closeout Implementation Plan

Version 0.2 · 4 December 2026 · Agent handoff

Implement the [pilot closeout specification](../../Functions/Larklink%20Feed%20Policy%20Check/DF_PILOT_CLOSEOUT_SPEC.md) in reviewable phases. Start with the existing CORE-01, CORE-02 and DF-01 inputs and outputs. Use the [functional decomposition](../../Functions/Larklink%20Feed%20Policy%20Check/FUNCTIONAL_DECOMPOSITION.md) IDs in implementation, test names, and evidence.

The implementation agent owns code, tests, migration, runbooks and the evidence pack. Codex reviews the artifacts and recommends approval or changes. The Founder approves scope, spending, public testnet writes, paid-order opening and release. Record approval per gate. A phase review or a successful rehearsal does not grant release authority.

## Current priority

Close the Phase 0 evidence handoff, implement local token escrow and wallet checkout (Phase 3), integrate per-order notifications (Phase 2), and then rehearse the combined workflow on the approved public testnet (Phase 4). Phase 1 and the VND release work in Phase 5 are deferred. Continue running the existing VND acceptance as a compatibility check. Before a real-token release, the Founder must approve asset, chain, payment terms, missing-signer recovery, operational budgets and release evidence.

## Phase 0 · Confirm the baseline

**Functions** CORE-01, CORE-02, DF-01, INT-01, INT-03.

1. Obtain the starting commit and confirm the scope, inputs, outputs, exceptions and acceptance scenarios in the specification. Identify the existing request, report, receipt, operator and customer entry points. Confirm where the authenticated mobile order page fits and how customer access stays scoped.
2. Run the current main, CLI and on-chain suites. Check actual pass, fail and skip counts. The current `products/larklink/pilot/e2e.test.mjs` marks the full lifecycle test as skipped. `npm run test:attestation` imports that test. Diagnose why it was disabled, restore it or provide equivalent active coverage, and capture the tests executing their assertions. Historical evidence remains linked to the earlier build.
3. Define additive schema changes and a sample data set with separate VND and testnet order modes. Map technical and Finance stores, outbound notification events, wallet roles and chain receipts. Record the approval and rollback plan for schema changes. Use isolated stores and fake external services locally.

**Reviewer gate:** Traceable baseline, executable lifecycle test coverage, sample fixture, and agreement on implementation boundaries. Surface failures, skips, policy ambiguities, and legacy compatibility risks.

## Phase 1 · VND milestone and cancellation workflow

**Functions** CORE-02, CORE-03, CORE-05, CORE-06, DF-02–04, PLT-02–04, INT-01, INT-03, AC-19, AC-23.

1. Reuse existing order intake, staging access, request lifecycle, run records and report generation. Add versioned milestone and cancellation records linked to the signed scope. Enforce start, cutoff, and delivery rules in the backend even when a request is repeated or a cancellation races with a new run.
2. Add milestone calculation, evidence checks, review and confirmation. Track full, partial, and disputed closeout. Keep Finance-only cash records separate from technical SQLite. Record VND charges, credits and outflows as distinct entries. Keep existing CLI and API behavior for legacy orders. Verify a migration against a copy of old sample data and retain a pre-migration backup.
3. Record a VND reconciliation for both a full order and a cancellation. Run the four staging scenarios and regenerate the relevant report from the saved records. Verify English wording and layout of the delivered PDF, JSON and AC-23 appendix, hashes, version linkage, and key revocation.

**Reviewer gate:** Complete VND sample with accepted milestones, Finance evidence and unchanged legacy behavior. Review a before-start cancellation, a post-start partial cancellation, a cancellation during an active test, and a missing-evidence row.

## Phase 2 · Pilot notifications for both parties

**Functions** CORE-02, CORE-05, CORE-06.

1. Add authenticated order links and Telegram opt-in for customer and operator. Verify the linkage from chat start to confirmed private recipient, including expiry, recipient mismatch, and unlinking. Configure customer email fallback and mock both providers in automated tests.
2. Create durable send records as order states change. Implement retry, deduplication, one eligible signature reminder, suppression of obsolete notices and an operator view of failed sends.
3. Verify the first order's delivery, approval, cancellation, and confirmation notices on phone-sized views. Exercise the testnet signing notices locally as soon as the signature fixture exists. Capture sanitized screenshots and verify that links open only the intended authenticated order.

**Reviewer gate:** Both parties receive the correct event once in the normal path. Retry and ambiguous provider responses remain observable. Confirm customer email fallback and prove that enrollment and link access cannot expose another order. A notification records the event and action, while the order state controls authorization.

## Phase 3 · Local escrow and mobile signature integration

**Functions** CORE-02, CORE-03, CORE-05, INT-03.

1. Build a versioned Hardhat rehearsal contract with a configured mock token, confirmed start, pre-start payer refund, exact full payout, and signed post-start split. Keep current contract artifacts and recorder behavior intact. Record deployment and contract configuration in the sample evidence.
2. Add the authenticated mobile order and signing flow. Bind agreement hash at funding and the delivered manifest at acceptance. Record proposal revisions, expiry, and cancellation invalidation. Match typed data off-chain and on-chain. Use separate customer and operator wallets and separate UI actions for signature and transaction submission.
3. Add receipt and event reconciliation to the sample order. Verify wrong network, wallet, token, contract, expired approval, revision, retry, duplicate action and a missing signature. Leave disputed or unconfirmed orders open with the next action visible. Verify local application restart and reconciliation without submitting another financial action.

**Reviewer gate:** All local contract and backend scenarios execute. Verify boundary between the VND and testnet lanes, fund conservation, access controls, replay resistance, proposal replacement, final state exclusivity, and accurate mobile signing copy.

## Phase 4 · Public testnet rehearsal

**Functions** CORE-02, CORE-03, CORE-06, DF-03–04, INT-03, AC-23.

1. Obtain Founder approval for the chain, contract and token plan, sample wallet addresses, HTTPS origin, external services, and spend cap. Record build commit and manifest, contract version and ABI, deployments and verification configuration. Sample accounts and test assets are sufficient for this gate.
2. Run separate orders for full funding and settlement, pre-start full refund, and post-start cancellation with partial refund. Exercise the pending path for an absent signature with test tokens. Change proposal version and verify that the prior intent is invalid once the chain confirms the change.
3. Perform the signatures and submission using MetaMask Mobile on the supported device. Capture the incoming notification for each party, signing prompts, operator transaction submission, confirmed receipt and balance movements for both recipients. Document the tested operating system and wallet version. Confirm the customer email path with a controlled recipient.
4. Reconcile receipts and record amount, token, gas used, order and transaction references in the rehearsal store. Confirm all VND records remain independent. Retain sanitized evidence and estimate operating cost from actual rehearsal observations.

**Reviewer gate:** Independently reconcile every success case against the recorded chain and verify the report hashes. Check the pending case for accurate messaging and explicit limits. Approve the rehearsal evidence separately from any product or deployment release.

## Phase 5 · Readiness for the small VND pilot

**Functions** CORE-01–06, INT-01, INT-03, AC-23.

1. Review the commercial order template, signatories, quote, tax and invoice rules, evidence per milestone, cancellation handling, actual service deadlines, notification consent, and technical and Finance retention. Confirm the VND bank-transfer lane with Finance.
2. Rehearse private staging access, backup and restore, and operational fallback. For notification incidents, pause outbound sends while preserving order state. For rehearsal chain incidents, pause application write prompts and continue monitoring submitted transactions. A revert of the application build does not undo a transaction.
3. Have the Founder record the decision and opening date under the [deployment plan](DEPLOYMENT_PLAN.md). If approved, gather actual customer staging evidence and reconcile the signed order to the VND bank receipt. Retain the existing pilot evaluation measures.

**Reviewer gate:** Release recommendation based on evidence, issues, rollback and operating procedure. Testnet escrow remains a rehearsal. Future real escrow needs a separate design and decision, including recovery for a missing signer and commercial, legal, and security review.

## Acceptance matrix

| Scenario | References | Required evidence |
| --- | --- | --- |
| VND end to end | CORE-01–05, DF-01–04, INT-01, INT-03, AC-23 | Signed scope fixture, all four case runs, three delivered files, version hashes, milestone confirmations, VND ledger and receipt, key revocation. |
| Findings and missing evidence | CORE-03, CORE-06, AC-23 | Documented negative application outcome earns its fee when supported. A `Not checked` row earns zero and cannot silently complete the full order. |
| Cancel and reconcile VND | CORE-02, INT-03, AC-19 | Before-start and after-start examples, active-run cutoff, accepted-milestone total, signed cancellation reference, no penalty by default, any cash refund reference, and no duplicate fee. |
| Notifications and permissions | CORE-02, CORE-05, CORE-06 | Customer and operator Telegram, customer email fallback, one eligible reminder, no stale reminder, restart or retry evidence, and a denied cross-order request. |
| Full testnet settlement | CORE-02, CORE-03, INT-03 | Funding and start receipts, exact report manifest match, two wallet approvals, operator submission, confirmed payout, gas evidence and recipient balance change. |
| Testnet refunds | CORE-02, INT-03, AC-19 | Payer reclaim before start, then a separate post-start example of 100 deposited, 51 to operator and 49 to payer, with documented evidence and a 5% fixture penalty on the 20-token breached obligation. |
| Testnet pending and recovery | CORE-02, CORE-06, INT-03 | Absent or rejected signer, expired or superseded proposal, lost broadcast response, reverted or replaced transaction, and retry after restart. Verify no false paid state and no duplicate transfer. |
| Separation and compatibility | CORE-05, INT-01, INT-03 | Approvals and transactions do not change VND orders, public chain data contains no customer evidence, existing client API and ledger paths still pass, and prior artifacts keep original bytes and hashes. |

## Review package per phase

- Provide the commit, diff summary, phase scope and function IDs. Link the sample request and order IDs, run and delivery versions, and settlement or receipt IDs where applicable.
- Provide exact commands, tool versions, environment, exit status and pass/fail/skip counts. Start with `npm test`, `npm run test:cli`, `npm --prefix onchain test`, and `npm run test:attestation` where the phase touches those paths. Record fixture and dependency setup and new phase-specific commands in the applicable runbook.
- Include sanitized evidence, reproduction steps, configuration assumptions, data migration and rollback notes, and open defects. Store evidence under the existing dated QA convention using sample data. Keep real credentials and customer material in approved storage.
- Request reviewer sign-off before starting the dependent phase. A failed acceptance scenario, unresolved cross-order access, incorrect settlement, or missing traceability returns the affected phase to the implementation agent for correction. The Founder records any scope exception and the release decision.
