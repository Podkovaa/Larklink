# Data Feed Acceptance Services Agreement

**Template v0.1 · 1 December 2026 · English translation of the Founder-approved template**

Complete the bracketed fields for each order. Review the contracting entities, invoicing, and tax with Finance. Consult legal counsel as needed on governing law and liability limits.

**Agreement number** · [Reference]

**Effective date** · [Date or condition for taking effect]

| Details | Party A · Client | Party B · Larklink service provider |
| --- | --- | --- |
| Legal name and registration or tax number | [As recorded in company records] | [As recorded in company records] |
| Address | [Address] | [Address] |
| Representative and authority to sign | [Name, title, and basis of authority] | [Name, title, and basis of authority] |
| Notices contact | [Role and email] | [Role and email] |

## 1. Services

Party B and Party A's engineer will perform one acceptance session for the Chainlink ETH/USD feed on Ethereum Mainnet in one staging flow. The parties agree on the application version, feed policy, connection window, and expected behavior in Schedule 1. The four scenarios cover a valid price, a stale price, an RPC error, and a configuration mismatch.

Party B will provide API calling instructions, access to the HTTPS endpoint for the agreed period, and a report with the **AC-23 matrix as an appendix**. The report records observed results, their supporting evidence, and follow-up actions. The parties must confirm in writing any expansion in feeds, flows, environments, support period, or sessions, including its effect on fees and timing.

## 2. Coordination, schedule, and support

Party A will assign an engineer, provide the required staging access and data-use permissions, agree on a freshness threshold, and confirm how failures will be reproduced in an isolated test session. Party B will configure the request, provide instructions, and issue a request-scoped key through the agreed secure channel. The parties will mark the request **Ready** after confirming input, access, and connection details.

Schedule 1 sets the test, report delivery, and access dates. If missing input or a third-party dependency interrupts the work, the contact records the cause, sends notice, and reconfirms the schedule. Party B will respond to support requests within **three business days** via [channel], according to [calendar and time zone]. The parties agree on remediation or retest timing for each case.

## 3. Acceptance and delivery

Schedule 1 sets the expected behavior for each scenario. Party B will record the API outcome separately from observed application behavior. The AC-23 matrix records the application version, run ID, evidence ID, sanitized logs or screenshots, result, and confirmer. The parties also verify that repeating a request returns the same run ID and that a new check using the same connection receives a separate run ID.

Within [number of business days] of receiving the report, Party A will confirm the results or provide feedback by scenario. Mark scenarios with unmet prerequisites or missing evidence as **Not checked**, with the reason, owner, and target date. Both parties record which work they accept and which work requires retesting. If a correction is required, Party B will issue a new version with a reference to the prior delivery and a reason for the revision. Record acceptance in [written acceptance record or other agreed written confirmation].

## 4. Fees, invoicing, and payment

The service fee before tax is **[amount] VND**. Applicable tax is **[tax type and amount confirmed by Finance]**. The total payable is **[amount] VND**. Party A pays by **VND bank transfer** to the account held by [confirmed payment recipient], following [milestone and due date] and using [order ID] as the payment reference. Schedule 1 records who pays bank charges.

Party B issues invoices and supporting documents at the milestones applicable to the order. The parties confirm adjustments or refunds in writing and process them with the associated documents. Party B reconciles the payment against the order ID and bank receipt.

## 5. Confidentiality, access, and retention

Both parties use the data and access granted solely for the scope in Section 1. Party A keeps the API key in its backend secret store and immediately informs Party B of suspected exposure. Party B scopes the key to the request, records its UTC expiry, and rotates or revokes the key under Schedule 1. Both parties remove credentials and out-of-scope data from shared logs and screenshots.

The parties keep nonpublic technical and commercial information and records confidential. Access is limited to authorized personnel who need it. Where disclosure is required under applicable rules, the disclosing party limits disclosure to the required scope and notifies the other party where permitted.

Party B retains technical records and exports for **90 days from the request's closure, cancellation, or rejection**. Backups containing deleted records expire within the **following 30 days**. Party B reapplies the deletion list when restoring from backup. Agreements, invoices, and payment documents follow their individual retention obligations. Schedule 1 identifies the deletion request contact and the handling of delivered copies.

## 6. Scope of conclusions and liability

Larklink records the behavior of [application version] with [feed and network] in [environment and UTC window]. Conclusions apply to scenarios supported by attached evidence. Scenarios without evidence are marked **Not checked**. Party A decides whether to release and is responsible for its operational use of the data. Both parties use the report and endpoint for the agreed purpose, scope, and period.

Both parties agree on remediation obligations, grounds for compensation, the liability limit of [amount or calculation], and any exceptions permitted under the governing law in Section 8.

## 7. Suspension, cancellation, and closeout

The party requesting suspension or cancellation gives written notice via the contract contact. Both parties record completed work, deliverable work, fees due or refundable, processing dates, and effects on invoicing. Upon closeout or cancellation, Party B finalizes the request status, revokes access on the agreed schedule, and applies the retention period in Section 5. Confidentiality, outstanding payment, and recordkeeping obligations continue under the relevant provisions.

## 8. Effectiveness and dispute resolution

This agreement takes effect as stated above. Both parties confirm changes to scope, schedule, fees, or data in writing with the approval of authorized representatives. The governing law is [law]. Both parties discuss disputes through their contract contacts for [period] before referring the dispute to [agreed authority or resolution mechanism].

| Party A | Party B |
| --- | --- |
| [Name, title, signature, and date] | [Name, title, signature, and date] |

## Schedule 1. Staging scope and connection details

| Item | Details confirmed by both parties |
| --- | --- |
| Order ID, request ID, and flow | [References, environment, backend version, and step that uses the price] |
| ETH/USD policy | [Chain ID, proxy, decimals, policy ID and version, metadata source, heartbeat, grace period, business limit, freshness threshold, and approver] |
| Connection and keys | [Private HTTPS connection reference, open and close dates in UTC, key expiry, issuer and revoker, timeout, and secret channel] |
| Schedule, contacts, and report | [Ready date, test schedule, delivery due date, response window, operator, recipient, and support channel] |
| Data scope | [Evidence use and retention permissions, approved stores, authorized users, retention and deletion contact, and handling of downloaded copies] |
| Four scenarios and acceptance | [AC-23 matrix version, intended application behavior, failure reproduction method, confirmer, and handling of unchecked scenarios] |
| Order terms | [Bank charges, payment milestones, rescheduling and cancellation, and any retest work] |

## Schedule 2. AC-23 appendix to the delivered report

Use the [AC-23 template](../../products/larklink/m3/AC-23_MATRIX.md) to record expectations before the session. Attach the completed and confirmed matrix version [version] to the delivered report and link it to the agreement number, request ID, and report version. Reference the configuration in the [staging handoff](../../products/larklink/m3/STAGING_HANDOFF.md).
