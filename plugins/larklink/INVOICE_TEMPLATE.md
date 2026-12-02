# DF Invoicing and Reconciliation Worksheet

Finance uses this internal worksheet to reconcile a service order and prepare invoicing records. Keep anonymized examples in Git and store completed worksheets in the restricted finance store. [Accounting checklist](../../artifacts/legal/2026-12-01_LARKLINK_DF_ACCOUNTANT_CHECKLIST.md)

| Field | Value |
| --- | --- |
| Order ID | {{order_id}} |
| Technical request ID | {{request_id}} |
| Buyer and seller | {{buyer_entity}} / {{seller_entity}} |
| Service | DF service for one ETH/USD feed and one staging flow, with an AC-23 matrix and PDF/JSON report |
| Quote and exchange rate | {{quote_ref}} · Reference fee of 115 USDT |
| Fee before tax | {{base_vnd}} VND |
| Tax | {{tax_vnd}} VND |
| Total amount due | {{expected_vnd}} VND |
| Invoice reference | {{invoice_ref}} |
| Delivered report version | {{report_version}} · {{report_sha256}} |
| Payment method | VND bank transfer |
| Bank receipt references | {{bank_refs}} |
| Total amount received | {{received_vnd}} VND |
| Receipts ledger status | {{reconciliation_status}} |
| Confirmed by and timestamp (UTC) | {{finance_actor}} · {{confirmed_at}} |

Use the credit amount and timestamp recorded by the bank. Apply the access permissions for the technical and finance stores to each record.
