# P1 — Gap Analysis & Implementation Plan (2 projects)

> Ngày: 2026-08-26 · Tag: `opc-p1-plan-v0.1`
> Phạm vi: review OPC repo (FACTORY) + pj03/product-lab (LAB) → xác định thiếu gì, bổ sung gì cho kế hoạch triển khai tiếp theo.
> Input: `P1_POC_ARCHITECTURE_REVIEW.md` (P1-01) + `P1_PRODUCTIZATION_REVIEW.md` (P1-02) + Decision Log D9–D15.

---

## 1. Executive summary

Hai project đã **đủ nền để tiến Phase 1** nhưng chưa thể build product-grade ngay. Ưu tiên gồm 3 lớp:
1. **pj03 — đóng 4 red flag CRITICAL của P1-01** (reproducibility, fail-closed, versioning, risk wiring) trước khi build gì để bán.
2. **OPC — "kích hoạt" agent thật** (Legal đang chạy P1-03; Product/R&D cho P1-05) thay vì chỉ `planned`, và chuẩn hoá vài convention lệch.
3. **Liên kết 2 repo** bằng quy ước versioning + evidence flow.

---

## 2. Gaps — pj03 (`Podkovaa/product-lab`, LAB tier)

| # | Gap | Mức | Hành động | Liên quan |
|---|---|---|---|---|
| L1 | **Backtest không reproducible** (live data, universe trôi, không snapshot/artifact) | 🔴 | Build data/artifact pipeline: frozen kline dumps + fixed date range + hash(code+config+data) + persist kết quả vào DB/git | R12, G1 |
| L2 | **Strategy chưa thành module** (`strategies/trend_pyramid/` rỗng) | 🟠 | Tạo `strategy.py` versioned (D13), tách logic khỏi `agents/`+config | D13, #9 |
| L3 | **Fail-closed defaults** (`KillSwitchState` mặc định ALLOWED; breadth default 0.5) | 🔴 | Đảo default → phải explicit ALLOWED; error không nuốt thành 0.5 | R11 |
| L4 | **RiskEngine/KillSwitch chưa wire vào live path** | 🔴 | Wire `RiskEngine.evaluate_proposal` vào scan/signal; instantiate KillSwitch; Telegram alert | R2, D14 |
| L5 | **Kill switch chưa executable** (D14 đã chốt form, chưa build) | 🟠 | Build in-process gate + watchdog riêng + Telegram khi tới Execution | D14, R10 |
| L6 | **DB không persist gì** (không INSERT; schema có signals/trades/orders/journal) | 🟠 | Ghi decisions/signals/trades; thêm `schema_migrations` + artifact-version table | R12 |
| L7 | **Execution layer trống** (cần cho C3) | 🟡 | Chỉ build sau C1/C2 validate + đủ safety stack | C3 |
| L8 | **Monitoring/scheduler trống** | 🟡 | Scheduler jobs + Telegram alert khi có signal service (C2) | — |
| L9 | **LLM subprocess kế thừa full env** (`claude -p`) | 🟠 | Scrub secrets khỏi env của subprocess LLM | R7 hardening |
| L10 | **Không README, không CLAUDE.md riêng** | 🟠 | Thêm `README.md` + `CLAUDE.md` ngắn trỏ về OPC governance (LAB tier) | — |
| L11 | **CI + requirements unpinned (`>=`)** | 🟡 | Pin deps + CI chạy 96 tests | reproducibility |
| L12 | **`skills-lock.json` còn sót** (ghi hash skills đã purge) | 🟢 | Giữ làm bản ghi purge (D11) hoặc xoá — chờ Security review | D11 |
| L13 | **Env source lệch** (`execution.yaml` testnet vs `.env BINANCE_API_ENV`; main hardcode prod) | 🟠 | Chốt single source of truth; testnet default trước execution | P1-01 Q |

---

## 3. Gaps — OPC (`Podkovaa/opc`, FACTORY tier)

