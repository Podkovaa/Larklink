# Accounting Confirmations for the First DF Order

**Template v0.1 · 1 December 2026 · English translation of the Founder-approved questions**

Larklink plans to validate one Chainlink Data Feed in staging and deliver an endpoint, report, and AC-23 matrix. The DF reference fee is approximately **115 USDT**. The order quote specifies VND and the client pays by **VND bank transfer**. Confirm treatment for the first client's domestic or overseas market.

## Founder inputs through restricted channels

- Registration, tax ID, address, signatory or authorization, and proposed receiving account.
- Client type, registration jurisdiction, invoicing details, place of service use, and bank-payment method. Collect enough to assess the order and use approved storage.
- Offer, contract template, endpoint, report, and AC-23 matrix. Identify expected dates for signing, delivery, acceptance, and payment. [Offer](../product/2026-12-01_LARKLINK_DF_OFFER_DRAFT.md) · [Contract](2026-12-01_LARKLINK_DF_CONTRACT_DRAFT.md)

## Written confirmations

| Topic | Questions | Required output |
| --- | --- | --- |
| Signing, invoicing, and collection entity | Which entity can take this order? What registration, business classification, delegation, or invoicing setup is needed and by when? How must names match on the agreement, invoice, and account? | Legal name, tax ID, signer, account, and actions before signing or receiving payment. |
| Service classification and tax | What treatment applies to staging acceptance and delivery of an endpoint for these parties? For foreign clients, what place-of-use, payment evidence, and withholding obligations apply? | Service description, basis, rate or calculation, pretax amount, and total by confirmed scenario. |
| Reference price and conversion | Where may 115 USDT be quoted? Which exchange rate source, time, and rounding rule apply? How do VND quotes, contracts, and invoices handle rate changes before confirmation? | Approved price wording, VND calculation, quote validity, and retained conversion source and time. |
| Invoices and acceptance records | When is the invoice issued for signing, prepayment, completion, or partial delivery? Which report or AC-23 fields and signatures are needed? What records cover adjustments, cancellation, refunds, or incorrect invoices? | Invoice milestones, both parties' required data, templates or checklists, correction handling, and owner. |
| Bank transfer and reconciliation | Can the selected client pay VND into the proposed account? Who pays bank fees? How are underpayment, overpayment, installment payment, and refunds recorded? What proves the amount received? | Transfer instructions and payment references, recognition date, statement reconciliation, and discrepancy handling. |
| Retention and access | How long must contracts, invoices, bank evidence, and acceptance records be kept? Which matrix or report sections belong with the financial record? | Separate retention schedule and authorized viewers and editors. Identify minimum records retained after CORE-05 deletion. |

Use these references to identify requirements for the entity and transaction date. [Decree 254/2026/NĐ-CP on electronic invoices and records](https://xaydungchinhsach.chinhphu.vn/toan-van-nghi-dinh-so-254-2026-nd-cp-ve-hoa-don-dien-tu-chung-tu-dien-tu-119260713164251972.htm) · [Consolidated VAT document 67/2026/VBHN-NĐ-BTC](https://vanban.chinhphu.vn/?classid=0&docid=220406&pageid=27160)

## Separate receipts ledger and delivery records

Attach AC-23 to the report. Keep the receipts ledger in separate restricted storage. Link the technical request, delivered report, and payment by order ID. Record one fee due per order and the associated runs. Reconcile the amount actually credited against bank evidence.

| Ledger fields | Content |
| --- | --- |
| References | Order ID, request ID, run or report reference, invoice ID, and bank receipt |
| Price and fee due | Reference fee, applicable conversion source and time, VND before tax, tax, and total due |
| Receipt | VND credited, bank credit date, fees or discrepancy where relevant, and reconciliation status |
| Access and retention | Recorder, reconciliation operator, authorized viewers, storage, and retention by document type |

Give the Founder the conclusion applicable to the order, contract changes, and actions due before signing, collection, or invoicing. Record confirmation date, confirmer, and reference. Keep conclusions, records, and bank details in restricted storage. USDT/LINK requests require the separate R-02 review. [R-02 questions](../../products/research/R-02_KETOAN_HOIDAP.md) · [DF deployment plan](../../products/DEPLOYMENT_PLAN.md)
