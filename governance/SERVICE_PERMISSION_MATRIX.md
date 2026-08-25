# Service Permission Matrix

> **P0-H01.** Tách **Service permission** khỏi **Agent permission** và **Tool permission**.
> Agent: [AGENT_PERMISSION_MATRIX.md](AGENT_PERMISSION_MATRIX.md) · Tool: [TOOL_PERMISSION_MATRIX.md](TOOL_PERMISSION_MATRIX.md) · Credential: [CREDENTIAL_CAPABILITY_MODEL.md](CREDENTIAL_CAPABILITY_MODEL.md).

## Vì sao cần tách 3 lớp

- **Agent permission** — AI Agent được làm gì (research / backtest / ...).
- **Tool permission** — agent được gọi tool nào.
- **Service permission** — service trong Trading Core được làm gì (place order / ...).

Nếu trộn 3 lớp → dễ privilege escalation (vd: quyền "deploy" của agent bị nhầm thành "place order" của service).

## Kiến trúc 3 lớp

```
             GOVERNANCE
                  │
        ┌─────────┴─────────┐
        │                   │
 Agent Permission    Service Permission
        │                   │
        ▼                   ▼
     AI Agent          Trading Service
                         │
                    Execution Service
                         │
                    Exchange Adapter
                         │
                       Exchange
```

## Matrix (Service layer)

| Service | Read | Write | Execute | Ghi chú |
|---|---|---|---|---|
| **Trading Service** (Trading Core) | market data, position state | signal/risk decisions | `validate_signal`, `validate_risk` | deterministic, owns truth & risk |
| **Execution Service** | order state | order requests | `create_order`, `cancel_order`, `reconcile_order` | DUY NHẤT nơi đặt/huỷ lệnh |
| **Secret Manager** | — | — | cấp credential cho Execution Service | ranh giới DUY NHẤT chứa secret |
| **Exchange Adapter** | — | — | gọi exchange (place/cancel) | chỉ Binance Spot ở Phase 1 |
| **Monitoring Service** | execution logs, position | — | `alert`, `reconcile` | input cho Review Loop |

## Quy tắc cứng

1. **AI Agent KHÔNG nằm trong service layer** — agent chỉ gọi approved tool/interface.
2. **Chỉ Execution Service** được `place_order` / `cancel_order` (qua Exchange Adapter).
3. **Chỉ Secret Manager** được chạm credential — cấp cho Execution Service, KHÔNG cấp cho AI.
4. **Trading Core (deterministic) owns truth & risk** — AI không bypass (Constitution Rule #2).
