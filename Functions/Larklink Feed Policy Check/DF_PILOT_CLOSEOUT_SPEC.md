# Feed Policy Check Pilot Closeout Specification

Version 0.2 · 4 December 2026 · Implementation handoff

This specification extends [CORE-01, CORE-02, and DF-01](CORE-01_CORE-02_DF-01_SPEC.md) for a complete Feed Policy Check order. It records the Founder's product decisions and defines what the implementation must demonstrate. It does not authorize paid orders, spending, or a public deployment.

## Token-first implementation decision

The Founder prioritizes a wallet-based order flow funded and paid entirely in tokens. Deliver the DF evidence handoff and implement local token checkout, notification routing, and a public testnet rehearsal before further VND development. Retain the VND requirements below for the deferred commercial path and keep existing VND regressions running. Public rehearsal and any real-token collection have separate release decisions under the [deployment plan](../../docs/products/DEPLOYMENT_PLAN.md).

## Decisions and operating boundaries

| Area | Decision |
| --- | --- |
| First service | Feed Policy Check for one customer, one staging flow, and one ETH/USD feed. Run the four AC-23 scenarios against the agreed policy. Use the existing Node.js runner and an approved RPC provider for on-demand reads. |
| Completion | Execute the agreed scenarios and deliver evidence the customer can verify. A documented application failure may satisfy a test milestone. The customer owns the application release decision. |
| Real pilot payments | Collect and reconcile VND bank transfers against accepted milestones under INT-03. Keep the signed service order and financial documents in approved storage. No paid intermediary or arbitration step in the small pilot workflow. |
| Testnet payments | Rehearse funding, signing, full settlement, cancellation, and refund with a sample ERC-20. Commit the signed scope at funding and the exact delivered artifact manifest at acceptance. The payer and operator both sign the final distribution. The operator submits it from MetaMask and pays testnet gas. |
| Notifications | Private Telegram for both parties, with email available to the customer. Send one reminder to the person still expected to sign before the deadline. Authenticated actions happen in Larklink and wallet confirmations happen in MetaMask. |
| Cancellation | Before the recorded start, the customer may cancel and receive a full refund of any deposit held. After start, use documented work and approved terms to calculate the split. Rehearse a 5% penalty on the value of the breached obligation only when a stated breach qualifies. |
| Orchestration | Use the existing Node.js and SQLite stack as the implementation default. n8n is optional and outside this handoff. Operating a blockchain node or Chainlink node, live CRE, production escrow, and automated real payments require separate scope decisions. |

The [deployment plan](../../docs/products/DEPLOYMENT_PLAN.md) governs commercial prerequisites and the Founder retains release authority. The VND lane and the testnet lane have distinct order modes, displays, stores or logical partitions, and reconciliation rules. Sample receipts and tokens carry no revenue value. A testnet failure must not block a VND order or update its balance.

## Service, evidence, and VND closeout

1. **Intake and agreement (CORE-01, CORE-02, CORE-04, DF-01).** Record the request ID, order ID, authorized parties, signed scope version, app build and staging flow, Ethereum feed and freshness policy, four scenario expectations, staging window, fee and tax references, milestone evidence, cancellation terms, and response deadlines. Use approved storage for source documents and private staging access. Store a stable reference in the operations record.
2. **Start and execution (CORE-02, DF-02, DF-03, PLT-02, PLT-04, INT-01).** The operator records the start before billable execution and before enabling the first AC-23 run. Record the actor, UTC timestamp and order version. The rehearsal requires a confirmed on-chain start before enabling its runner. Keep the normal scoped API key lifecycle, outcome statuses and idempotency. Attach the healthy price, stale price, RPC error, and configuration mismatch evidence to the request and run IDs. Route stale, missing, unreadable or mismatched input to the operator under CORE-06.
3. **Review and delivery (CORE-03, DF-04, PLT-03, AC-23).** Review the four rows with the customer engineer. Record actual behavior and a confirmer. A row with missing evidence remains `Not checked` and earns no scenario fee. Record a reason and follow-up. Full completion requires all four agreed scenarios to have reviewable evidence. Any scope exception requires a versioned agreement and its own reconciliation. Export English PDF, JSON, and the AC-23 appendix for the same version, and compute SHA-256 over each exported file and over the exact manifest bytes. Retain delivered bytes. A correction creates a new version and manifest and links back to the prior delivery.
4. **Collect and reconcile VND (INT-03).** Record the confirmed milestone, its evidence reference and the amount due in the restricted Finance ledger. Finance records the applicable quote and invoice references, credits received, and any approved refund using unique bank references. Keep expected, received, refunded and outstanding amounts distinguishable. Statements or evidence shared with the customer must disclose only the customer's order. Keep the existing receipt and closeout interfaces compatible with legacy orders. Link the delivered version or cancellation statement to the applicable milestone and receipt.
5. **Close (CORE-02, CORE-05, INT-03).** Confirm delivery or the approved cancellation outcome, reconcile outstanding payments or record an explicit open Finance exception, and revoke staging access at close or expiry. Preserve a trace from order to run, evidence, report version and settlement. Apply the agreed technical and Finance retention schedules separately.

