# Invoice Template

**Invoice #:** {{invoice_number}}
**Date:** {{date}}

**Billed To:**
{{client_name}}
{{client_address}}
{{client_contact}}

---

## Description of Services
| Qty | Description | Unit Price (USD) | Total (USD) |
|---|---|---|---|
| 1 | Larklink Feed Policy Check Pilot – execution of full pilot (intake, sign, ready, 4 CLI checks, API client, report delivery) | {{pilot_price}} | {{pilot_price}} |
| 1 | Reward Claim (USDT) – reward for successful pilot completion (as per contract) | {{reward_amount}} USDT | {{reward_amount}} USDT |

**Subtotal (USD):** {{subtotal_usd}}

---
**Notes:**
- The reward transaction ID is **{{tx_id}}**.
- Payment was transferred on {{payment_date}}.
- All work is documented in `plugins/larklink/state.json` and `logs/command-log.json`.

---
**Signature:**

_______________________
{{your_name}}
{{your_company}}
{{your_contact}}
