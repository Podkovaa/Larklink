# Agent Permission Matrix

> Nguồn: `CLAUDE.md` §3. Ma trận này là **source of truth** cho quyền của từng agent.

## Matrix

| Agent | Read | Write | Execute | Approve | Release |
|---|---|---|---|---|---|
| **R&D** | Research | Research | No | No | No |
| **Quant** | Data / Research | Quant | Backtest | No | No |
| **Product** | Research / Quant | Product | No | No | No |
| **Engineering** | Product | Code | Dev | No | No |
| **QA** | Code / Product | QA | Test | QA | No |
| **Risk** | Quant / Data | Risk | Simulation | Risk | No |
| **Security** | Code / Infra | Security | Security test | Security | No |
| **Legal** | Product / Market | Compliance | Research | Legal | No |
| **Founder** | All | All | All | All | **YES** |

## Quy tắc

1. **`Release` chỉ có Founder = YES.** Không agent nào tự release.
2. **`Approve`** của từng agent chỉ giới hạn trong domain của nó (vd: Risk approve → Risk gate; Legal approve → compliance PASS; Security approve → security gate). Không agent approve domain khác.
3. **`Execute`** chỉ là chạy tool/test/simulation/backtest — KHÔNG phải production deploy, KHÔNG phải place order.
4. **Engineering `Execute = Dev`** — chỉ môi trường dev/staging, không production.

## Ghi chú gate

- Gate B (Beta) và Gate C (Release) cần **đủ** Approve của Risk + Security + Legal trước khi tới Founder.
- Legal `BLOCK` không thể bị override nếu thiếu documented qualified legal review.
