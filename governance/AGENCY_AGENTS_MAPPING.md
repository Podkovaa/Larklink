# agency-agents Evaluation & Mapping

> `agency-agents/` (msitarzewski/agency-agents) là **reference library**, KHÔNG phải source of governance.
> Constitution của OPC cao hơn library.

## Nguyên tắc (CLAUDE.md §3)

```
agency-agents/  →  Candidate Agents  →  Evaluation  →  OPC Adapter  →  OPC Agent
```

**KHÔNG copy nguyên folder rồi gọi đó là OPC agent.** Mỗi agent của OPC phải qua OPC contract (5 file + permission matrix).

## Quy trình adopt

1. **Freeze OPC architecture trước** (department taxonomy + interface + permission đã chốt).
2. **Select** candidate trong `agency-agents/` theo domain cần.
3. **Evaluate** xem candidate có khớp OPC contract không.
4. **Adapt** vào OPC Department Interface (viết lại ROLE/INPUTS/OUTPUTS/PERMISSIONS theo chuẩn OPC).
5. **Register** vào `agents/REGISTRY.md` với Agent ID riêng (vd `SEC-001`).

## Mapping đề xuất (khi tới lúc build agent thật)

| OPC Agent | Candidate trong `agency-agents/` | Ghi chú |
|---|---|---|
| **Security** (`SEC-001`) | `security/*` (pentester, incident-responder, secops, secrets-credential-engineer, threat-intelligence) | adopt security-review |
| **Finance/Ops** (`FINOPS-001`) | `specialized/chief-financial-officer`, `finance/*`, `specialized/operations-manager` | Phase 2 |
| **Legal/Compliance** (`LEGAL-001`) | `specialized/data-privacy-officer`, `specialized/legal-compliance-checker` (nếu có) | chỉ làm research intelligence |
| **Sales** (`SALES-001`) | `sales/*`, `specialized/customer-success-manager` | Phase 2.5 |
| **Product** (`PRODUCT-001`) | `product/product-manager`, `specialized/pricing-analyst` | |
| **Media** (`MEDIA-001`) | `marketing/*`, `content-creator` (TikTok/YouTube/Shorts strategists) | Phase 3 |
| **QA** (`QA-001`) | `testing/test-automation-engineer`, `testing/reality-checker` | |
| **R&D** (`RND-001`) | `strategy/*`, trend/investment research | |

## Cần custom (không có trong library)

| OPC Agent | Vì sao custom |
|---|---|
| **Quant** (`QUANT-001`) | Trading-specific: backtest, walk-forward, Pine/quant logic |
| **Risk** (`RISK-001`) | Trading-specific: position sizing, drawdown, kill switch, fail-closed |
| **Engineering** (`ENG-001`) | TradingView/Binance integration, execution service |

## Trạng thái

- Local `agency-agents/` đang ở commit `783f6a7` (chưa merge upstream `ebe9c99`).
- Chỉ merge/selectively-adopt **sau khi Phase 0 freeze**. Không merge vào `main` lúc này.
