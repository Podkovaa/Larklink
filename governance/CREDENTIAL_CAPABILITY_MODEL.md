# Credential & Capability Model

> **P0-H05.** Xác định AI TUYỆT ĐỐI không có exchange access / place_order. Làm rõ "ai được làm gì".
> Nguồn: `CLAUDE.md` §6 (Rule #7, #10, #11), `governance/SECURITY_BOUNDARY.md`.

## Bảng capability

| Hành động | AI Agent | Trading Core | Execution Service | Secret Manager | Founder |
|---|---|---|---|---|---|
| `request_signal` | ✅ | ✅ | — | — | — |
| `request_analysis` / `explanation` / `monitoring` | ✅ | — | — | — | — |
| `validate_signal` | — | ✅ | — | — | — |
| `validate_risk` | — | ✅ | — | — | — |
| `create_order` / `execute_order` | ❌ | — | ✅ | — | — |
| `cancel_order` | ❌ | — | ✅ | — | — |
| `reconcile_order` | — | — | ✅ | — | — |
| `access_credential` | ❌ | ❌ | (nhận qua Secret Manager) | ✅ | — |
| `change_risk_config` | ❌ | (theo quy tắc deterministic) | — | — | ✅ |
| `activate/deactivate kill_switch` | ❌ | — | — | — | ✅ |

## Kiến trúc credential

```
AI Agent ──request_signal──▶ Trading Core ──validate──▶ Execution Service ──▶ Secret Manager ──▶ Exchange
```

## Quy tắc bất biến

1. AI chỉ được: `request_signal`, `request_analysis`, `request_explanation`, `request_monitoring`.
2. AI KHÔNG BAO GIỜ: `place_order`, `cancel_order`, `read_credential`, `withdraw`, `transfer`.
3. Trading Core có: `validate_signal`, `validate_risk`.
4. Execution Service có: `create_order`, `execute_order`, `cancel_order`, `reconcile_order`.
5. Secret Manager cấp credential **CHỈ** cho Execution Service.