| # | Gap | Mức | Hành động |
|---|---|---|---|
| O1 | **Agent vẫn `planned`** — Legal chạy tay (subagent) chưa phải agent "sống" trong contract | 🟠 | Kích hoạt Legal-001 (đang dùng cho P1-03) + Product-001/R&D-001 cho P1-05; cập nhật registry → `active` |
| O2 | **Convention lệch:** `CLAUDE.md §8` ghi `compliance/*.md` nhưng `OUTPUTS.md` ghi `artifacts/legal/` | 🟢 | Chốt `artifacts/legal/` là canonical; ghi chú vào governance README (KHÔNG sửa Constitution ngầm) |
| O3 | **`OPC_MARKET_INTELLIGENCE/` deferred** (D6) | 🟡 | Tạo khi P1-04 (Distribution Discovery) cần case đầu tiên — đúng D5 |
| O4 | **`products/` chưa có product** (chỉ convention) | 🟡 | Tạo `<product-slug>/` (PRD/SKU/changelog) khi P1-05 chốt C1 |
| O5 | **`releases/`, `research/`, `validation/`, `risk/`, `compliance/` top-level** (CLAUDE §8) chưa tồn tại — đang dùng `artifacts/` | 🟢 | Thống nhất 1 spine (đề xuất giữ `artifacts/` cho evidence; `products/` cho source; `governance/` cho P1 decision) |

---

## 4. Liên kết 2 repo (thiếu)

| # | Gap | Hành động |
|---|---|---|
| X1 | Không có quy ước versioning liên kết LAB↔FACTORY | Release transaction phải map: `trend-pyramid v1.x` (pj03) ↔ SKU + `releases/<product>-<version>.md` (OPC) |
| X2 | Evidence flow chưa chuẩn hoá | pj03 sinh evidence (backtest snapshot) → OPC `artifacts/quant/` → Productization Review |
| X3 | pj03 thiếu tuyên bố governance | `CLAUDE.md`/README pj03 phải nói rõ: LAB tier, Constitution của OPC chi phối, kill-switch/risk invariant |

---

## 5. Kế hoạch triển khai đề xuất (sequencing)

### Ngay (đang chạy / tuần này)
1. ✅ P1-02 Productization Review (đã xong → `governance/P1_PRODUCTIZATION_REVIEW.md`)
2. ⏳ P1-03 Legal Triage VN+US (đang chạy) → `artifacts/legal/`
3. **pj03 G1 (reproducibility pipeline)** — điều kiện tiên quyết cho C2/C3
4. **pj03 L2+L3** — strategy module (D13) + fail-closed defaults

### Gần (sau Legal Triage)
5. P1-04 Distribution Discovery (ICP-specific; tạo `OPC_MARKET_INTELLIGENCE/` case đầu)
6. P1-05 Product Definition → **FOUNDER GATE** (chốt C1 Indicator)
7. **pj03 L4** — wire RiskEngine/KillSwitch (trước khi có execution)

### Trung hạn (sau FOUNDER GATE + C1)
8. Build C1 (Indicator Pine Script) — market validation + audience (D3)
9. **pj03 L6/L8** — persistence + scheduler/monitoring (cho C2 signal)
10. Build C2 (Signal service) — sau reproducibility + evidence vững

### Dài hạn (flagship)
11. C3 (Bot): execution layer + kill switch (D14) + watchdog + Security review (D11) → Beta 10–20 users

---

## 6. Open decisions còn lại (chờ Founder)

1. **Chốt C1 (Indicator) là sản phẩm đầu** (P1-02 §5.Q1)?
2. **LLM env hardening** (L9): scrub secrets khỏi `claude -p` env — chốt có/không?
3. **Env source of truth** (L13): `execution.yaml` vs `.env` — cái nào thắng?
4. **skills-lock.json** (L12): giữ làm bản ghi purge hay xoá?
5. **Convention O2/O5**: xác nhận giữ `artifacts/legal/` (không phải `compliance/`) + `artifacts/` là spine evidence?
6. **CI + pin deps** (L11): làm ngay hay đợi trước C2?

---

> Agent đề xuất; Founder chốt. Mọi thay đổi lớn (build product, đổi convention) chờ FOUNDER GATE / approval.