### Milestones and cancellation

| Milestone | Share of agreed service fee | Evidence |
| --- | ---: | --- |
| Staging preparation | 20% | Approved staging configuration, usable scoped access and agreed test plan. The operator records completion and the customer confirms it before charging. |
| Each AC-23 scenario | 15% each | Agreed input and expectation, observed result, linked run, sanitized evidence and recorded confirmer. |
| Delivery | 20% | Approved, delivered PDF, JSON and appendix linked to the exact manifest and delivery record. |

Calculate each milestone once from the agreed fee base. Store VND as integer dong and tokens in integer smallest units. Round the preparation and scenario allocations down to whole units. Assign the remainder to delivery so the six allocations sum to the agreed service fee. Finance owns tax, invoice and cash treatment on real orders.

| Situation | Decision and evidence |
| --- | --- |
| Customer cancels before start | Charge zero and return any deposit in full. Keep the cancellation timestamp, actor and reason. Rehearsal contract permits the payer to reclaim the deposit from the funded, unstarted state. |
| Customer requests cancellation after start | Record an immutable cutoff, reason, and actor. Block new runs immediately and close any active run per AC-19. Count only milestones supported by work completed by the cutoff. Preserve later closeout evidence without adding a new charge. Present the milestone and fee calculation, refund, and required approvals to both parties. |
| Qualifying customer breach | The rehearsal may apply 5% to the agreed value of the specific breached obligation after any agreed cure period. The signed scope must identify the obligation and basis. Ordinary withdrawal or silence does not automatically create a penalty. Record the trigger, obligation reference, basis and calculated amount. Real VND penalty terms require Founder and applicable legal review before they can be offered. |
| Larklink fails its commitment | Charge only the usable portion the customer agrees to accept, with no penalty charged to the customer. Reconcile any excess already paid as a refund. |
| Disagreement or silence | Mark the outcome unresolved and notify the pending party. Keep work paused and preserve the evidence and calculation. On VND orders, Finance handles amounts the parties have agreed. On testnet, no release or refund runs automatically after start. Use test assets and a new sample order for a fresh scenario if the pending order cannot be resolved. |

For VND, compare confirmed amounts due with net cash received and record any balance due or refund approved. For the rehearsal, cap the combined work charge and applied penalty at the deposit. Show any reduction of the calculated penalty in the statement. A signed split has nonnegative amounts whose sum equals the deposit. In a fixture with 100 test tokens, preparation plus two completed cases earns 50 tokens. A documented breached obligation valued at 20 tokens produces a 1-token penalty. The signed split pays 51 to the operator and returns 49 to the payer.

## Telegram and email (CORE-02, CORE-05, CORE-06)

Enroll each recipient from their authenticated Larklink session. Use an expiring, single-use Telegram start token and confirm the chat binding in the authenticated session before sending order notices. Verify private chat membership, enforce the recipient's order role, and allow unlinking. Authenticate inbound bot updates and deduplicate them. Messages contain a safe order reference, action, displayed deadline when relevant, and an HTTPS link to Larklink. Keep reports, private data, credentials, signatures, and signing payloads out of notifications. Links require authentication and order authorization at the destination.

| Trigger | Recipient and action |
| --- | --- |
| Rehearsal order ready to fund | Customer opens the order and funds from the registered wallet. |
| Delivery ready for acceptance | Customer reviews the report. On testnet, they sign approval in MetaMask. On the VND lane, show the normal order acceptance action. |
| Customer has signed and operator signature is pending | Operator reviews the exact proposal and signs in MetaMask. |
| Both signatures recorded | Operator submits the settlement or post-start refund split in MetaMask. |
| Cancellation requested, split ready, or response overdue | Notify the other party of the request, then each party of their own pending approval. Show overdue or unresolved status in Ops. |
| Cash or token reconciliation confirmed | Both parties can open the receipt or reconciliation summary appropriate for their role and order. |

Persist notice intents in the same transaction as the local order state change and dispatch them after commit. Deduplicate by order, event, proposal or delivery version, recipient, and channel. Recheck eligibility on send and after restart. Retry transient failures with bounded backoff, account for provider rate limits, record provider acceptance separately from delivery state, and show failures in Ops. Customer email covers unlinked or undeliverable Telegram. Do not send both channels for each event by default. Allow one reminder per pending signer and valid proposal, nominally 24 hours before expiry. Skip it when the action has been satisfied, superseded, canceled, or expired. Use notification fixtures for automated runs and opted-in sample accounts for the rehearsal.

## Testnet escrow and MetaMask (CORE-02, CORE-03, CORE-05, INT-03)

The signed service agreement remains an off-chain record. At funding, bind the order to its exact signed scope hash, payer, operator, token, amount and timing terms. Use one configured sample ERC-20 and test network. Sepolia is the working target, subject to the deployment review. Reject the live payment lane, any unapproved chain, and any unapproved token or contract address in every write entry point.

- **Fund and start.** The payer approves only the amount needed and funds through MetaMask. Reconcile the receipt before showing the deposit as confirmed. The operator records the start on-chain. Before start, the payer may request the full refund through MetaMask. Start and pre-start refund are mutually exclusive on-chain. If the actions race, confirmed chain state determines whether the run can begin.
- **Freeze and propose a payout.** The operator prepares the full payout from the delivered artifact manifest or prepares the cancellation split from the frozen milestone statement. For a full payout, bind the exact delivery manifest hash. For a split, bind the cancellation statement hash, which references any delivered version and its manifest. Mark an active cancellation or revision in the on-chain order state before requesting replacement signatures. Use an on-chain proposal revision or nonce so a superseded approval cannot be used once invalidation is confirmed. Surface the confirmation gap in Ops and do not treat a pending invalidation as final.
- **Sign and submit.** Show the order, action, scope and evidence hashes, report or statement version, exact amounts, asset, chain, destination wallets and expiry in the authenticated mobile view. Both registered wallets sign the same EIP-712 typed payload in MetaMask, using a domain bound to chain and verifying contract. Bind the action, order, participants, asset, expected amounts, evidence reference, proposal revision and deadline in the signed data. Require a current proposal and both valid signatures before the operator's separate submission. No server or bot stores wallet seed phrases or signs for either party. Commitments on the chain contain hashes and opaque identifiers, not report data.
- **Verify and reconcile.** Check confirmed state, receipt status, contract, event, chain, token, opaque order ID, expected recipients and amounts. Verify token movement and record the resulting reconciliation before marking the order settled, canceled or partially refunded. A submission hash or wallet notification alone does not establish payment. If a response is lost or a transaction is replaced, reconcile the current chain state before prompting for another submission. Treat a rejected, reverted, unconfirmed or expired transaction as incomplete and make the remaining action visible.
- **Close only once.** The new contract permits one terminal outcome per order. A signed full release or post-start split uses only the payer and operator destinations. No intermediary, administrator bypass, or automatic post-start payout is in this rehearsal. The contract and UI must make an unresolved funded test order visible and allow the two parties to create a fresh valid proposal if both still consent. Permanent loss of one signer may leave test tokens locked. This limitation precludes treating the rehearsal as a production escrow design.

Keep `ReportRecorder` and the existing escrow deployment path intact. The current `RewardEscrow` fixes its proof hash at funding and allows a pending payer cancellation. An explicitly versioned rehearsal deployment must implement the new start gate and split. Keep contract version, ABI and deployment addresses traceable. [Current integration checklist](../../onchain/INTEGRATION_CHECKLIST.md) · [EIP-712](https://eips.ethereum.org/EIPS/eip-712) · [Telegram Bot API](https://core.telegram.org/bots/api)

## Configuration and sign-off

The implementation can use sample accounts, local Hardhat and fake notification providers without fixing deployment details. Before public testnet or customer setup, record the approved testnet and contract addresses, sample asset and spend cap, confirmation policy, notification identities, HTTPS origin, and operational owner. The proposed 24-hour reminder lead time, approval window, and any cure period must be configurable and captured in each signed order or rehearsal fixture. The commercial order template determines the actual VND invoicing schedule and any enforceable penalty.

Acceptance evidence and reviewer gates are in the [implementation plan](../../docs/products/DF_PILOT_CLOSEOUT_IMPLEMENTATION_PLAN.md). Apply the [security boundary](../../docs/governance/SECURITY_BOUNDARY.md), [Founder authority](../../docs/governance/FOUNDER_AUTHORITY.md), and [artifact lineage](../../docs/governance/ARTIFACT_LINEAGE.md).
